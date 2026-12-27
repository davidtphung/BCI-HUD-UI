"""Local CPU training for private four-channel Ganglion Live takes."""
import argparse
from hashlib import sha256
import json
import math
import os
from pathlib import Path
import sys
import tempfile

import numpy as np

# The Mac launcher uses isolated mode. Import only the kit's own sibling module.
sys.path.insert(0, str(Path(__file__).resolve().parent))
from recording import COLUMNS, RATE, WIDTH, read_take, require, windows  # noqa: E402
from report import compare, render  # noqa: E402


def features(x, notch):
    """Four log RMS values, with line rejection and first differences for DC."""
    # The browser applies precisely these operations to a trailing half second.
    # The RMS of a derivative is an activity feature, not calibrated EMG power.
    a = 2 * math.cos(2 * math.pi * notch / RATE)
    z = x[:, :, 2:] - a*x[:, :, 1:-1] + x[:, :, :-2]
    return (z[:, :, 1:]-z[:, :, :-1]).square().mean(dim=-1).sqrt().log1p()


def fit(batch, source, notch, multi):
    import torch
    from torch import nn

    torch.manual_seed(143)
    torch.set_num_threads(1)
    x = torch.from_numpy(batch["X_uv"])
    y = torch.from_numpy(batch["y"])
    held = torch.from_numpy(batch["held_out"])
    values = features(x, notch)
    train = values[~held]
    # Never fit the scaler on the held-out round or held-out recording.
    center = train.mean(dim=0)
    scale = train.std(dim=0, unbiased=False).clamp_min(.05)
    z = ((values-center)/scale).float()
    target = y[~held]
    weight = (len(target)-target.sum(0))/target.sum(0)

    # Four independent logistic outputs allow simultaneous positive labels.
    # Only the corresponding lead enters each output. A positive slope keeps
    # a quiet or flat lead from being learned as an intentional contraction.
    raw_slope = nn.Parameter(torch.zeros(4))
    bias = nn.Parameter(torch.zeros(4))
    optimizer = torch.optim.Adam([raw_slope, bias], lr=.055)
    loss = nn.BCEWithLogitsLoss(pos_weight=weight)
    for _ in range(200):
        logits = z[~held]*nn.functional.softplus(raw_slope) + bias
        cost = loss(logits, target)
        optimizer.zero_grad()
        cost.backward()
        optimizer.step()

    with torch.no_grad():
        slope = nn.functional.softplus(raw_slope)
        probability = torch.sigmoid(z[held]*slope + bias)
        # The three overlapping windows per cue are one evaluation unit.
        expected = y[held][::3].bool()
        predicted = probability.reshape(-1, 3, 4).mean(1) >= .5
        hits = (predicted & expected).sum(0)
        extras = (predicted & ~expected).sum(0)
        missed = (~predicted & expected).sum(0)
        correct = (predicted == expected).all(1)
        resting = ~expected.any(1)
        exact = int(correct.sum())
        metrics = dict(
            source=source, split="last take" if multi else "round 3",
            train_windows=int((~held).sum()), held_out_windows=int(held.sum()),
            evaluated_cues=len(expected), exact_matches=exact,
            exact_fraction=exact/len(expected), always_rest_fraction=float(resting.double().mean()),
            rest_cues=int(resting.sum()), false_rest_cues=int((resting & ~correct).sum()),
            channels={name: dict(hits=int(hits[i]), extras=int(extras[i]), missed=int(missed[i]))
                      for i, name in enumerate(COLUMNS)},
            note="Agreement with prompted labels. This small check is not validation on a person.",
        )
        state = dict(center=center, scale=scale, slope=slope, bias=bias)
        model = dict(schema="telepathy-voice-model/1", source=source, notch_hz=notch,
                     channels=COLUMNS, sample_rate_hz=RATE, window_samples=WIDTH,
                     **{key: value.tolist() for key, value in state.items()})
        return state, model, metrics, predicted.tolist()


def run(paths, *, practice=False, prepare_only=False, output=None):
    require(1 <= len(paths) <= 12, "Choose between one and twelve takes.")
    takes = [read_take(p, practice=practice) for p in paths]
    require(len({t["id"] for t in takes}) == len(takes) and
            len({sha256(t["ch_uv"].tobytes()).digest() for t in takes}) == len(takes),
            "Duplicate recordings cannot serve as separate train and test takes.")
    src = takes[0]["source"]
    print(f"{src} / {len(takes)} take(s) / CH1–CH4 / {RATE} Hz / µV")
    if practice:
        print("PRACTICE ONLY. Generated signals do not measure performance on hardware.")
    if not prepare_only:
        require(len({t["notch_hz"] for t in takes}) == 1, "Use the same line filter in each take.")
        batch = windows(takes)
        print("X_uv", list(batch["X_uv"].shape), "y", list(batch["y"].shape))
        state, model, metrics, predicted = fit(batch, src, takes[0]["notch_hz"], len(takes) > 1)
        metrics.update(compare(batch, takes, predicted))
        metrics.update(takes=len(takes), excluded_trials=[t["excluded_trials"].tolist() for t in takes],
                       skipped_phases=sum(int((~t["usable"][::400]).sum()) for t in takes))
    if output is None:
        where = Path(tempfile.mkdtemp(prefix="Ganglion-training-", dir=Path.cwd()))
    else:
        where = Path(output)
        where.mkdir(mode=0o700, parents=True, exist_ok=False)
    for i, data in enumerate(takes, 1):
        np.savez_compressed(where / f"recording-{i:02d}.npz", **data)
    if not prepare_only:
        import torch
        np.savez_compressed(where / "windows.npz", **batch)
        torch.save(state, where / "model.pt")
        for name, doc in (("metrics.json", metrics), ("voice-model.json", model)):
            (where / name).write_text(json.dumps(doc, indent=2, allow_nan=False)+"\n", encoding="utf-8")
        (where / "Cue report.html").write_text(render(metrics), encoding="utf-8")
        print("Held out", metrics["split"], "·", metrics["exact_matches"], "of",
              metrics["evaluated_cues"], "cues matched all four labels.")
        print("Rest cues with an extra note", metrics["false_rest_cues"], "/", metrics["rest_cues"])
        print("Original note gates matched", metrics["played_matches"], "of", metrics["evaluated_cues"],
              "cues. Open Cue report.html in the output folder to compare.")
        print("Compare with always predicting rest:", f'{metrics["always_rest_fraction"]:.1%}')
        if metrics["exact_fraction"] <= metrics["always_rest_fraction"] or metrics["false_rest_cues"]:
            print("CAUTION: weak holdout or false notes at rest. Check cues, electrodes and layout, then repeat before using this model.")
        else:
            print("Use voice-model.json in Ganglion Live only with the same source and lead layout.")
    else:
        print("Saved raw arrays only. No model was fitted.")
    print("Private output:", where)
    return where


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("takes", nargs="+", type=Path, help="Saved JSON files. The last take is held out if there are several.")
    parser.add_argument("--practice", action="store_true", help="Accept Practice only. Never mix with Ganglion.")
    parser.add_argument("--prepare-only", action="store_true", help="Save raw NPZ arrays, including free play or partial takes.")
    parser.add_argument("--output", type=Path, help="New private directory. Defaults to a fresh folder here.")
    args = parser.parse_args()
    os.umask(0o077)
    try:
        run(args.takes, practice=args.practice, prepare_only=args.prepare_only, output=args.output)
    except (ValueError, OSError, OverflowError, RecursionError, ImportError) as e:
        parser.exit(1, f"Could not process take: {e}\n")


if __name__ == "__main__":
    main()
