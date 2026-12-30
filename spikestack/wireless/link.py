"""Finite-FIFO link model and held-trial experiment. See PLAN.md."""
from collections import deque
import hashlib
import json
from pathlib import Path
import sys
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import benchmark
import control
import packets
import sim
import sorter

POLICIES = ('events', 'counts', 'latent')
RATES = (8, 16, 24, 32, 40, 48, 64, 1000)
DEADLINE = 45


def quantize(train, test):
    scale = np.max(np.abs(train), axis=(0, 1)) / 127
    scale[scale == 0] = 1
    code = np.rint(test / scale)
    clipped = int(np.sum(np.abs(code) > 127))
    return np.clip(code, -127, 127).astype('i1') * scale, clipped


def fixture(seed, reference):
    data = sim.simulate(seed)
    if hashlib.sha256(data.raw.tobytes()).hexdigest() != reference['raw_sha256']:
        raise ValueError('input drift')
    events = sim.extract(data.raw)
    _, usable, _, keep = sim.quality(data.raw, events)
    wire = packets.encode(events, sim.CH, sim.N * sim.STEPS, keep)
    if hashlib.sha256(wire).hexdigest() != reference['wire_sha256']:
        raise ValueError('transport drift')
    sizes = []
    offset = packets.STREAM.size + 4
    for i, _ in enumerate(packets.frames(wire, with_mask=True)):
        seq, _, length = packets.FRAME.unpack_from(wire, offset)
        if i != seq:
            raise ValueError('frame mismatch')
        sizes.append(length + packets.FRAME.size + 4)
        offset += sizes[-1]
    ids, _, _ = sorter.sort(events[keep], 'online', usable)
    bins = control.bin_events(events[keep], ids)
    if bins.min() < 0 or bins.max() > 255:
        raise ValueError('count overflow')
    flags, _ = control.audit(bins, data.cue)
    train = (np.arange(sim.N) < sim.N_TRAIN) & ~flags
    weights, bias = control.fit(bins[train].sum(1), sim.DIRECTIONS[data.cue[train]])
    contribution = bins[sim.TEST].astype('u1') @ weights
    packed, clips = quantize(bins[train] @ weights, contribution)
    rng = np.random.default_rng(seed + 65001)
    row = dict(seed=seed, bins=sim.STEPS, deadline=DEADLINE,
               sizes=np.array(sizes).reshape(sim.N, sim.STEPS)[sim.TEST].flatten().tolist(),
               erasure_pct=rng.integers(0, 100, contribution.size//6).repeat(3).tolist(),
               target=sim.DIRECTIONS[data.target[sim.TEST]].tolist(), bias=bias.tolist(),
               vector=contribution.reshape(-1, 2).tolist(), latent=packed.reshape(-1, 2).tolist(),
               clipped_components=clips)
    for policy in POLICIES[:2]:
        got = evaluate(row, policy, 1000, 0, 3)
        if abs(got['r2'] - reference['direction_r2']['screened']) > 1e-10:
            raise ValueError('failed intact control')
    return row


def delivery(sizes, trace, rate, loss, slots, deadline=DEADLINE):
    """Time in bit units avoids floating-point drift at bin boundaries."""
    if not (len(sizes) == len(trace) and rate > 0 and slots >= 1 and 0 <= loss <= 100):
        raise ValueError('invalid link')
    outstanding = deque()
    for i, (size, draw) in enumerate(zip(sizes, trace)):
        now = i * rate * 15
        while outstanding and outstanding[0] <= now:
            outstanding.popleft()
        if len(outstanding) >= slots:
            yield 'full', None
            continue
        end = (outstanding[-1] if outstanding else now) + 8*size
        outstanding.append(end)
        delay = end-now
        outcome = 'late' if delay > rate*deadline else 'lost' if draw < loss else 'ok'
        yield outcome, delay/rate


def evaluate(row, policy, rate, loss, slots):
    n = len(row['sizes'])
    size = {'events': row['sizes'], 'counts': [30]*n, 'latent': [16]*n}[policy]
    state = list(delivery(size, row['erasure_pct'], rate, loss, slots, row['deadline']))
    totals = {k: sum(s == k for s, _ in state) for k in ('ok','full','late','lost')}
    ok = np.array([s == 'ok' for s, _ in state])
    vectors = np.array(row['latent' if policy == 'latent' else 'vector'])
    pred = (vectors * ok[:, None]).reshape(-1, row['bins'], 2).sum(1) + row['bias']
    delays = [d for _, d in state if d is not None]
    return dict(**totals, rate=sum(size)*8/(n*15), delivered=totals['ok']/n,
                p95_ms=float(np.quantile(delays, .95, method='inverted_cdf')),
                r2=control.r2(np.array(row['target']), pred))


def run():
    truth = json.loads((ROOT/'results/synthetic.json').read_text())
    rows = [fixture(r['seed'], r) for r in truth['runs']]
    report = dict(flag='SIMULATED', seeds=truth['seeds'], test_trials=24, deadline_ms=45,
                  slots=3, disruption_pct=5, clipped_components=[r['clipped_components'] for r in rows],
                  sweep={})
    for rate in RATES:
        summary = {}
        for name in POLICIES:
            scores = [evaluate(r, name, rate, 5, 3) for r in rows]
            summary[name] = {k:float(np.mean([s[k] for s in scores])) for k in scores[0]}
            summary[name]['sd_r2'] = float(np.std([s['r2'] for s in scores], ddof=1))
        report['sweep'][str(rate)] = summary
    report['viewer_control'] = {p:evaluate(rows[0], p, 32, 5, 3) for p in POLICIES}
    return report, rows[0]


if __name__ == '__main__':
    report, row = run()
    if sys.argv[1:] == ['--save']:
        for name, obj in [('results', report), ('fixture', row)]:
            (ROOT/'wireless'/(name+'.json')).write_text(json.dumps(obj, allow_nan=False)+'\n')
    elif sys.argv[1:]:
        raise SystemExit('use --save to write reviewed outputs')
    print(json.dumps(report['sweep']['32'], indent=2))

