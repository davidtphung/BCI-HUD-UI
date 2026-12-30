"""Synthetic host replay and separate, offline development-board trace audit."""

import argparse
import csv
import json
import math
import platform
import statistics
import subprocess
from bisect import bisect_right
from datetime import UTC, datetime
from hashlib import sha256
from pathlib import Path

HERE = Path(__file__).resolve().parent
BINS = 48
PERIOD = 15_000
COUNTERS = "capture,bin,start_ns,stop_ns,cycle_start,cycle_stop,events,digest"
RAIL = "capture,time_ns,voltage_v,current_a"


def require(ok, msg):
    if not ok:
        raise ValueError(msg)


def fingerprint(path):
    return sha256(path.read_bytes()).hexdigest()


def sources():
    return {
        p: fingerprint(HERE / p) for p in ("host.c", "probe.h", "../firmware/stream.h")
    }


def host():
    raw = subprocess.check_output([str(HERE / "host")], text=True).splitlines()
    require(len(raw) == BINS + 1, "incomplete playback")
    state, fixture, trace = map(int, raw[0].split(","))
    durations, digests = [], []
    for line in raw[1:]:
        ns, events, digest = line.split(",")
        require(int(ns) > 0 and int(events) == 512, "bad replay")
        durations.append(int(ns) / 1000)
        digests.append(digest)
    return {
        "schema": "spikestack.instrument/0.1",
        "input": "SIMULATED",
        "utc": datetime.now(UTC).isoformat(timespec="seconds"),
        "sha256": sources(),
        "host": {
            "flag": "MEASURED",
            "clock": "CLOCK_MONOTONIC",
            "architecture": platform.machine(),
            "channels": 1024,
            "scans_per_bin": 300,
            "bins": BINS,
            "events_per_bin": 512,
            "p50_us": statistics.median(durations),
            "p95_us": sorted(durations)[math.ceil(0.95 * BINS) - 1],
            "max_us": max(durations),
            "misses": sum(t > PERIOD for t in durations),
            "stream_bytes": state,
            "fixture_bytes": fixture,
            "trace_bytes": trace,
            "elapsed_us": durations,
            "digests": digests,
        },
        "budget": {
            "flag": "SIMULATED",
            "clock_hz": 200_000_000,
            "period_us": PERIOD,
            "cycles_per_bin": 3_000_000,
        },
        "board": {
            "flag": "GAP",
            "cycles_per_bin": None,
            "energy_uj_per_bin": None,
            "power_mw": None,
            "reason": "No paired counter and calibrated rail capture.",
        },
    }


def rows(path, header, capture):
    with path.open(newline="") as stream:
        it = csv.reader(stream, strict=True)
        fields = header.split(",")
        require(next(it, None) == fields, "unexpected CSV header")
        for row in it:
            require(
                len(row) == len(fields) and row[0] == capture,
                "capture or width mismatch",
            )
            yield row[1:]


def natural(text):
    require(text.isascii() and text.isdecimal() and len(text) <= 20, "invalid integer")
    n = int(text)
    require(n < 2**64, "integer exceeds uint64")
    return n


def integrate(t, p, a, b):
    """Time in integer nanoseconds and instantaneous power in W, result in µJ."""
    require(t[0] <= a < b <= t[-1], "rail does not bracket marker")
    idx = bisect_right(t, a) - 1
    total_nj = 0.0
    while a < b:
        dt = t[idx + 1] - t[idx]
        require(dt > 0, "non-monotonic rail")
        end = min(t[idx + 1], b)
        slope = (p[idx + 1] - p[idx]) / dt
        avg = p[idx] + slope * ((a - t[idx]) + (end - t[idx])) / 2
        total_nj += avg * (end - a)
        a = end
        idx += 1
    return total_nj / 1000


def unique_keys(pairs):
    obj = dict(pairs)
    require(len(pairs) == len(obj), "duplicate metadata field")
    return obj


def board(metadata, counters, rail):
    m = json.loads(metadata.read_text(), object_pairs_hook=unique_keys)
    require(isinstance(m, dict), "invalid metadata")
    for key in ("capture", "board", "meter", "rail", "calibration", "firmware_sha256"):
        require(isinstance(m.get(key), str) and m[key].strip(), "missing " + key)
    require(
        len(m["firmware_sha256"]) == 64
        and set(m["firmware_sha256"]) <= set("0123456789abcdef"),
        "firmware digest",
    )
    require(m.get("scope") in ("SIMULATED", "MEASURED"), "declare capture origin")
    for key, limit in (
        ("clock_hz", 10**10),
        ("counter_bits", 64),
        ("max_gap_ns", 10**9),
        ("timing_tolerance_ns", 10**9),
    ):
        require(type(m.get(key)) is int and 0 < m[key] <= limit, "bad " + key)
    require(len(m) == 11, "unexpected setup fields")
    ref = json.loads((HERE / "results.json").read_text())
    require(ref["sha256"] == sources(), "fixture sources changed")
    require(len(ref["host"]["digests"]) == BINS, "missing replay witness")
    hz, modulus = m["clock_hz"], 1 << m["counter_bits"]
    tolerance, gap = m["timing_tolerance_ns"], m["max_gap_ns"]
    t, p = [], []
    for stamp, voltage, current in rows(rail, RAIL, m["capture"]):
        stamp = natural(stamp)
        v, i = float(voltage), float(current)
        require(0 < v <= 1000 and 0 <= i <= 1000, "invalid rail reading")
        require(not t or 0 < stamp - t[-1] <= gap, "rail order or sampling gap")
        t.append(stamp)
        p.append(v * i)
    require(len(t) >= 2, "missing rail")
    cycles, energy, duration = [], [], []
    end = -1
    for row in rows(counters, COUNTERS, m["capture"]):
        seq, a, b, first, last, events = map(natural, row[:-1])
        require(seq == len(cycles) and seq < BINS, "missing or reordered bin")
        require(
            events == 512 and row[-1] == ref["host"]["digests"][seq], "event mismatch"
        )
        require(end <= a < b, "overlapping gate")
        end = b
        dt = b - a
        require(10 * gap <= dt and 20 * tolerance <= dt, "insufficient resolution")
        require(max(first, last) < modulus, "counter width")
        require((dt + tolerance) * hz < modulus * 10**9, "ambiguous counter wraps")
        elapsed = (last - first) % modulus
        require(
            elapsed > 0 and abs(elapsed * 10**9 - dt * hz) <= tolerance * hz,
            "clock-marker disagreement",
        )
        duration.append(dt)
        cycles.append(elapsed)
        energy.append(integrate(t, p, a, b))
    require(len(cycles) == BINS, "incomplete capture")
    require(min(energy) > 0, "flat zero capture")
    return {
        "schema": "spikestack.instrument.capture/0.1",
        "input": "SIMULATED",
        "flag": m["scope"],
        "status": "NEEDS_REVIEW",
        "capture": m,
        "fixture_sha256": ref["sha256"],
        "bins": len(cycles),
        "sha256": {
            k: fingerprint(path)
            for k, path in (
                ("metadata", metadata),
                ("counters", counters),
                ("rail", rail),
            )
        },
        "cycles_per_bin": statistics.mean(cycles),
        "energy_uj_per_bin": statistics.mean(energy),
        "power_mw": sum(energy) * 1e6 / sum(duration),
        "misses": sum(dt > PERIOD * 1000 for dt in duration),
        "cycles": cycles,
        "energy_uj": energy,
        "duration_ns": duration,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_subparsers(dest="mode", required=True)
    modes.add_parser("host")
    target = modes.add_parser("board")
    for field in ("metadata", "counters", "rail"):
        target.add_argument(field, type=Path)
    args = parser.parse_args()
    try:
        result = (
            host()
            if args.mode == "host"
            else board(args.metadata, args.counters, args.rail)
        )
        print(json.dumps(result, indent=2, allow_nan=False))
    except (OSError, ValueError, csv.Error, subprocess.CalledProcessError) as exc:
        parser.error(str(exc))
