"""Reproducible within-recording decoder comparison using the workshop validation split."""

import argparse
import json
import os
import platform
import time
from pathlib import Path

for var in ("OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS", "OMP_NUM_THREADS"):
    os.environ[var] = "1"

import numpy as np
import torch

from . import maze
from .models import SCORE, Kalman, Ridge, TimeOnly, fit_network, history, normalize

SEEDS = (11, 22, 33)
BASELINES = {"time": TimeOnly, "ridge": Ridge, "kalman": Kalman}
NETWORKS = ("gru", "selective", "selective_ssl", "transformer")


def trial_sampler(n):
    rng = np.random.default_rng(143)
    return rng.integers(0, n, size=(2000, n))


def statistics(y, predictions, draws):
    """Bootstrap whole reaches. Recenter the held outcome on each draw."""
    actual = y[:, SCORE]
    y2 = (actual ** 2).sum(axis=(1, 2))
    ysum = actual.sum(axis=1)
    pred = np.stack([p[:, SCORE] for p in predictions])
    sse = ((actual - pred) ** 2).sum(axis=(2, 3))
    denominator = ((actual - actual.mean(axis=(0, 1))) ** 2).sum()
    scores = 1 - sse.sum(axis=1) / denominator
    mismatch = 1 - ((actual - np.roll(pred, 1, axis=1)) ** 2).sum(axis=(1, 2, 3)) / denominator
    resampled_denom = y2[draws].sum(axis=1) - (
        ysum[draws].sum(axis=1) ** 2
    ).sum(axis=1) / (actual.shape[1] * draws.shape[1])
    sampled = 1 - sse.mean(axis=0)[draws].sum(axis=1) / resampled_denom
    summary = {
        "r2": float(scores.mean()), "per_fit_r2": scores.tolist(),
        "seed_sd": float(scores.std(ddof=1)) if len(scores) > 1 else None,
        "mismatched_r2": float(mismatch.mean()),
        "r2_ci95": np.quantile(sampled, [0.025, 0.975]).tolist(),
    }
    return summary, sampled


@torch.inference_mode()
def evaluate(model, x):
    if isinstance(model, torch.nn.Module):
        x = torch.as_tensor(x, dtype=torch.float32)
        estimator = model(x).numpy().astype(np.float64)
        params = sum(p.numel() for p in model.parameters())
    else:
        estimator = model(x)
        params = None
    # Require step-by-step predictions to agree with parallel trial inference.
    delays = []
    for run in range(4):
        state, out = None, []
        for i in range(x.shape[1]):
            token = x[:1, i]
            start = time.perf_counter_ns()
            value, state = model.step(token, i, state)
            elapsed = time.perf_counter_ns() - start
            if run and SCORE.start <= i < SCORE.stop:
                delays.append(elapsed / 1000)
            out.append(np.asarray(value))
        if run == 0:
            np.testing.assert_allclose(np.stack(out, axis=1), estimator[:1],
                                       atol=1e-5, rtol=1e-5)
    return estimator, {
        "neural_parameters": params,
        "step_us_median": float(np.median(delays)),
        "step_us_p95": float(np.quantile(delays, 0.95)),
        "timed_steps": len(delays),
    }


def run():
    start = time.perf_counter()
    torch.set_num_threads(1)
    torch.use_deterministic_algorithms(True)
    counts, velocity, split = maze.load()
    train, hold = split == "train", split == "test"
    x = history(counts)
    mx, sx = normalize(x[train])
    my, sy = normalize(velocity[train])
    x = (x - mx) / sx
    x_train, y_train = x[train], (velocity[train] - my) / sy
    x_val, y_val = x[hold], velocity[hold]
    draws = trial_sampler(len(y_val))
    summaries, boots, demo = {}, {}, {}
    for name in [*BASELINES, *NETWORKS]:
        preds, trials = [], []
        for seed in ((None,) if name in BASELINES else SEEDS):
            t0 = time.perf_counter()
            if seed is None:
                model = BASELINES[name](x_train, y_train)
            else:
                model = fit_network(name, x_train, y_train, counts[train], seed)
            elapsed = time.perf_counter() - t0
            pred, timing = evaluate(model, x_val)
            preds.append(pred * sy + my)
            trials.append({"seed": seed, "fit_seconds": elapsed, **timing})
            if name == "selective" and seed == SEEDS[0]:
                demo = {
                    "model": name, "seed": seed, "trial_index": int(np.flatnonzero(hold)[0]),
                    "source_trial_index": 0, "split": "val", "bin_ms": maze.BIN_MS,
                    "neural_start_ms": maze.NEURAL_START_MS,
                    "velocity_start_ms": maze.VELOCITY_START_MS,
                    "scored_bins": [SCORE.start, SCORE.stop],
                    "counts": counts[hold][0].tolist(),
                    "velocity": y_val[0].tolist(),
                    "prediction": np.round(preds[0][0], 6).tolist(),
                }
        summaries[name], boots[name] = statistics(y_val, preds, draws)
        summaries[name]["runs"] = trials
        print(f"{name}: {summaries[name]['r2']:.5f}, {time.perf_counter() - start:.1f}s",
              flush=True)
    scores = {name: data["r2"] for name, data in summaries.items()}
    for name, info in summaries.items():
        delta = scores[name] - scores["ridge"]
        interval = np.quantile(boots[name] - boots["ridge"], [0.025, 0.975])
        info["vs_ridge"] = {
            "delta": float(delta), "ci95": interval.tolist(),
            "passes_numerical_gate": bool(delta >= 0.02 and interval[0] > 0
                                          and info["mismatched_r2"] < scores["time"]),
        }
    return {
        "dataset": "MC_Maze_Large, CATNIP derivative of DANDI 000138",
        "registry_sha256": maze.REGISTRY, "license": "CC-BY-4.0",
        "species": "Macaca mulatta", "individuals": 1,
        "credit": "Churchland & Kaufman (2022), via CATNIP Laboratory. See public/data/NOTICE.md.",
        "train_reaches": int(train.sum()), "validation_reaches": int(hold.sum()),
        "scope": "Retrospective within-recording workshop validation. No official NLB score.",
        "clock": "5 ms bins. Feature i sums counts [i-16, i), ending 80 ms before velocity i.",
        "provenance": {"counts": "MEASURED (sorted)", "velocity": "MEASURED (processed)",
                       "prediction": "PREDICTED", "alignment": "workshop convention"},
        "scores": scores, "metrics": summaries,
        "ssl_vs_unpretrained": {
            "delta": scores["selective_ssl"] - scores["selective"],
            "ci95": np.quantile(boots["selective_ssl"] - boots["selective"],
                                [0.025, 0.975]).tolist(),
        },
        "bootstrap": {"seed": 143, "draws": len(draws), "unit": "validation reach",
                      "scope": "fixed training sample, average over fixed model seeds"},
        "environment": {"python": platform.python_version(), "numpy": np.__version__,
                        "torch": torch.__version__, "machine": platform.machine(),
                        "torch_threads": torch.get_num_threads()},
        "elapsed_seconds": time.perf_counter() - start, "demo": demo,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    result = run()
    encoded = json.dumps(result, allow_nan=False, separators=(",", ":"))
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(encoded + "\n")
