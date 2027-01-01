# Ganglion Live · record and train on your Mac

[Interactive placement guide](https://linked.davidtphung.com/live/#setup) · [Play the instrument](https://linked.davidtphung.com/live/) · [Mac connection kit](https://linked.davidtphung.com/kit/) · [Board setup](https://github.com/davidtphung/BCI-HUD-UI/blob/claw/bridge/QUICKSTART.md) · [OpenBCI EMG instructions](https://github.com/OpenBCI/Documentation/blob/e168ecdce018c1d2ce7a4fa0c545c8def4776eec/website/docs/GettingStarted/Biosensing-Setups/02-EMG-Setup.md#obtain-emg-data-with-openbci-ganglion-board)

This prototype turns **surface muscle signals** into music. Each of the four Ganglion inputs can open its own note. Notes can overlap. You can use the instrument without training a model. This is an experimental interface with no medical or diagnostic function.

## 1 · Set up four inputs

Use battery power only. Remove all electrodes before charging. Follow OpenBCI's instructions for your board revision and accessories. The documented differential EMG setup uses all four switches up, a +/− pair for each separate muscle site and one shared bottom D_G. Four sites require **nine leads and nine electrodes**. Start with one comfortable gesture. Avoid strain and stop if uncomfortable. This layout is specific to EMG.

| Ganglion | GUI column | BrainFlow row | Default pitch | Practice key |
| --- | --- | --- | --- | --- |
| CH1 | EXG Channel 0 | 1 | C4 | A |
| CH2 | EXG Channel 1 | 2 | E4 | S |
| CH3 | EXG Channel 2 | 3 | G4 | D |
| CH4 | EXG Channel 3 | 4 | C5 | F |

The interactive guide shows one example, using your own left and right. Place each pair along the same muscle, clear of joints and tendons. CH1 and CH2 use your left and right forearm flexors. Gently close one hand for the cue. CH3 and CH4 use your left and right biceps. Gently bend one elbow. The illustration shows + toward the shoulder and − toward the hand. Use **Back view** for the shared D_G pad on the bony tip of the left elbow. The diagram adapts the [MakeHuman hm08 body mesh (CC0)](https://github.com/makehumancommunity/makehuman/blob/3c701a8e52f09e69922e8b598d23be2d7dfc49e3/makehuman/data/3dobjs/base.obj).

In OpenBCI GUI, verify that a gentle gesture and release change the intended channel. Check each separately. Close the GUI and keep only your board on nearby. Use the extracted **Telepathy-Ganglion-Mac** folder in Downloads with Python 3.11 or 3.12. Run each command in Terminal. The first install needs internet.

```sh
cd "$HOME/Downloads/Telepathy-Ganglion-Mac"
bash Start.command check
bash Start.command usb --music
```

The check uses generated samples. For a BLED112 choose the new `/dev/cu.*` port and confirm the board. For compatible built-in Bluetooth use `bash Start.command native --music` instead of the last command. Or run `bash Start.command`, press **6** and choose your receiver. Leave Terminal open.

## 2 · Check the signal and play

In the new **local** tab at `http://127.0.0.1:4173/live/?source=ganglion#setup` choose **Test channels** and then **Connect Ganglion**. The kit accepts only its own browser origin. Use a trusted Mac. The public practice page cannot reach this packaged bridge. The live monitor requires a verified USB (board 1) or native (board 46) stream with CH1–4 at 200 Hz. It rejects a synthetic BrainFlow board.

1. Choose 50 or 60 Hz to match local power. Select **Test all channels**. Each site takes six seconds. Rest both arms, hold the prompted gesture gently and relax again for two seconds each. A full sequence takes 24 seconds. Inspect the traces and rest, hold and release levels in µV. Retry a missed gesture individually. If you change placement, repeat all four. A response cannot confirm placement, impedance or safety.
2. After four responses, choose **Play music**. Lower the Mac volume, enable sound and relax before playing. The check carries your calibration into the instrument. Its separate **Calibrate · 15s** action replaces these settings if needed. To collect cues instead, choose **Record for PyTorch** and follow section 3. The check itself records no take.
3. Play individual gestures or combine them for chords. Change pitches and gates under **Voice settings**. The default detector uses a line notch, bandpass, 100 ms rolling RMS and separate attack and release thresholds. Weak, flat or overlapping inputs stay silent. Check contact and placement, then recalibrate. Avoid pushing harder to force a note.
4. Press **Esc** to stop and mute. Switching tabs, a dropped packet, a changed board or stale data stops the performance. Save the captured prefix for inspection. Reconnect and recalibrate before another hardware take.

For a rehearsal without a board, choose **Practice** on the website and hold A, S, D and F or the pads. Use **Play a generated example automatically** with a guided mode for a hands-free test. All such files have source `Practice`.

### Optional live MIDI to a Mac instrument

Use a Web MIDI browser such as Chrome. In macOS **Audio MIDI Setup → Window → Show MIDI Studio**, open **IAC Driver**, enable **Device is online**, and add a bus if needed. Select that bus as the input of a software instrument in Logic Pro or GarageBand. In **Voice settings → Show MIDI outputs**, grant access and explicitly select the same bus. Note on/off messages use MIDI channels 1–4. No raw signals are sent. Disable MIDI echo back to that bus to avoid a loop. Turn off the browser synth if you only want the software instrument. Esc releases notes and disconnects MIDI. If the destination disconnects, reset any held notes in the receiving app. MIDI file export also works in browsers without Web MIDI.

## 3 · Record

- **Free play** keeps up to five minutes of raw signals with the note decisions. It has no gesture labels.
- **Single notes** has three rounds of four single gestures, lasting 48 seconds.
- **With chords** has three rounds of four singles and two pairs, lasting 72 seconds. Each of the six pairs appears once across the take.
- Confirm recording consent on hardware, then **Record** or **Start cues**. Keep the tab visible. Each training trial pairs two seconds of rest with two seconds of a prompted gesture. The prompts are proxy labels. Only you can confirm what you did. Uncheck missed prompts under **Review training cues** and save again.
- **Save signals · JSON** is the private training file. It keeps unfiltered values even on muted leads. **Save MIDI** creates four MIDI channels. **Preview WAV** renders the detected notes with the synth and enables a separate WAV save. The WAV uses the note timeline at fixed gain. It contains no microphone sound. The volume slider changes monitoring only.
- Verify the file exists before clearing. Closing the tab clears its in-memory take. Press Control+C in Terminal when finished to release the board.

## 4 · Train locally

Use a second Terminal window in the extracted kit folder. Copy the exact command under the take or type `bash Train.command ` with a trailing space and drag the saved JSON onto Terminal. The examples below use short placeholder filenames. PyTorch installs once in `.venv-train`, separate from BrainFlow. The Intel Mac build uses the last available official x86_64 wheel (2.2.2) with NumPy 1.26. Use only the provided numeric files and trusted code. The trainer never loads a pickled checkpoint.

```sh
bash Train.command "$HOME/Downloads/take.json"
bash Train.command --prepare-only "$HOME/Downloads/free.json"
bash Train.command --practice "$HOME/Downloads/example.json"
```

For a stronger test, repeat the same cued exercise on another occasion. Keep electrode placement, channel order and line frequency consistent. Provide files in order. The final take is held out in full.

```sh
bash Train.command first.json second.json
```

The script creates a **new private Ganglion-training-… folder**. Training uses CPU only. The app and trainer make no uploads. Keep the files out of public repositories, analytics, shared folders and cloud notebooks.

| Output | Contents |
| --- | --- |
| `recording-01.npz` | All CH1–4 rows in µV as `ch_uv[4,T]`, both timing clocks, browser receipt time, packets, cue masks, note masks and exclusions. The only kind of output from `--prepare-only`. |
| `windows.npz` | `X_uv[N,4,100]`, `y[N,4]`, trial number, session number, start index, round and `held_out`. Only eligible guided windows. |
| `model.pt` | PyTorch tensor state for four logistic heads and training-set normalization. |
| `voice-model.json` | Small numeric version for **Voice settings → Load voice model**. |
| `metrics.json` | Exact cue matches, rest errors, per-channel hits, extras and misses, plus the always-rest comparison. |
| `Cue report.html` | Double-click for a private comparison of the recorded notes and offline model on the same held-out cues. This page works offline. |

## 5 · Read the tensors

From the kit folder run `.venv-train/bin/python`. Paste this example, changing the directory to the one the trainer printed.

```python
from pathlib import Path
import numpy as np
import torch
from torch.utils.data import DataLoader, TensorDataset

folder = Path("Ganglion-training-CHANGE-ME")
with np.load(folder / "windows.npz", allow_pickle=False) as data:
    x = torch.from_numpy(data["X_uv"]).float()
    y = torch.from_numpy(data["y"])
    test = torch.from_numpy(data["held_out"])

print(x.shape, y.shape)
train = DataLoader(TensorDataset(x[~test], y[~test]), batch_size=8, shuffle=True)
signals, labels = next(iter(train))
print(signals.shape)  # [8, 4, 100] = examples, leads, half-second samples
print(labels[0])      # e.g. [1, 0, 1, 0] for a CH1 + CH3 prompt
```

The loader uses three overlapping half-second windows from 0.75 to 1.75 seconds after each cue begins. It groups all windows from a trial together. A single file trains on rounds 1 and 2, then evaluates round 3. Multiple files train on all except the last. The held-out windows do not set model scales. A missing or late cue display, exclusions, interrupted takes and unreliable sample sequences are checked before fitting.

Each head learns a positive slope and bias for one log RMS feature. A short line-rejection filter and first difference suppress mains and static offset. PyTorch minimizes weighted binary cross-entropy using the four independent cue bits. The browser recomputes each score every 50 ms from the last 500 ms. It uses a separate release threshold. The ordinary RMS instrument is faster.

Compare `exact_fraction` with `always_rest_fraction`. Each test cue gets one vote from the mean of its three model probabilities. This measures agreement with prompts on a very small sample. It cannot establish intent, clinical performance or reliable use across days. Check whether extra notes occur at rest and repeat the test on a separate take.

Open **Cue report.html**. Look for missed notes and extra notes during rest. Each channel in the recorded column uses a majority vote over the three gate readings at the window ends. These can reflect muting and the original detector’s timing. The PyTorch column uses offline model scores before the live gate and mute settings. Both columns use identical prompts. The training process never treats the played notes as labels.

## 6 · Try the model

Use the same source, physical lead layout and line setting. Connect and calibrate first. Open **Voice settings → Load voice model** and select `voice-model.json`. Rehearse at low volume. Confirm quiet rest, single notes and pairs. Choose **Use RMS gates** to go back. Reconnecting or changing line frequency unloads the model. A practice model cannot be used for a physical board. No automatic installation of model weights occurs.

## Recording contract

`telepathy-ganglion-live/1` JSON includes a source, optional physical board ID, sample rate, lead order, line frequency, note mapper, profile settings and a status. Sample `t_ms` starts at zero and advances by 5 ms. `received_ms` is relative to first browser receipt, so batched samples may share a time. `brainflow_ms` is relative to bridge start and `packet` can repeat for a pair of samples. Those two fields exist only for hardware. `ch` is the original four microvolt values. `voices` is a four-bit note mask with CH1 at the least significant bit.

Cue `start` is inclusive and `end` exclusive in sample indices. `presented_ms` approximates browser presentation relative to the first received frame. Display hardware latency is unknown. `target_mask` is independent of note detection. The NPZ uses −1 for unlabeled target masks, −1 for missing packet numbers and NaN for missing BrainFlow stamps. Practice and hardware cannot be mixed. Metadata checks validate the file structure. They cannot establish authenticity.
