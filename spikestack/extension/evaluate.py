"""Animal head-direction readout and independent simulated firmware challenge."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import sys
import urllib.request

import numpy as np


ROOT = Path(__file__).resolve().parent.parent
REV = "82ded9cb929342e0636d1662d52f480d9793b975"
BASE = "https://raw.githubusercontent.com/pynapple-org/pynapple/" + REV + "/"
NWB = "tests/nwbfilestest/neurosuite/pynapplenwb/A2929-200711.nwb"
HASHES = {
    "LICENSE": "89fd289761dc133af2548f1743010bdb18fc4e3f1d70c6b45bbbe2421190aacd",
    "README.md": "c184d2c874587076e6d7e841b58a52c436c5229df8b7086ab869bd12dced00ec",
    NWB: "a329216d2108dac0fff3fd3326c99f52f1bec6c354c2cdb330978e558caeb1f2",
}


def verified(name, value):
    if hashlib.sha256(value).hexdigest() != HASHES[name]:
        raise ValueError("Unreviewed source bytes: " + name)
    return value


def fetch():
    for name in HASHES:  # Verify license and documentation first
        url = BASE + name
        req = urllib.request.Request(url, headers={"User-Agent": "SpikeStack-benchmark/1"})
        with urllib.request.urlopen(req, timeout=45) as stream:
            if stream.url != url:
                raise ValueError("Unreviewed redirect")
            data = verified(name, stream.read(8_000_000))
    return data


def aggregate(spikes, times, directions):
    # Bin end uses the last available behavior label strictly before the edge.
    edges = times[0] + 0.25 * np.arange(int((times[-1] - times[0]) / .25) + 1)
    ix = np.searchsorted(times, edges[1:], side="left") - 1
    if (np.diff(times) <= 0).any() or (edges[1:] - times[ix] > .02).any():
        raise ValueError("Tracking timestamps unordered or labels stale")
    counts = []
    for train in spikes:
        if (np.diff(train) < 0).any() or not np.all(np.isfinite(train)):
            raise ValueError("Unordered or missing spikes")
        counts.append(np.diff(np.searchsorted(train, edges, side="left")))
    return np.array(counts).T, directions[ix]


def angle_error(a, b):
    return np.abs(np.rad2deg(np.angle(np.exp(1j * (a - b)))))


def decode(x, y):
    split = len(y) * 3 // 4
    end = split - 4  # 1 s unused before held-out segment
    train = x[:end]
    z = (x - train.mean(axis=0)) / np.maximum(train.std(axis=0), 1e-9)
    targets = np.stack([np.cos(y[:end]), np.sin(y[:end])], axis=1)
    center = targets.mean(axis=0)
    a = z[:end]
    beta = np.linalg.solve(a.T @ a + 10 * np.eye(a.shape[1]), a.T @ (targets - center))
    preds = z[split:] @ beta + center
    pred_angles = np.arctan2(preds[:, 1], preds[:, 0])
    observed = y[split:]
    err = angle_error(observed, pred_angles)
    # Circular moving-block bootstrap of absolute errors. Conditional on fitted model.
    rng = np.random.default_rng(403)
    starts = rng.integers(0, len(err), size=(2000, (len(err) + 19) // 20))
    blocks = ((starts[..., None] + np.arange(20)) % len(err)).reshape(2000, -1)
    bootstrap = err[blocks[:, :len(err)]].mean(axis=1)
    return dict(train_bins=end, test_bins=len(err), bin_ms=250, gap_bins=4,
                mae_deg=float(err.mean().round(3)),
                ci95_deg=np.quantile(bootstrap, [.025, .975]).round(3).tolist(),
                baseline_deg=float(angle_error(observed, np.arctan2(*center[::-1])).mean().round(3)),
                shifted_deg=float(angle_error(observed, np.roll(pred_angles, 120)).mean().round(3)))


def recording(data):
    import h5py
    with h5py.File(io.BytesIO(verified(NWB, data)), "r") as f:
        ry = f["acquisition/CompassDirection/ry"]
        times, angles = ry["timestamps"][:], ry["data"][:]
        spikes = f["units/spike_times"][:]
        ix = f["units/spike_times_index"][:]
        if (f["identifier"][()] != b"A2929-200711" or ry["data"].attrs["unit"] != "radian"
                or ix[-1] != len(spikes) or not np.isfinite(angles).all()
                or f["intervals/epochs/tags"][1] != b"wake"
                or times[0] < f["intervals/epochs/start_time"][1]
                or times[-1] > f["intervals/epochs/stop_time"][1]):
            raise ValueError("Unsupported session or tracking interval")
        trains = np.split(spikes, ix[:-1].astype(int))
        counts, y = aggregate(trains, times, angles)
        return dict(session="A2929-200711", species="animal · species unspecified", sessions=1,
                    units=len(ix), spike_count=len(spikes), tracking_samples=len(times),
                    spikes_in_complete_bins=int(counts.sum()), nwb=f.attrs["nwb_version"],
                    input="MEASURED · sorted units and tracked head direction", output="PREDICTED",
                    source="https://github.com/pynapple-org/pynapple/tree/" + REV + "#readme",
                    revision=REV, sha256=HASHES[NWB], **decode(counts, y))


def match(truth, detected, window):
    """One-to-one maximum cardinality pairing for sorted times."""
    i = j = hits = 0
    while i < len(truth) and j < len(detected):
        if truth[i] + window < detected[j]:
            i += 1
        elif detected[j] + window < truth[i]:
            j += 1
        else:
            hits += 1
            i += 1
            j += 1
    return hits


def residual(raw):
    """Mirror ss_filter integer Q8 semantics for aggregate diagnostics."""
    out = np.empty(len(raw), dtype=int)
    level = int(raw[0]) * 256
    for i, code in enumerate(raw):
        delta = int(code) * 256 - level
        sign = -1 if delta < 0 else 1
        level += sign * (abs(delta) // 16)
        out[i] = sign * ((abs(delta) + 128) // 256)
    return out


def simulation():
    import spikeinterface as si
    if si.__version__ != "0.103.0":
        raise ValueError("Use SpikeInterface 0.103.0")
    sys.path.insert(0, str(ROOT))
    from sim import extract
    runs = []
    seeds = [882, 883, 884, 885, 886]
    for seed in seeds:
        rec, sorting = si.generate_ground_truth_recording(
            durations=[4.], num_channels=8, num_units=1, sampling_frequency=20000., seed=seed)
        raw = np.clip(np.rint(rec.get_traces()), -512, 511).astype("<i2")
        channel = int(rec.templates[0].min(axis=0).argmin())
        truth = sorting.get_unit_spike_train(unit_id=sorting.unit_ids[0])
        events = extract(raw, threshold=35)
        detected = events[events[:, 1] == channel, 0]
        filtered = residual(raw[:, channel])
        if not np.array_equal(filtered[detected], events[events[:, 1] == channel, 3]):
            raise ValueError("Q8 residual differs from emitted trough")
        minima = [filtered[max(0, int(t) - 10):int(t) + 11].min() for t in truth]
        runs.append(dict(seed=seed, truth=len(truth), detections=len(detected),
                         template_min=round(float(rec.templates.min()), 3),
                         filtered_range=[int(filtered.min()), int(filtered.max())],
                         threshold_samples=int(np.sum(filtered <= -35)),
                         trough_range=[int(min(minima)), int(max(minima))],
                         matches=match(truth, detected, 10), channel=channel,
                         raw_sha256=hashlib.sha256(raw.tobytes()).hexdigest()))
    sums = {k: sum(item[k] for item in runs) for k in ("truth", "detections", "matches")}
    return dict(generator="SpikeInterface 0.103.0", seeds=seeds, runs=runs,
                input="SIMULATED", output="PREDICTED", tolerance_ms=0.5,
                precision=round(sums["matches"] / sums["detections"], 5),
                recall=round(sums["matches"] / sums["truth"], 5),
                source="https://pypi.org/project/spikeinterface/0.103.0/", **sums)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--local", type=Path, help="Reviewed Pynapple NWB fixture")
    source.add_argument("--fetch", action="store_true", help="Use pinned public MIT test fixture in memory")
    args = parser.parse_args()
    data = fetch() if args.fetch else args.local.read_bytes()
    print(json.dumps({"recording": recording(data), "simulation": simulation()}, indent=2, allow_nan=False))
