# %% [markdown]
# # Ganglion Live · From four traces to four notes
#
# **NLT143 RESEARCH · Local PyTorch exercise**
#
# Can a model distinguish a single note, a chord and rest? Open this notebook in a local
# Python environment with NumPy and PyTorch, or run the included `learn.py` using the
# Mac kit's `.venv-train/bin/python`. Everything runs on CPU. No code here sends data,
# installs packages or writes weights. Keep personal files and notebook outputs private.
#
# Start with the [generated Practice exercise](https://github.com/davidtphung/BCI-HUD-UI/tree/data/ganglion-live).
# Unzip it first. When you want to use a real recording, save a guided Ganglion take and
# run the command under it. In a local copy of this notebook, set `my_run` to the new
# training folder. A free performance has no cue labels.
#
# ## 1 · Check the source
# A sample contains CH1 through CH4 in microvolts. Each row of `ch_uv` holds one lead.
# The 200 Hz sample clock advances every 5 ms. A complete 72-second recording has
# 14,400 samples per lead. This example keeps the original values and the cue labels separate.

# %%
from pathlib import Path
import json
import math
import numpy as np
import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset

# Leave this as None for the generated Practice exercise.
# For a private run, use a local path such as Path.home() / "Downloads" / "Ganglion-training-..."
my_run = None
package = Path(__file__).resolve().parent if "__file__" in globals() else Path.cwd()
if my_run is None:
    folder = package if (package / "windows.npz").is_file() else Path.home() / "Downloads" / "Ganglion-Live-Practice"
    expected_source = "Practice"
else:
    folder = Path(my_run).expanduser()
    expected_source = "Ganglion"

if not (folder / "windows.npz").is_file():
    raise FileNotFoundError("Open this beside the extracted windows.npz or specify the training folder.")
report = json.loads((folder / "metrics.json").read_text(encoding="utf-8"))
if report["source"] != expected_source:
    raise ValueError("The file source does not match the selected exercise.")
with np.load(folder / "recording-01.npz", allow_pickle=False) as recording:
    assert str(recording["source"]) == expected_source
    assert list(recording["channels"]) == ["CH1", "CH2", "CH3", "CH4"]
    assert int(recording["sample_rate_hz"]) == 200
    assert np.all(np.diff(recording["t_ms"]) == 5)
    line_hz = int(recording["notch_hz"])
    raw = recording["ch_uv"]
print(expected_source, "· first take", raw.shape, "· line filter", line_hz, "Hz")
print("Duration", raw.shape[1] / 200, "seconds")

# %% [markdown]
# ## 2 · Keep a fair test
# Each prompt lasts two seconds. Three overlapping windows begin at 0.75, 1.00 and
# 1.25 seconds. Each window contains 100 samples. A single trial contains rest and a
# gesture. Splitting the individual windows randomly could leak the same gesture into
# both training and testing. Keep entire trials together. The trainer holds out round 3
# of one recording or the entire last recording when several were supplied.

# %%
with np.load(folder / "windows.npz", allow_pickle=False) as windows:
    x = torch.from_numpy(windows["X_uv"])
    y = torch.from_numpy(windows["y"])
    held = torch.from_numpy(windows["held_out"])
    groups = list(zip(windows["session"], windows["trial"]))
training_groups = {groups[i] for i in range(len(groups)) if not held[i]}
test_groups = {groups[i] for i in range(len(groups)) if held[i]}
assert training_groups.isdisjoint(test_groups)
assert x.shape[1:] == (4, 100) and y.shape == (len(x), 4)
assert torch.isfinite(x).all() and ((y == 0) | (y == 1)).all()
print("Signal windows", list(x.shape), "· labels", list(y.shape))
print("Train", int((~held).sum()), "· held out", int(held.sum()))

# %% [markdown]
# ## 3 · Inspect a training batch
# Each cue uses four binary labels. CH1 + CH3 is `[1, 0, 1, 0]`. A rest is four zeros.
# The labels come from the cues you chose to include. The audio and recorded gate
# decisions never enter the training targets.

# %%
batches = DataLoader(TensorDataset(x[~held], y[~held]), batch_size=8)
signals, labels = next(iter(batches))
print("Batch", list(signals.shape), "· prompts", list(labels.shape))
print("Active channels in the first batch", labels.int().sum(dim=1).tolist())

# %% [markdown]
# ## 4 · Turn 100 measurements into one activity score per lead
# A short filter cancels the selected line frequency. A first difference suppresses
# constant offsets. Root mean square measures how much the filtered trace fluctuates.
# Taking log(1 + RMS) compresses large values. Mean and scale come from training data only.
# A bigger number does not establish intent. Motion artifacts can raise the score too.

# %%
coefficient = 2 * math.cos(2 * math.pi * line_hz / 200)
filtered = x[:, :, 2:] - coefficient * x[:, :, 1:-1] + x[:, :, :-2]
differences = filtered[:, :, 1:] - filtered[:, :, :-1]
features = differences.square().mean(-1).sqrt().log1p()
center = features[~held].mean(0)
scale = features[~held].std(0, unbiased=False).clamp_min(0.05)
z = ((features - center) / scale).float()
print("Feature table", list(z.shape))

# %% [markdown]
# ## 5 · Learn four independent gates
# A softmax would force the notes to compete. Four sigmoid scores let a pair play at once.
# Each channel has one positive slope and one bias. There are only eight learned parameters.
# Weighting positive labels helps account for the many rest and inactive examples.
# These are the same operations as the Mac trainer. We train on the full training set
# in each step because it is small.

# %%
torch.set_num_threads(1)
torch.manual_seed(143)
slope_parameter = nn.Parameter(torch.zeros(4))
bias = nn.Parameter(torch.zeros(4))
optimizer = torch.optim.Adam([slope_parameter, bias], lr=0.055)
targets = y[~held]
positive = targets.sum(0)
assert ((positive > 0) & (positive < len(targets))).all()
loss = nn.BCEWithLogitsLoss(pos_weight=(len(targets) - positive) / positive)
for step in range(200):
    logits = z[~held] * nn.functional.softplus(slope_parameter) + bias
    cost = loss(logits, targets)
    optimizer.zero_grad()
    cost.backward()
    optimizer.step()
    if step in (0, 49, 99, 199):
        print("Step", step + 1, "· training loss", round(cost.item(), 4))

# %% [markdown]
# ## 6 · Count each held-out cue once
# Take the mean of the three overlapping model probabilities per channel, then
# threshold at 0.50. Count a match only when all four outputs agree with the prompt.
# Also check extra notes during rest. A model that always predicts silence can still
# appear right on half the cues. This is a small check of prompted labels.
# A perfect Practice score says nothing about performance with a person's signals.

# %%
with torch.no_grad():
    probabilities = torch.sigmoid(z[held] * nn.functional.softplus(slope_parameter) + bias)
    scores = probabilities.reshape(-1, 3, 4).mean(1)
    answers = y[held].reshape(-1, 3, 4).bool()
    assert (answers == answers[:, :1]).all()
    expected = answers[:, 0]
    resting = ~expected.any(1)

def evaluate(threshold):
    predicted = scores >= threshold
    exact = (predicted == expected).all(1)
    return int(exact.sum()), int((resting & ~exact).sum())

matches, false_rest = evaluate(0.5)
print("All four matched", matches, "of", len(scores), "cues")
print("Extra notes at rest", false_rest, "of", int(resting.sum()))
print("Always predicting rest would match", int(resting.sum()), "cues")
print("Recorded notes matched", report["played_matches"], "cues")
print("Same result as the Mac trainer", (matches, false_rest) == (report["exact_matches"], report["false_rest_cues"]))

# %% [markdown]
# ## 7 · Try a different threshold
# Compare thresholds to see the tradeoff. Treat this as exploration. Once you choose
# a setting, use a separate take to evaluate it fairly. The live instrument also checks
# calibration, release timing, mute and flat channels. Offline and live counts may differ.
# Try `voice-model.json` from the trainer in **Voice settings** at low volume.
# Keep generated models in Practice and keep real recordings on your Mac.

# %%
for threshold in (0.25, 0.5, 0.75):
    good, extra = evaluate(threshold)
    print("Gate", threshold, "· matches", good, "· rest errors", extra)
