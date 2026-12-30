"""Bounded weekly review of public source leads and a pinned simulated regression."""

import argparse
import copy
import fcntl
import hashlib
import json
import math
import os
import subprocess
import sys
import tempfile
import time
from datetime import UTC, datetime, timedelta
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import review

ROOT = HERE.parent
REFERENCE = ROOT / "results" / "synthetic.json"
SEEDS = [11, 22, 33, 44, 55]
INPUTS = (
    "sim.py", "packets.py", "sorter.py", "control.py", "benchmark.py",
    "firmware/stream.h", "firmware/extract.c", "docs/sources.json", "watch/review.py",
)
PERIOD = timedelta(days=7)
LIMIT = 4
PROFILE = "spikestack.cycle/1"
PIN = "ef0080237919d24a7b7853248b74cb3266a8f4722eba9d05d50519ca749d47ed"


def sha(data):
    return hashlib.sha256(data).hexdigest()


def digest(obj):
    return sha(json.dumps(obj, allow_nan=False, sort_keys=True, separators=(",", ":")).encode())


def check(ok, reason):
    if not ok:
        raise ValueError(reason)


def normalize(report):
    """Mask exact wall-time fields only. Keep all sample counts and simulated time."""
    data = copy.deepcopy(report)
    check(data["schema"] == "spikestack.synthetic/0.1" and data["flag"] == "SIMULATED", "schema")
    check(data["seeds"] == SEEDS and [row["seed"] for row in data["runs"]] == SEEDS, "seeds")

    def mask(obj, *names):
        for key in names:
            value = obj[key]
            check(type(value) in (int, float) and math.isfinite(value) and value >= 0, "timing")
            obj[key] = "HOST_TIME"

    for row in data["runs"]:
        for kind in ("static", "offline", "online"):
            mask(row["sorting"][kind], "host_ms", "us_per_event")
        for kind in ("frozen", "adaptive"):
            mask(row["cursor"][kind], "decision_ms_p50", "decision_ms_p95")
        mask(row["transport"]["host_ms"], "extract_with_io", "pack", "unpack")
    for name in (
        "sorting.static.us_per_event", "sorting.online.us_per_event",
        "sorting.offline.us_per_event", "cursor.adaptive.decision_ms_p95",
    ):
        mask(data["summary"][name], "mean", "sd")
    return data


def snapshot():
    files = {}
    for name in INPUTS:
        path = ROOT / name
        check(path.resolve() == path and path.is_file(), "unsafe input")
        files[name] = path.read_bytes()
    return files


def baseline(files):
    check(REFERENCE.resolve() == REFERENCE, "unsafe reference")
    expected = normalize(json.loads(REFERENCE.read_bytes()))
    witness = digest({"files": {k: sha(v) for k, v in files.items()}, "expected": digest(expected)})
    check(witness == PIN, "unreviewed inputs or reference")
    return expected


def replay(files, store):
    # No existing binary, output folder or generated C/Python files in the checkout.
    with tempfile.TemporaryDirectory(dir=store, prefix="replay-") as name:
        for rel, value in files.items():
            path = Path(name, rel)
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(value)
        env = dict(PATH="/usr/bin:/bin", HOME=name, TMPDIR=name, OPENBLAS_NUM_THREADS="1",
                   OMP_NUM_THREADS="1", MKL_NUM_THREADS="1")

        def run(args, timeout):
            return subprocess.run(
                args, cwd=name, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                stderr=subprocess.PIPE, timeout=timeout, check=True, env=env,
            ).stdout

        run(["cc", "-O2", "-std=c11", "-Wall", "-Wextra", "-Werror", "-pedantic",
             "firmware/extract.c", "-o", "firmware/extract"], 30)
        code = ("import sys,json; sys.path.insert(0,'.'); import benchmark; "
                "print(json.dumps(benchmark.run(None),allow_nan=False))")
        return json.loads(run([sys.executable, "-IB", "-c", code], 180))


def compare(expected, actual):
    got = normalize(actual)
    checks = [
        {"seed": r["seed"], "expected": digest(ref), "actual": digest(r)}
        for ref, r in zip(expected["runs"], got["runs"], strict=True)
    ]
    return {"expected": digest(expected), "actual": digest(got), "per_seed": checks}


def proposal(metrics):
    shift = metrics["direction_r2.day2_change"]["mean"]
    if shift < 0:
        return {
            "candidate": "Compare a frozen decoder to a copy with a shorter alignment window.",
            "reason": f"Mean simulated day-two change in R² was {shift:.4f}.",
            "rollback": "Discard the comparison copy and keep the frozen baseline.",
            "gate": "Require new held-out seeds and human review before any adoption.",
        }
    return {
        "candidate": "Repeat offline with an isolated copy at a lower event budget.",
        "reason": "Check the trade-off between link traffic and missed detections.",
        "rollback": "Remove the experiment copy and retain all original settings.",
        "gate": "Require new held-out seeds and human review before any adoption.",
    }


def now():
    return datetime.now(UTC)


def history(store, online):
    rows = []
    for i, path in enumerate(sorted(store.glob("cycle-*.json")), 1):
        check(i <= LIMIT and path.name == f"cycle-{i:04}.json", "cycle gap")
        check(not path.is_symlink() and path.is_file() and path.stat().st_size <= 16384, "unsafe receipt")
        row = json.loads(path.read_bytes())
        checksum = row.pop("sha256")
        check(checksum == digest(row), "damaged cycle")
        check(row["profile"] == PROFILE and row["pin"] == PIN, "unverified version")
        check(row["sequence"] == i and row["online"] is online, "unexpected sequence or mode")
        check(row["previous"] == (rows[-1]["sha256"] if rows else None), "history fork")
        check(row["status"] == "PASSED", "inspect failed cycle")
        if online:
            source = store / (row["source"]["week"] + ".json")
            check(source.parent == store and source.is_file() and not source.is_symlink(), "missing source")
            check(sha(source.read_bytes()) == row["source"]["file_sha256"], "source changed")
        if rows:
            check(datetime.fromisoformat(row["started"]) >=
                  datetime.fromisoformat(rows[-1]["finished"]) + PERIOD, "early replay")
        rows.append(dict(**row, sha256=checksum))
    return rows


def step(store, rows, online, clock):
    seq = len(rows) + 1
    event = dict(
        sequence=seq, profile=PROFILE, started=clock().isoformat(),
        previous=rows[-1]["sha256"] if rows else None, pin=PIN, online=online,
        source=None, status="HALTED", flag="SIMULATED", changes_applied=0,
    )
    # A reserved but unfinished file is evidence of an interrupted attempt.
    with (store / f"cycle-{seq:04}.json").open("x", encoding="utf-8") as out:
        stage = "pin"
        try:
            files = snapshot()
            expected = baseline(files)
            stage = "source"
            source, reused = review.review(store, online=online, clock=clock)
            event["source"] = {
                "week": source["week"], "status": source["status"], "reused": reused,
                "requests": 0 if reused else source["requests"], "leads": source.get("review", []),
            }
            if online:
                source_path = store / (source["week"] + ".json")
                event["source"]["file_sha256"] = sha(source_path.read_bytes())
            check(source["status"] == ("CHECKED" if online else "DRY_RUN"), "source failure")
            stage = "replay"
            comparison = compare(expected, replay(files, store))
            event["regression"] = comparison
            stage = "compare"
            check(comparison["expected"] == comparison["actual"], "changed prediction")
            stage = "guard"
            check(files == snapshot() and expected == baseline(files), "inputs changed")
            event.update(status="PASSED", proposal=proposal(expected["summary"]))
        except (OSError, ValueError, TypeError, KeyError, subprocess.SubprocessError) as error:
            event.update(status="HALTED", failed_stage=stage, reason=type(error).__name__)
        event["finished"] = clock().isoformat()
        event["sha256"] = digest(event)
        json.dump(event, out, indent=2)
        out.write("\n")
        out.flush()
        os.fsync(out.fileno())
    return event


def schedule(store, weeks=1, online=False, clock=now, sleep=time.sleep, emit=print):
    check(1 <= weeks <= LIMIT, "budget")
    check(store.absolute() == store.resolve() and not store.resolve().is_relative_to(ROOT), "unsafe store")
    store.mkdir(mode=0o700, parents=True, exist_ok=True)
    fd = os.open(store, os.O_DIRECTORY | os.O_NOFOLLOW)
    try:
        check(os.fstat(fd).st_uid == os.getuid() and os.fstat(fd).st_mode & 0o077 == 0, "private store")
        fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        rows = history(store, online)
        while len(rows) < weeks:
            if os.path.lexists(store / "STOP"):
                emit("STOP requested. Preserved cycle history.")
                return 0
            if rows:
                due = datetime.fromisoformat(rows[-1]["finished"]) + PERIOD
                remaining = (due - clock()).total_seconds()
                if remaining > 0:
                    sleep(min(remaining, 30))
                    continue
            check(history(store, online) == rows, "history changed")
            row = step(store, rows, online, clock)
            emit(json.dumps(row, sort_keys=True))
            if row["status"] != "PASSED":
                return 1
            rows.append(row)
        emit(f"Verified {len(rows)} stored cycles. Budget {weeks}.")
        return 0
    finally:
        os.close(fd)


def main():
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("--store", required=True, type=Path)
    parser.add_argument("--online", action="store_true")
    parser.add_argument("--weeks", type=int, choices=range(1, LIMIT + 1), default=1)
    args = parser.parse_args()
    os.umask(0o077)
    try:
        return schedule(args.store, args.weeks, args.online, emit=lambda s: print(s, flush=True))
    except BlockingIOError:
        sys.exit("A writer already holds this store.")
    except (ValueError, KeyError, TypeError, OSError) as error:
        sys.exit(f"Review halted. Inspect the private store and receipts ({type(error).__name__}).")


if __name__ == "__main__":
    sys.exit(main())
