# %% [markdown]
# # Four channels to one switch
# **NLT143 RESEARCH · David T Phung** · [Interactive channel lab](https://linked.davidtphung.com/channels/) · [Source](https://github.com/davidtphung/BCI-HUD-UI/tree/claw/analysis/datasets)
#
# In this lesson you’ll open five **simulated** surface EMG sessions, make a PyTorch batch and train a small classifier on a CPU. One question guides the experiment. **Can a 100 ms window tell us whether the simulator was trying to press a switch?**
#
# Run the cells in order. Colab includes NumPy and PyTorch. Locally, put `signals.npz` next to this notebook and install `numpy` and `torch` in a separate Python environment. The first cell can fetch the verified public simulations if the file is missing. It never uploads a file. Keep personal signals on your own computer.
#
# A model prediction here describes a **window**. It is neither a decoded thought nor a validated click. Studio uses a separate causal switch detector. This experiment never drives hardware.

# %% [markdown]
# ## 1 · Get the data
# An NPZ file is a bundle of named arrays. `channels_uv` contains the input in microvolts, `gesture` marks intended presses and `artifact` marks interference. The detector output `pulse` is **not** a training label.
# %%
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from urllib.request import urlopen

import numpy as np
import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset

REVISION = "1f239b9230da1a159d90be39bb2202870ddb2739"
DATA_URL = f"https://raw.githubusercontent.com/davidtphung/BCI-HUD-UI/{REVISION}/analysis/datasets/signals.npz"
DATA_HASH = "fa4544f96b28626c5743c533437eff6331780631ac9ccfa1287f70d154fb04b6"


def load_data(path):
    if path.is_file():
        raw = path.read_bytes()
    else:
        with urlopen(DATA_URL, timeout=45) as response:
            raw = response.read(2_000_000)
    if sha256(raw).hexdigest() != DATA_HASH:
        raise ValueError("Expected the original simulated signals.npz. Check the file and revision.")
    with np.load(BytesIO(raw), allow_pickle=False) as archive:
        return {key: archive[key] for key in archive.files}


folder = Path(__file__).resolve().parent if "__file__" in globals() else Path.cwd()
data = load_data(folder / "signals.npz")
assert data["simulated"].item() and data["hz"].item() == 200
names = data["scenario"].tolist()
print("Synthetic sessions · shape [session, sample, channel]", data["channels_uv"].shape)
for name, channel in zip(names, data["switch_ch"]):
    print(f"{name:10}  CH{channel}  ->  EXG Channel {channel - 1}")

# %% [markdown]
# ## 2 · Give each axis a meaning
# `torch.from_numpy` turns a NumPy array into a tensor. `float()` gives the model 32-bit numbers. `permute` moves the channel axis before time. Try changing `example` to `"clean"`. Which physical input is active?
# %%
signals = torch.from_numpy(data["channels_uv"]).float().permute(0, 2, 1)
example = "quiet"
session = names.index(example)
channel_index = int(data["switch_ch"][session]) - 1
print("Tensor [session, channel, sample]", tuple(signals.shape))
print("First five readings in µV", signals[session, channel_index, :5])
print("Samples in one second", signals[session, :, :200].shape)

# %% [markdown]
# ## 3 · Cut windows without leaking the answers
# At 200 Hz, one sample arrives every 5 ms. Twenty samples span 100 ms. Use only the two tasks before calibration, remove their two-second lead-ins and cut each task separately. The after tasks repeat the **exact same input**, so testing on them would leak training data. Calibration is a different task.
#
# A window is positive when an intended gesture occupies at least half of it. Interference alone is negative. We split by whole scenario before shuffling training windows. These are simulated conditions on a shared schedule, never independent participants.
# %%
window = 20
train_names = ["quiet", "clean", "repeat"]
test_names = ["artifacts", "mains"]
assert set(train_names).isdisjoint(test_names)
assert sorted(train_names + test_names) == sorted(names)


def make_windows(name):
    i = names.index(name)
    tasks, labels = [], []
    for block in (1, 2):
        keep = (data["segment"] == block) & (data["local_ms"] >= 0)
        assert keep.sum() % window == 0
        x = signals[i][:, keep].unfold(1, window, window).transpose(0, 1)
        intended = torch.from_numpy(data["gesture"][i, keep]).reshape(-1, window)
        tasks.append(x)
        labels.append((intended.float().mean(dim=1) >= 0.5).float())
    return torch.cat(tasks), torch.cat(labels)


sets = {name: make_windows(name) for name in names}
x_train = torch.cat([sets[name][0] for name in train_names])
y_train = torch.cat([sets[name][1] for name in train_names])
training = TensorDataset(x_train, y_train)
batch_x, batch_y = next(iter(DataLoader(training, batch_size=32)))
print("Batch [window, channel, sample]", tuple(batch_x.shape))
print("Training windows", len(training), "· positive windows", int(y_train.sum()))
print("Held out for evaluation", test_names)

# %% [markdown]
# ## 4 · Compare two features
# Root mean square (RMS) summarizes a signal’s amplitude. Our first feature takes the largest RMS of the four channels. A strong power-line hum could raise every input at once. For the second feature, subtract the median channel RMS before classifying.
#
# Both features assume a **single** active channel. They can fail when several muscles move together, a lead floats or a movement artifact looks like a gesture. The second feature is a teaching experiment, independent of the recorder’s 50/60 Hz notch filter.
# %%
def feature(x, relative):
    centered = x - x.mean(dim=2, keepdim=True)
    rms = centered.square().mean(dim=2).sqrt()
    peak = rms.amax(dim=1)
    if relative:
        peak = peak - rms.quantile(0.5, dim=1)
    return torch.log1p(peak).unsqueeze(1)


print("Feature shape", tuple(feature(batch_x, relative=True).shape))

# %% [markdown]
# ## 5 · Train two tiny models
# Each `nn.Linear(1, 1)` learns a weight and bias. A logit above zero predicts a gesture. Standardize each feature with the **training** mean and standard deviation only. Weight positives more because most windows are quiet. Gradients tell the optimizer which direction reduces error.
# %%
torch.set_num_threads(1)


def fit(relative):
    torch.manual_seed(143)
    f = feature(x_train, relative)
    mean, std = f.mean(), f.std().clamp_min(1e-6)
    model = nn.Linear(1, 1)
    optimizer = torch.optim.Adam(model.parameters(), lr=0.04)
    loss_fn = nn.BCEWithLogitsLoss(pos_weight=(1 - y_train).sum() / y_train.sum())
    loader = DataLoader(training, batch_size=32, shuffle=True)
    for epoch in range(15):
        for x, y in loader:
            logits = model((feature(x, relative) - mean) / std).squeeze(1)
            loss = loss_fn(logits, y)
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
    return model.eval(), mean, std


models = {relative: fit(relative) for relative in (False, True)}
print("Trained with three synthetic scenarios. Each model has two parameters.")

# %% [markdown]
# ## 6 · Count mistakes on unseen scenarios
# A false positive (FP) is a quiet or unwanted window predicted as a gesture. A false negative (FN) is a missed gesture window. F1 balances precision and recall. Compare to a classifier that always says “rest”. Its accuracy can look good while it misses every gesture.
# %%
def scores(predicted, truth):
    y = truth.bool()
    tp, fp = int((predicted & y).sum()), int((predicted & ~y).sum())
    fn, tn = int((~predicted & y).sum()), int((~predicted & ~y).sum())
    f1 = 2 * tp / max(1, 2 * tp + fp + fn)
    return tp, fp, fn, tn, (tp + tn) / len(y), f1


@torch.inference_mode()
def evaluate():
    results = {}
    print("scenario    model         TP  FP  FN  TN   accuracy     F1")
    for name in test_names:
        x, y = sets[name]
        predictions = {"always rest": torch.zeros_like(y, dtype=torch.bool)}
        for relative, (model, mean, std) in models.items():
            logits = model((feature(x, relative) - mean) / std)
            predictions["relative" if relative else "peak"] = logits.squeeze(1) >= 0
        for key, prediction in predictions.items():
            metric = scores(prediction, y)
            results[name, key] = metric
            tp, fp, fn, tn, accuracy, f1 = metric
            print(f"{name:11} {key:12} {tp:3} {fp:3} {fn:3} {tn:3}   {accuracy:7.1%}  {f1:5.3f}")
    return results


results = evaluate()

# %% [markdown]
# **Try this.** Which model mistakes shared hum for a gesture? Which one still fires on unwanted movement? Change `window` to `40` and rerun from section 3 to trade time resolution for longer observations. Treat this as exploration. Repeatedly choosing parameters using the same test results invalidates a final performance claim.
#
# A switch needs an onset rule, release and lockout. Several positive windows can belong to one click. Compare the [click and music reports](https://linked.davidtphung.com/datasets/#artifacts) with these window counts. Human performance and fatigue require a separate consented study.

# %% [markdown]
# ## 7 · Optional exercise with OpenBCI’s own sample
# Set `get_public_sample` to `True` to fetch [the official blinks, jaw clench and alpha file](https://github.com/OpenBCI/OpenBCI_GUI/tree/e23869e7b5cc621e733d8fa0d81f05d477264306/OpenBCI_GUI/data/EEG_Sample_Data). It is a **Cyton** example with eight channels at 250 Hz. There are no per-window gesture labels. We use only the original channels and timing. At this rate, 100 ms contains **25** samples.
#
# On your own computer, `python openbci_io.py --file "path/to/file.txt"` checks local Ganglion GUI recordings. To build a tensor locally, use `from openbci_io import local` and `torch.from_numpy(local(path).uv).float().T`. Keep private signals out of cloud notebooks.
# %%
get_public_sample = False
if get_public_sample:
    source = ("https://raw.githubusercontent.com/OpenBCI/OpenBCI_GUI/"
              "e23869e7b5cc621e733d8fa0d81f05d477264306/OpenBCI_GUI/data/EEG_Sample_Data/"
              "OpenBCI_GUI-v6-blinks-jawClench-alpha.txt")
    with urlopen(source, timeout=45) as response:
        raw = response.read(3_555_563)
    if sha256(raw).hexdigest() != "cc5f303bba1270a9a236b42497dfec531c8a1e91d8540eab1e097848940395d3":
        raise ValueError("Public sample failed verification")
    print(raw.splitlines()[1:4])
    cyton = np.loadtxt(BytesIO(raw), delimiter=",", skiprows=5, usecols=range(1, 9))
    cyton_tensor = torch.from_numpy(cyton).float().T
    print("Cyton [channel, sample]", tuple(cyton_tensor.shape))
    print("First 100 ms", tuple(cyton_tensor[:, :25].shape))
