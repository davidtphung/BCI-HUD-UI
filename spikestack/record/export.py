"""SpikeStack session 0.1 PROPOSAL. Trusted local generated inputs only."""

import argparse
import hashlib
import json
import sys
import tempfile
from datetime import UTC, datetime
from pathlib import Path

import jsonschema
import numpy as np
import pynwb
import zarr
from hdmf.backends.hdf5.h5_utils import H5DataIO
from hdmf.common import DynamicTable, VectorData

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT))
import control
import sim
import sorter

EPOCH = datetime(1970, 1, 1, tzinfo=UTC)
TSV = "sub-sim_task-direction_events.tsv"
RAW_UNIT = "ADC counts"
SCHEMA = HERE / "proposal.schema.json"
COLUMNS = {
    "raw": ("SIMULATED", "ADC codes, time × channel. No gain or location calibration."),
    "truth": (
        "SIMULATED",
        "Injected sample, channel, local unit. Collisions retained.",
    ),
    "events": (
        "PREDICTED",
        "Q8 high-pass troughs, pre/trough/post amplitudes and offsets.",
    ),
    "unit": ("PREDICTED", "Online cluster within channel, -1 for excluded events."),
    "keep": ("PREDICTED", "Calibration screen and clipping guard."),
    "counts": ("PREDICTED", "Retained events by trial, bin, 2*channel+cluster."),
    "rail": ("SIMULATED", "ADC endpoint hit anywhere in a 300-sample bin."),
    "sigma": (
        "SIMULATED",
        "Robust difference scale of simulated calibration, ADC counts.",
    ),
    "usable": ("PREDICTED", "Channel passed calibration scale screen."),
    "cue": ("SIMULATED", "Noisy direction class, k*pi/4 radians from positive x."),
    "target": (
        "SIMULATED",
        "Generator reference direction, k*pi/4 radians. Evaluation only.",
    ),
    "flagged": ("PREDICTED", "Training-only out-of-fold cue disagreement for review."),
}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def json_text(obj):
    return json.dumps(obj, allow_nan=False, indent=2, sort_keys=True) + "\n"


def replay(seed, threshold):
    """Fail closed unless every submitted signal and label can be regenerated."""
    s = sim.simulate(seed, adverse=True)
    events = sim.extract(s.raw, threshold)
    sigma, usable, rail, keep = sim.quality(s.raw, events)
    unit = np.full(len(events), -1, dtype=np.int64)
    unit[keep] = sorter.sort(events[keep], "online", usable)[0]
    counts = control.bin_events(events[keep], unit[keep])
    flagged = control.audit(counts, s.cue)[0]
    return {
        "raw": s.raw,
        "truth": s.truth,
        "target": s.target,
        "cue": s.cue,
        "events": events,
        "keep": keep,
        "unit": unit,
        "counts": counts,
        "flagged": flagged,
        "usable": usable,
        "sigma": sigma,
        "rail": rail,
    }


def load(src):
    with np.load(src, allow_pickle=False) as a:
        keys = set(COLUMNS) | {"seed", "threshold"}
        require(set(a.files) == keys and len(a.files) == len(keys), "input keys")
        for name in ("seed", "threshold"):
            require(a[name].shape == () and a[name].dtype.kind in "iu", name)
        seed, threshold = int(a["seed"]), int(a["threshold"])
        require(seed >= 0 and 1 <= threshold <= 1023, "parameters")
        data = replay(seed, threshold)
        for name, expected in data.items():
            actual = a[name]
            require(
                actual.dtype == expected.dtype and np.array_equal(actual, expected),
                "replay mismatch: " + name,
            )
    sources = (
        "sim.py",
        "sorter.py",
        "control.py",
        "firmware/stream.h",
        "firmware/extract.c",
        "record/export.py",
        "record/proposal.schema.json",
    )
    digest = sha(src)
    meta = {
        "version": "0.1",
        "status": "PROPOSAL",
        "flag": "SIMULATED",
        "seed": seed,
        "threshold": threshold,
        "session": "synthetic-" + digest[:16],
        "clock": {
            "hz": sim.FS,
            "binSamples": sim.BIN,
            "trialSamples": sim.TRIAL,
            "origin": "assigned scan zero",
            "bounds": "[start,stop)",
        },
        "species": None,
        "participants": 0,
        "consent": "Not applicable. Generated simulation only.",
        "provenance": {"input": digest, **{p: sha(ROOT / p) for p in sources}},
        "fields": {
            name: {
                "flag": COLUMNS[name][0],
                "method": COLUMNS[name][1],
                "shape": list(x.shape),
                "dtype": x.dtype.str,
                "sha256": hashlib.sha256(x.tobytes(order="C")).hexdigest(),
            }
            for name, x in data.items()
        },
        "limits": "One synthetic realization. No known voltage gain, anatomy, subject, "
        "human intent or calibrated prediction uncertainty. Cluster labels are "
        "local IDs. UTC epoch is an NWB placeholder. No observed wall clock.",
    }
    jsonschema.Draft202012Validator(json.loads(SCHEMA.read_text())).validate(meta)
    return data, meta


def column_groups(d):
    e = d["events"]
    ids = np.arange(sim.N)
    offsets = np.arange(sim.N * sim.STEPS + 1) * sim.BIN
    return {
        "injections": dict(zip(("sample", "channel", "local_unit"), d["truth"].T)),
        "features": {
            **dict(zip(sim.HEADER.split(","), e.T)),
            "keep": d["keep"],
            "cluster": d["unit"],
        },
        "channels": {
            "channel": np.arange(sim.CH),
            "sigma": d["sigma"],
            "usable": d["usable"],
        },
        "bins": {
            "sample": offsets[:-1],
            "start_row": np.searchsorted(e[:, 0], offsets[:-1]),
            "stop_row": np.searchsorted(e[:, 0], offsets[1:]),
        },
        "trials": {
            "sample": ids * sim.TRIAL,
            "target": d["target"],
            "cue": d["cue"],
            "flagged": d["flagged"],
            "split": np.searchsorted(
                [sim.N_TRAIN, sim.DAY, sim.DAY + sim.N_ADAPT], ids, side="right"
            ),
        },
    }


def series(d):
    return {
        "raw": (d["raw"], sim.FS, RAW_UNIT),
        "rail": (d["rail"].astype("u1"), sim.FS / sim.BIN, "indicator"),
        "counts": (d["counts"].reshape(-1, 2 * sim.CH), sim.FS / sim.BIN, "events"),
    }


def describe(column):
    details = {
        "sample": "Inclusive start or trough index, zero-based at 20000 Hz.",
        "channel": "Zero-based simulated lane, no anatomical coordinates.",
        "local_unit": "SIMULATED template ID within this channel.",
        "cluster": COLUMNS["unit"][1],
        "start_row": "First eligible feature-table row in this bin (inclusive).",
        "stop_row": "End of feature-table range in this bin (exclusive).",
        "split": "0 training, 1 same-day test, 2 recalibration, 3 shifted test.",
    }
    if column in ("a0", "a1", "a2"):
        return "High-pass ADC count at sample + t" + column[1] + "."
    if column in ("t0", "t1", "t2"):
        return "Signed offset from trough, in samples."
    return COLUMNS[column][1] if column in COLUMNS else details[column]


def bids(groups):
    descriptions = {
        "trial_type": "Simulated direction task. One row per trial.",
        **{k: describe(k) for k in groups["trials"]},
    }
    sidecar = {k: {"Description": v} for k, v in descriptions.items()}
    lines = ["onset\tduration\ttrial_type\tsample\ttarget\tcue\tflagged\tsplit"]
    for row in zip(*groups["trials"].values()):
        values = "\t".join(str(int(x)) for x in row)
        lines.append(
            f"{row[0] / sim.FS:.6f}\t{sim.TRIAL / sim.FS:.6f}\tdirection\t{values}"
        )
    return {TSV: "\n".join(lines) + "\n", TSV[:-4] + ".json": json_text(sidecar)}


def write_nwb(path, d, groups, meta):
    nwb = pynwb.NWBFile(
        session_description="SIMULATED SpikeStack direction task. UTC placeholder.",
        identifier=meta["session"],
        session_start_time=EPOCH,
    )
    nwb.add_scratch(
        json_text(meta), name="proposal", description="Provenance and limits."
    )
    proc = nwb.create_processing_module(
        name="spikestack", description="Simulated trial replay."
    )
    for key, (x, rate, unit) in series(d).items():
        flag, method = COLUMNS[key]
        ts = pynwb.TimeSeries(
            name=key,
            data=H5DataIO(x, compression="gzip", shuffle=True),
            starting_time=0.0,
            rate=float(rate),
            unit=unit,
            description=f"{flag}. {method}",
        )
        if key == "raw":
            nwb.add_acquisition(ts)
        else:
            proc.add(ts)
    for name, table in groups.items():
        if name == "trials":
            for k in table:
                nwb.add_trial_column(name=k, description=describe(k))
            for values in zip(*table.values()):
                start = int(values[0])
                nwb.add_trial(
                    start_time=start / sim.FS,
                    stop_time=(start + sim.TRIAL) / sim.FS,
                    **{k: int(v) for k, v in zip(table, values)},
                )
            continue
        cols = [
            VectorData(name=k, data=v, description=describe(k))
            for k, v in table.items()
        ]
        proc.add(
            DynamicTable(
                name=name,
                description="Relative scan indices. See proposal.",
                id=np.arange(len(cols[0])),
                columns=cols,
            )
        )
    with pynwb.NWBHDF5IO(str(path), "w") as io:
        io.write(nwb)


def check_nwb(path, d, groups, meta):
    with pynwb.NWBHDF5IO(str(path), "r") as io:
        errors = pynwb.validate(io=io)
        require(not errors, f"NWB errors {errors}")
        nwb = io.read()
        require(
            nwb.identifier == meta["session"] and nwb.session_start_time == EPOCH,
            "NWB identity",
        )
        require(json.loads(nwb.scratch["proposal"].data) == meta, "NWB provenance")
        proc = nwb.processing["spikestack"]
        for name, (x, rate, unit) in series(d).items():
            ts = nwb.acquisition[name] if name == "raw" else proc[name]
            require(
                ts.starting_time == 0
                and ts.rate == rate
                and ts.unit == unit
                and np.array_equal(ts.data[:], x),
                "NWB " + name,
            )
        for name, columns in groups.items():
            table = nwb.trials if name == "trials" else proc[name]
            for k, x in columns.items():
                require(np.array_equal(table[k][:], x), "NWB column " + k)
        for key, edge in (("start_time", 0), ("stop_time", 1)):
            times = (np.arange(sim.N) + edge) * sim.TRIAL / sim.FS
            require(np.array_equal(nwb.trials[key][:], times), "NWB trial times")


def transfer(folder, d, meta, write=False):
    groups = column_groups(d)
    texts = {**bids(groups), "record.json": json_text(meta)}
    for name, body in texts.items():
        path = folder / name
        if write:
            path.write_text(body)
        require(path.read_text() == body, "metadata mismatch: " + name)
    arrays = {
        f"{group}/{k}": v for group, cols in groups.items() for k, v in cols.items()
    }
    arrays.update({k: v[0] for k, v in series(d).items()})
    store = folder / "session.zarr"
    if write:
        root = zarr.open_group(str(store), mode="w-", zarr_format=3)
        root.attrs.update(meta)
        for name, x in arrays.items():
            chunk = (min(4800 if name == "raw" else 1024, len(x)), *x.shape[1:])
            root.create_array(name, data=x, chunks=chunk)
        write_nwb(folder / "session.nwb", d, groups, meta)
    root = zarr.open_group(str(store), mode="r")
    require(root.attrs.asdict() == meta, "Zarr provenance")
    written = {k for k, v in root.members(max_depth=None) if isinstance(v, zarr.Array)}
    require(set(arrays) == written, "Zarr array names")
    for key, x in arrays.items():
        require(
            root[key].dtype == x.dtype and np.array_equal(root[key][:], x),
            "Zarr " + key,
        )
    check_nwb(folder / "session.nwb", d, groups, meta)


def export(src, folder, check=False):
    d, meta = load(src)
    if check:
        transfer(folder, d, meta)
    else:
        require(
            not folder.exists() and not folder.is_symlink(), "choose a fresh directory"
        )
        with tempfile.TemporaryDirectory(dir=folder.parent) as work:
            stage = Path(work) / "record"
            stage.mkdir()
            transfer(stage, d, meta, write=True)
            stage.rename(folder)
    return meta


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--check", action="store_true")
    a = parser.parse_args()
    m = export(a.input, a.output, a.check)
    print(
        json.dumps(
            {
                "session": m["session"],
                "check": a.check,
                "flag": m["flag"],
                "events": m["fields"]["events"]["shape"][0],
                "status": "validated",
            }
        )
    )


if __name__ == "__main__":
    main()
