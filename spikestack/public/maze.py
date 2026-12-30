"""Load a pinned, public MC_Maze_Large count derivative. See README.md for clocks."""

from __future__ import annotations

import gzip
import hashlib
import json
from pathlib import Path

import numpy as np

DATA = Path(__file__).resolve().parent / "data"
BIN_MS = 5
NEURAL_START_MS = -180
VELOCITY_START_MS = -100
BINS, UNITS = 110, 122
REGISTRY = "a30d581793be470111c6db1e63f7fd7a92154303d7da323a40d6e2ff20b0dd26"
# Preserve original workshop order. Its val split is an internal holdout only.
PACKETS = (
    ("train", 250, 91046, "7f2fbbc3eae206860bc2c6dc138f429a4af6f4ed31f9a4ef85a0d79e63e967ff"),
    ("val", 249, 90868, "caaecc794428ee7fac0408a047036b907b5e7789555c8caae7281f600aaddd21"),
)


def _verified(path, digest):
    if path.is_symlink() or not path.is_file() or path.stat().st_size > 400_000:
        raise ValueError(f"Missing or invalid public input: {path.name}")
    content = path.read_bytes()
    if hashlib.sha256(content).hexdigest() != digest:
        raise ValueError(f"Unreviewed public input: {path.name}")
    return content


def _packet(path, n, spikes, digest):
    raw = gzip.decompress(_verified(path, digest))
    cells = n * BINS * UNITS
    if len(raw) != cells + n * BINS * 2 * 4:
        raise ValueError("Wrong packet dimensions")
    x = np.frombuffer(raw, "u1", count=cells).reshape(n, BINS, UNITS)
    y = np.frombuffer(raw, "<f4", offset=cells).reshape(n, BINS, 2)
    if x.sum() != spikes or not np.isfinite(y).all():
        raise ValueError("Invalid spike count or velocity")
    return x, y


def load():
    """Return read-only counts, velocity and split. Times differ by 80 ms.

    Arrays have shapes (499, 110, 122), (499, 110, 2), (499,). 'test'
    denotes workshop validation. For synchronous arrays call aligned().
    """
    registry = json.loads(_verified(DATA / "sources.json", REGISTRY))
    if registry["license"] != "CC-BY-4.0" or registry["individuals"] != 1:
        raise ValueError("Review data use and subject count")
    _verified(DATA / "NOTICE.md", registry["derivative"]["sha256Notice"])
    groups = [_packet(DATA / f"{key}.bin.gz", n, total, digest)
              for key, n, total, digest in PACKETS]
    counts = np.concatenate([x for x, _ in groups])
    velocity = np.concatenate([y for _, y in groups]).astype(np.float64)
    split = np.repeat(["train", "test"], [p[1] for p in PACKETS])
    for values in (counts, velocity, split):
        values.setflags(write=False)
    return counts, velocity, split


def aligned():
    """Restrict both signals to [−100, +370) ms relative to reach onset."""
    x, y, split = load()
    shift = (VELOCITY_START_MS - NEURAL_START_MS) // BIN_MS
    return x[:, shift:], y[:, : BINS - shift], split


if __name__ == "__main__":
    counts, velocity, split = load()
    print(json.dumps({
        "flag": "MEASURED",
        "scope": "processed MC_Maze_Large, one rhesus macaque, workshop split",
        "counts": counts.shape,
        "velocity": velocity.shape,
        "spikes": int(counts.sum()),
        "train": int((split == "train").sum()),
        "workshop_validation": int((split == "test").sum()),
        "bin_ms": BIN_MS,
        "count_start_ms": NEURAL_START_MS,
        "velocity_start_ms": VELOCITY_START_MS,
    }, indent=2))
