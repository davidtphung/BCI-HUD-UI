"""Offline daily regression, bounded to 28 receipts. See PULSE.md."""

import argparse
from datetime import UTC, datetime, timedelta
import fcntl
import hashlib
import json
import math
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import time

ROOT = Path(__file__).resolve().parents[1]
INPUTS = """sim.py control.py sorter.py benchmark.py packets.py
firmware/stream.h firmware/extract.c results/synthetic.json
wireless/link.py wireless/check.js wireless/engine.js wireless/package.json
wireless/fixture.json wireless/results.json
instrument/analyze.py instrument/probe.h instrument/host.c instrument/results.json""".split()
PIN = '3fa2beae021f86a2e0b354ac22de44bd419e4f2a5cabc0ce3ff1123a5f5d6df0'
PROFILE = 'spikestack.pulse/1'
DAY = timedelta(hours=24)
MAX = 28

# Observe the quality output in the isolated process without changing link decisions.
REPLAY = """
import json, runpy
link = runpy.run_path('wireless/link.py')
quality = link['sim'].quality
excluded = []
def observe(*args):
    result = quality(*args)
    excluded.append([i for i, ok in enumerate(result[1]) if not ok])
    return result
link['sim'].quality = observe
report, fixture = link['run']()
print(json.dumps([report, fixture, excluded], allow_nan=False))
"""


def check(ok, msg):
    if not ok:
        raise ValueError(msg)


def digest(obj):
    data = json.dumps(obj, sort_keys=True, separators=(',', ':'), allow_nan=False)
    return hashlib.sha256(data.encode()).hexdigest()


def snapshot():
    source = {}
    for name in INPUTS:
        path = ROOT / name
        check(path.resolve() == path and path.is_file(), 'unsafe reviewed input')
        source[name] = path.read_bytes()
    hashes = {k: hashlib.sha256(v).hexdigest() for k, v in source.items()}
    check(digest(hashes) == PIN, 'reviewed inputs changed')
    return source


def same(a, b):
    """Compare all fields with a small absolute tolerance for float operations."""
    if type(a) is not type(b):
        return False
    if isinstance(a, dict):
        return a.keys() == b.keys() and all(same(a[k], b[k]) for k in a)
    if isinstance(a, list):
        return len(a) == len(b) and all(same(x, y) for x, y in zip(a, b))
    if isinstance(a, float):
        return math.isfinite(b) and abs(a-b) <= 1e-10
    return a == b


def host_result(got, ref):
    measured = got['host']
    check(got['sha256'] == ref['sha256'] and got['board']['flag'] == 'GAP', 'probe provenance')
    for key in ('channels', 'bins', 'events_per_bin', 'scans_per_bin', 'digests'):
        check(measured[key] == ref['host'][key], 'probe mismatch')
    values = measured['elapsed_us']
    check(len(values) == 48 and all(math.isfinite(x) and x > 0 for x in values), 'probe timing')
    check(measured['misses'] == sum(x > 15000 for x in values), 'deadline check')
    fields = ('flag', 'architecture', 'channels', 'bins', 'p50_us', 'p95_us', 'max_us', 'misses')
    return dict(**{k: measured[k] for k in fields}, board='GAP',
                digests_sha256=digest(measured['digests']))


def replay(files, store, event):
    with TemporaryDirectory(prefix='probe-', dir=store) as tmp:
        for name, raw in files.items():
            path = Path(tmp, name)
            path.parent.mkdir(exist_ok=True, parents=True)
            path.write_bytes(raw)
        env = dict(PATH='/usr/bin:/bin', HOME=tmp, TMPDIR=tmp,
                   OPENBLAS_NUM_THREADS='1', OMP_NUM_THREADS='1', MKL_NUM_THREADS='1')

        def run(*args, timeout=30):
            return subprocess.run(args, cwd=tmp, env=env, check=True, timeout=timeout,
                                  stdin=subprocess.DEVNULL, capture_output=True).stdout

        event['stage'] = 'compile'
        for binary in ('instrument/host', 'firmware/extract'):
            run('gcc', '-std=c11', '-O2', '-Wall', '-Wextra', '-Werror', '-pedantic',
                binary+'.c', '-o', binary)
        event['stage'] = 'host'
        measured = json.loads(run(sys.executable, '-IB', 'instrument/analyze.py', 'host'))
        event['host'] = host_result(measured, json.loads(files['instrument/results.json']))
        event['stage'] = 'wireless'
        raw = run(sys.executable, '-IB', '-c', REPLAY, timeout=150)
        report, fixture, excluded = json.loads(raw)
        references = json.loads(files['results/synthetic.json'])['runs']
        check(excluded == [[c['id'] for c in row['channels'] if not c['usable']]
                           for row in references], 'screened channel mismatch')
        for name, actual in [('results', report), ('fixture', fixture)]:
            rel = f'wireless/{name}.json'
            check(same(json.loads(files[rel]), actual), 'wireless ' + name + ' mismatch')
            Path(tmp, rel).write_text(json.dumps(actual, allow_nan=False))
        event['stage'] = 'node'
        node = shutil.which('node')
        check(node and Path(node).is_absolute(), 'node unavailable')
        run(node, 'wireless/check.js')
        event['wireless'] = dict(flag='SIMULATED', seeds=report['seeds'],
                                 excluded_zero_based=excluded, node_settings=54,
                                 sweep_sha256=digest(report['sweep']), at_32=report['sweep']['32'])


def proposal(row):
    scores = row['wireless']['at_32']
    missed = row['host']['misses']
    deficit = scores['counts']['r2'] - scores['events']['r2']
    if missed:
        candidate = 'Pair quiet-host and contended-host replays before changing the compute budget.'
        basis = f'{missed}/48 host bins exceeded 15 ms. Board timing remains unknown.'
    elif deficit > 0:
        candidate = 'Compare counts against selective event retries on fresh simulated erasure traces.'
        basis = f'Counts gained {deficit:.4f} direction R² over events at 32 kbit/s.'
    else:
        candidate = 'Repeat the channel exclusion audit under weaker simulated interference.'
        basis = 'No host deadline misses and no count advantage at 32 kbit/s.'
    return dict(candidate=candidate, basis=basis, gate='Human review and new held-out fixtures required.')


def stamp(text):
    t = datetime.fromisoformat(text)
    check(t.tzinfo == UTC, 'expected UTC')
    return t


def history(store):
    rows = []
    for i, path in enumerate(sorted(store.glob('pulse-*')), 1):
        check(i <= MAX and path.name == f'pulse-{i:04}.json', 'unexpected pulse sequence')
        check(path.is_file() and not path.is_symlink() and 0 < path.stat().st_size <= 16384,
              'unsafe or interrupted receipt')
        row = json.loads(path.read_bytes())
        signature = row.pop('sha256')
        check(digest(row) == signature and row['profile'] == PROFILE and row['pin'] == PIN,
              'receipt mismatch')
        check(row['sequence'] == i and row['status'] == 'PASSED', 'inspect earlier pulse')
        check(row['previous'] == (rows[-1]['sha256'] if rows else None), 'broken chain')
        start = stamp(row['started'])
        check(start <= stamp(row['finished']), 'clock rollback')
        if rows:
            check(start >= stamp(rows[-1]['finished']) + DAY, 'early replay')
        rows.append(dict(**row, sha256=signature))
    return rows


def step(store, rows, clock):
    seq = len(rows)+1
    row = dict(profile=PROFILE, pin=PIN, sequence=seq, started=clock().isoformat(),
               previous=rows[-1]['sha256'] if rows else None, changes_applied=0,
               status='HALTED', stage='inputs')
    # Reserve before executing. A crash leaves evidence that blocks retries.
    with (store/f'pulse-{seq:04}.json').open('x') as output:
        try:
            files = snapshot()
            replay(files, store, row)
            row['stage'] = 'guard'
            check(snapshot() == files, 'inputs changed mid-run')
            row['proposal'] = proposal(row)
            row.update(stage='verified', status='PASSED')
        except (OSError, ValueError, KeyError, TypeError, subprocess.SubprocessError) as exc:
            row['error'] = type(exc).__name__
            if isinstance(exc, ValueError):
                row['reason'] = str(exc)[:100]
        row['finished'] = clock().isoformat()
        row['sha256'] = digest(row)
        json.dump(row, output, indent=2, allow_nan=False)
        output.write('\n')
        output.flush()
        os.fsync(output.fileno())
    return row


def schedule(store, cycles=1, clock=lambda: datetime.now(UTC), sleep=time.sleep, emit=print):
    check(1 <= cycles <= MAX, 'cycle budget')
    check(store.absolute() == store.resolve() and not store.resolve().is_relative_to(ROOT),
          'use a separate private directory with no links')
    store.mkdir(mode=0o700, exist_ok=True, parents=True)
    fd = os.open(store, os.O_DIRECTORY | os.O_NOFOLLOW)
    try:
        state = os.fstat(fd)
        check(state.st_uid == os.getuid() and not state.st_mode & 0o077, 'require private store')
        fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        rows = history(store)
        if rows:
            snapshot()
        while len(rows) < cycles:
            if os.path.lexists(store/'STOP'):
                emit('STOP requested. History retained.')
                return 0
            if rows:
                delay = (stamp(rows[-1]['finished']) + DAY - clock()).total_seconds()
                if delay > 0:
                    sleep(min(delay, 15))
                    continue
            check(history(store) == rows, 'history changed')
            row = step(store, rows, clock)
            os.fsync(fd)
            emit(json.dumps(row, sort_keys=True))
            if row['status'] != 'PASSED':
                return 1
            rows.append(row)
            check(history(store) == rows, 'receipt changed')
        emit(f'Verified {len(rows)} receipts. Lifetime budget {cycles}.')
        return 0
    finally:
        os.close(fd)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument('--store', type=Path, required=True)
    parser.add_argument('--cycles', type=int, choices=range(1, MAX+1), default=1)
    args = parser.parse_args()
    os.umask(0o077)
    try:
        sys.exit(schedule(args.store, args.cycles, emit=lambda s: print(s, flush=True)))
    except BlockingIOError:
        sys.exit('Another writer holds this directory.')
    except (OSError, ValueError, TypeError, KeyError, AttributeError) as exc:
        sys.exit(f'Pulse halted. Inspect private receipts ({exc}).')
