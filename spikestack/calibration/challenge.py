"""Frozen threshold comparison for simulated single-unit arrays only."""
import hashlib
import json
from pathlib import Path
import sys

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from extension.evaluate import match
from sim import extract

FS = 20_000
NOISE = (3, 5, 8, 12)
ARMS = ("fixed35", "robust5", "robust3")
PLAN_HASH = "235a89290101c781c929c672c837e8e209f5fa795e2efd5f985113fd76d0ecbc"


def thresholds(raw):
    prefix = raw[:FS].astype(np.float64)
    scale = np.median(np.abs(np.diff(prefix, axis=0))) / (0.67449 * np.sqrt(2))
    def limit(k):
        return int(np.clip(np.ceil(k * scale), 1, 1023))
    return {"fixed35": 35, "robust5": limit(5), "robust3": limit(3)}


def pool(times):
    accepted = []
    for time in times:
        if FS <= time < 4 * FS and (not accepted or time >= accepted[-1] + 24):
            accepted.append(int(time))
    return accepted


def infer(raw):
    """Never consult template or truth. C output is in sample order."""
    return {arm: (level, pool(extract(raw, level)[:, 0]))
            for arm, level in thresholds(raw).items()}


def adc(rec):
    return np.clip(np.rint(rec.get_traces()), -512, 511).astype("<i2")


def run(seed, noise, control_seed):
    import spikeinterface as si
    from spikeinterface.core.generate import NoiseGeneratorRecording
    if si.__version__ != "0.103.0":
        raise ValueError("Requires the reviewed SpikeInterface 0.103.0")
    config = dict(durations=[4.], num_channels=8, sampling_frequency=FS, dtype="float32")
    options = dict(noise_levels=float(noise), strategy="on_the_fly")
    rec, sorting = si.generate_ground_truth_recording(
        **config, num_units=1, noise_kwargs=options, seed=seed)
    raw = adc(rec)
    observed = infer(raw)
    row = dict(seed=seed, noise=noise, adc_sha256=hashlib.sha256(raw.tobytes()).hexdigest())
    if control_seed is not None:
        control_raw = adc(NoiseGeneratorRecording(
            **config, **options, seed=control_seed, noise_block_size=FS))
        controls = infer(control_raw)
        row.update(control_seed=control_seed,
                   control_sha256=hashlib.sha256(control_raw.tobytes()).hexdigest())
    truth = sorting.get_unit_spike_train(unit_id=sorting.unit_ids[0])
    truth = truth[(truth >= FS) & (truth < 4 * FS)]
    for arm, (level, times) in observed.items():
        tp = match(truth, times, 10)
        result = dict(threshold=level, tp=tp, fp=len(times)-tp, fn=len(truth)-tp)
        if control_seed is not None:
            limit, noise_times = controls[arm]
            result.update(control_threshold=limit, control_fp=len(noise_times))
        row[arm] = result
    return row


def ratio(a, b):
    return round(a/b, 7) if b else None


def metrics(rows, arm):
    tp, fp, fn = [sum(row[arm][k] for row in rows) for k in ("tp", "fp", "fn")]
    result = dict(tp=tp, fp=fp, fn=fn, precision=ratio(tp, tp+fp),
                  recall=ratio(tp, tp+fn), f1=ratio(2*tp, 2*tp+fp+fn))
    if "control_fp" in rows[0][arm]:
        total = sum(row[arm]["control_fp"] for row in rows)
        result.update(control_fp=total, control_fp_s=ratio(total, 3*len(rows)))
    return result


def summaries(rows):
    return {a: metrics(rows, a) for a in ARMS}


def paired(rows):
    groups = np.array([[i for i, row in enumerate(rows) if row["noise"] == level]
                       for level in NOISE])
    rng = np.random.default_rng(983)
    deltas = {a: {m: [] for m in ("precision", "recall", "control_fp_s")} for a in ARMS[1:]}
    for _ in range(2000):
        indices = np.take_along_axis(groups, rng.integers(0, 4, groups.shape), axis=1)
        sample = summaries([rows[i] for i in indices.ravel()])
        for arm, stats in deltas.items():
            for metric, values in stats.items():
                candidate = sample[arm][metric]
                base = sample["fixed35"][metric]
                if candidate is not None and base is not None:
                    values.append(candidate - base)
    return {a: {m: dict(draws=len(v), interval95=np.quantile(v, [.025, .975]).round(6).tolist()
                       if v else None) for m, v in stats.items()} for a, stats in deltas.items()}


def experiment():
    if hashlib.sha256((HERE / "PLAN.md").read_bytes()).hexdigest() != PLAN_HASH:
        raise ValueError("Protocol changed")
    retrospective = run(883, 5, None)
    reference = json.loads((HERE.parent / "extension/results.json").read_text())
    original = next(r for r in reference["simulation"]["runs"] if r["seed"] == 883)
    if retrospective["adc_sha256"] != original["raw_sha256"]:
        raise ValueError("Seed 883 no longer reproduces the original ADC buffer")
    rows = [run(seed, NOISE[seed % 4], seed+1000) for seed in range(3100, 3116)]
    overall = summaries(rows)
    further_study = [arm for arm in ARMS[1:] if overall[arm]["precision"] is not None
                     and overall[arm]["precision"] >= .95 and overall[arm]["control_fp_s"] <= .1
                     and overall[arm]["recall"] > overall["fixed35"]["recall"]]
    return dict(input="SIMULATED", output="PREDICTED", generator="SpikeInterface 0.103.0",
                plan_sha256=PLAN_HASH, seconds_per_arm_per_condition=48, auto_promote=False,
                further_study=further_study, overall=overall,
                paired_difference_vs_fixed35=paired(rows),
                by_noise={n: summaries([r for r in rows if r["noise"] == n]) for n in NOISE},
                retrospective=retrospective, retrospective_metrics=summaries([retrospective]),
                held_out=[dict(**r, metrics=summaries([r])) for r in rows])


if __name__ == "__main__":
    print(json.dumps(experiment(), indent=2, allow_nan=False))
