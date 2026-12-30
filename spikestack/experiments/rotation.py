"""Paired direction R² under three label budgets. Write only to stdout."""
import hashlib
import json
from pathlib import Path
import sys

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT))
import control
import sim
import sorter

SEEDS = range(201, 211)
PLAN = "8e8b0d383c1ac969332636e05a7161319f60b2402f751e36d38e3e82bb0442ec"


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def aligned(prediction, calibration, cues):
    rotation = control.align(calibration, sim.DIRECTIONS[cues])
    if not np.isclose(np.linalg.det(rotation), 1):
        raise ValueError("invalid rotation")
    return prediction @ rotation


def forecasts(counts, training, calibration):
    # Predictions receive no evaluation labels or trial-wise ground truth.
    flags, _ = control.audit(counts[:80], training)
    x = counts.sum(1)
    model = control.fit(x[:80][~flags], sim.DIRECTIONS[training[~flags]])
    base = control.predict(x[112:136], model)
    cal = control.predict(x[104:112], model)
    return np.stack([base, aligned(base, cal[:4], calibration[:4]),
                     aligned(base, cal, calibration)])


def trial(seed):
    data = sim.simulate(seed)
    events = sim.extract(data.raw)
    _, usable, _, keep = sim.quality(data.raw, events)
    units, _, _ = sorter.sort(events[keep], "online", usable)
    counts = control.bin_events(events[keep], units)
    cal = data.cue[104:112]
    pred = forecasts(counts, data.cue[:80], cal)
    # Perturb unused labels. The first two arms must be invariant.
    changed = cal.copy()
    changed[4:] = (changed[4:] + 4) % 8
    check = forecasts(counts, data.cue[:80], changed)
    np.testing.assert_array_equal(pred[:2], check[:2])
    y = sim.DIRECTIONS[data.target[112:136]]
    return [control.r2(y, p) for p in pred]


def run():
    if digest(HERE / "plan.md") != PLAN or (sim.N_TRAIN, sim.ADAPT, sim.SHIFT) != (
        80, slice(104, 112), slice(112, 136)
    ):
        raise ValueError("plan or split changed")
    names = ["frozen", "four", "eight"]
    rows = np.array([trial(seed) for seed in SEEDS])
    draws = np.random.default_rng(913).integers(len(rows), size=(20_000, len(rows)))
    summary = {}
    contrasts = [(1, 0), (2, 0), (1, 2)]
    for i, j in [(i, None) for i in range(3)] + contrasts:
        x = rows[:, i] if j is None else rows[:, i] - rows[:, j]
        key = names[i] if j is None else names[i] + "_minus_" + names[j]
        interval = np.quantile(x[draws].mean(axis=1), [.025, .975])
        summary[key] = dict(mean=float(x.mean()), sample_sd=float(x.std(ddof=1)),
                            mean_ci95=interval.tolist())
        if j is not None:
            summary[key]["wins"] = int((x > 0).sum())
    return dict(flag="SIMULATED", metric="pooled direction R2", plan_sha256=PLAN,
                numpy=np.__version__, script_sha256=digest(Path(__file__)),
                seeds=[dict(seed=s, **dict(zip(names, row.tolist()))) for s, row in zip(SEEDS, rows)],
                summary=summary)


if __name__ == "__main__":
    print(json.dumps(run(), indent=2, allow_nan=False))
