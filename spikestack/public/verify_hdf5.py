"""Optional comparison to a local, reviewed CATNIP HDF5 file. No network calls."""

import argparse
import hashlib
import io
import json
import sys
from pathlib import Path

import h5py
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import maze


def compare(path):
    counts, velocity, split = maze.load()
    record = json.loads(maze._verified(maze.DATA / "sources.json", maze.REGISTRY))
    if (path.is_symlink() or not path.is_file()
            or path.stat().st_size != record["derivative"]["bytes"]):
        raise ValueError("Expected the reviewed 54,467,024-byte HDF5")
    original = path.read_bytes()
    digest = hashlib.sha256(original).hexdigest()
    wanted = next(r for r in record["resources"] if r["role"] == "derivative")
    if digest != wanted["sha256"]:
        raise ValueError("Unreviewed HDF5, refused before parsing")
    with h5py.File(io.BytesIO(original), "r") as src:
        for source, local in (("train", "train"), ("val", "test")):
            for name, values in (("spk", counts), ("vel", velocity)):
                key = f"{name}-{source}"
                if not np.array_equal(src[key][:], values[split == local]):
                    raise ValueError(f"Mismatch in {key}")
    print(f"{counts.size:,} counts and {velocity.size:,} velocity values match")
    print(f"Verified SHA-256 {digest}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("hdf5", type=Path)
    compare(parser.parse_args().hdf5)
