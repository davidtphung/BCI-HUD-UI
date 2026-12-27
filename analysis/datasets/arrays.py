"""Optional NumPy export of the five bundled simulations. No pickle or device access."""
import argparse
import json
from pathlib import Path

try:
    import numpy as np
except ImportError:
    raise SystemExit("For this optional export, install NumPy or use the Mac kit Python.") from None

from run import ROOT, SCENARIOS, require, validate


def convert():
    manifest = json.loads((ROOT / "manifest.json").read_text())
    require(manifest["simulated"] is True and manifest["format"] == "telepathy-simulation/1", "Wrong dataset")
    entries = manifest["scenarios"]
    require([s["id"] for s in entries] == list(SCENARIOS), "Unexpected scenario list")
    hz = manifest["protocol"]["hz"]
    step = manifest["protocol"]["stepMs"]
    require((hz, step) == (200, 5), "Wrong sampling rate")
    n, frames = len(entries), 14240
    shape = (n, frames)
    result = {
        "simulated": np.array(True),
        "format": np.array("telepathy-simulation/1"),
        "scenario": np.array(SCENARIOS),
        "hz": np.int16(hz),
        "switch_ch": np.array([s["channel"] for s in entries], dtype="i1"),
        "notch_hz": np.array([s["notch"] for s in entries], dtype="i1"),
        "t_ms": np.arange(frames, dtype="i4") * step,
        "segment": np.zeros(frames, dtype="i1"),
        "local_ms": np.zeros(frames, dtype="i4"),
        "cue": np.full(frames, "lead", dtype="U6"),
        "index": np.zeros(frames, dtype="i1"),
        "channels_uv": np.empty((*shape, 4), dtype="f8"),
        "rms_uv": np.empty(shape, dtype="f8"),
        "threshold_uv": np.full(shape, np.nan, dtype="f8"),
        "gesture": np.zeros(shape, dtype=bool),
        "artifact": np.zeros(shape, dtype=bool),
        "pulse": np.zeros(shape, dtype=bool),
        "note": np.full(shape, -1, dtype="i1"),
    }
    for i, entry in enumerate(entries):
        doc = validate(entry, manifest)
        start = 0
        for j, block in enumerate(doc["segments"]):
            rows = block["frames"]
            end = start + len(rows)
            r = slice(start, end)
            if i == 0:
                result["segment"][r] = j + 1
                result["local_ms"][r] = np.arange(len(rows))*step - block["leadMs"]
            result["channels_uv"][i, r] = [f["ch"] for f in rows]
            result["rms_uv"][i, r] = [f["rms_uv"] for f in rows]
            result["pulse"][i, r] = [f["pulse"] for f in rows]
            if block["thresholdUv"] is not None:
                result["threshold_uv"][i, r] = block["thresholdUv"]
            start = end
        for event in doc["annotations"]:
            r = slice(event["start_ms"] // step, event["end_ms"] // step)
            kind = event["kind"]
            if kind in {"gesture", "artifact"}:
                result[kind][i, r] = True
            elif kind == "note":
                result["note"][i, r] = event["pitch"]
            elif kind in {"select", "rest", "slot", "hold"}:
                if i == 0:
                    result["cue"][r] = kind
                    result["index"][r] = event["index"]
                else:
                    require(np.all(result["cue"][r] == kind) and np.all(result["index"][r] == event["index"]),
                            "The block schedule differs between presets")
        require(result["gesture"][i].any(), "No gesture labels")
        require((result["note"][i] >= 0).sum() == sum(doc["metrics"][k]["notes"] for k in ("before", "after")),
                "Missing music onset")
    require(np.isfinite(result["channels_uv"]).all(), "Nonfinite sample")
    require(np.all((result["note"] < 0) | result["pulse"]), "Note without a pulse")
    require(np.all(np.isnan(result["threshold_uv"]) == (result["segment"] == 3)), "Threshold mask mismatch")
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=ROOT / "signals.npz", help="Output path ending in .npz")
    args = parser.parse_args()
    if args.out.suffix != ".npz":
        parser.error("--out must end in .npz")
    arrays = convert()
    np.savez_compressed(args.out, **arrays)
    with np.load(args.out, allow_pickle=False) as data:
        for key, values in arrays.items():
            np.testing.assert_array_equal(data[key], values)
        print(f"Verified {len(data.files)} arrays · channels_uv {data['channels_uv'].shape} · {args.out}")


if __name__ == "__main__":
    main()
