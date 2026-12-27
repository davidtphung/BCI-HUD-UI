# Signal datasets

**NLT143 RESEARCH · Telepathy Studio**

Five simulated surface-muscle switch sessions for the four-channel OpenBCI Ganglion workflow. Everything in this pack is generated. There are no recordings from a board or a person. Use these fixtures for software tests and interaction design. They cannot estimate clinical performance, comfort, effort or fatigue.

## Run the lab

For a short introduction, open [Channel lab](https://linked.davidtphung.com/channels/) or double-click **Open Channel Lab.html**. Click **Play all 4 channels** for the isolated sequence. Click **Save four-channel test** to play the same sequence in OpenBCI GUI. The [PyTorch tutorial](https://github.com/davidtphung/BCI-HUD-UI/blob/claw/analysis/datasets/LEARN.md) and a verified NPZ file are included in the extracted `learn` folder. For a hosted Python session, [open the notebook in Colab](https://colab.research.google.com/github/davidtphung/BCI-HUD-UI/blob/claw/analysis/datasets/Ganglion.ipynb).

1. [Open the signal lab](https://linked.davidtphung.com/datasets/) or double-click **Open Signal Lab.html** in the extracted bundle. The standalone page contains the entire viewer, fonts and generator. Its navigation links open web pages.
2. Start with **Quiet gestures**. Select **Play** or **Next burst**. The mint trace is the selected muscle channel. The violet trace shows filtered root mean square (RMS) amplitude. A gold dot marks a switch pulse. The white line tracks time. The dashed line is the threshold.
3. Jump to **Before · music** and then **After · music**. Sound starts only after you press Play. The report also lets you play each take by step and save a WAV.
4. Try **Unwanted clicks**. Lower the test threshold and count the new clicks in rest cues. The test column leaves the original two takes untouched.
5. Select **Run checks** to pass the session through the actual TypeScript readers. Open **Data & formats** for previews and explicit exports. The viewer generates its own copies in memory. Editing a file in the ZIP cannot alter its signal.
6. Choose **Run in Spring Lab** to replay a preset with a scripted cursor. **Stop playback** returns to pointer control. Only the preset name travels in the link.

For a 59-second tour, [watch Four channels, four notes](https://linked.davidtphung.com/videos/#channels). The offline pack includes the film and its English captions in the `watch` folder.

## Hear the simulated channels

In the extracted pack, open `learn/Ganglion-Sound.ipynb` or [run the music exercise in Colab](https://colab.research.google.com/github/davidtphung/BCI-HUD-UI/blob/claw/analysis/datasets/Ganglion-Sound.ipynb). Set the volume low and play the 24-second example. Each simulated channel controls one pitch. Try muting CH2 while leaving its marker at eight seconds. See `learn/LEARN.md` in the pack or [the online guide](https://github.com/davidtphung/BCI-HUD-UI/blob/claw/analysis/datasets/LEARN.md) for the commands.

## What to expect

Every scenario has 14,240 samples per channel over 71.2 seconds. Together they contain 71,200 four-channel frames. The after take repeats the exact before input, including noise. Only the switch threshold changes.

| Folder | Selected input | Correct cues / 8 | Extra clicks | Notes / 16 | What to inspect |
| --- | --- | --- | --- | --- | --- |
| `quiet` | CH1 · 60 Hz | 5 → 8 | 0 → 0 | 6 → 10 | Three soft selections cross the learned threshold. |
| `clean` | CH3 · 60 Hz | 8 → 8 | 0 → 0 | 10 → 10 | Strong gestures keep the score stable. |
| `artifacts` | CH2 · 50 Hz | 8 → 6 | 0 → 2 | 10 → 12 | Disturbances trigger selections during both rest cues and two silent music steps. |
| `mains` | CH4 · 50 Hz | 5 → 8 | 0 → 0 | 6 → 10 | A 72 µV, 50 Hz sine is visible in the raw data. Inspect the notch-filtered RMS. |
| `repeat` | CH1 · 60 Hz | 5 → 7 | 1 → 1 | 6 → 10 | The lockout rejects a close tap. A late tap adds a click, and one music slot has a repeat. |

The score is correct when a select cue receives exactly one pulse or a rest cue receives none. Each music take has ten planned notes. Only the first pulse in a step plays its note. A busier phrase can include unwanted notes. Do not count paired takes as independent observations or split them across training and evaluation sets.

## Files

| Path | How to use it |
| --- | --- |
| `summary.csv` | Spreadsheet-ready before/after measures. One row per preset. |
| `routing/` | Four six-second isolated inputs in one GUI playback, at either 50 or 60 Hz mains frequency. The CSV labels all twelve phases. A numbered marker identifies each hold cue. |
| `learn/` | Run `lesson.py` or open `Ganglion.ipynb` beside the pinned `signals.npz`. The optional `openbci_io.py` reads GUI text files. Start with `LEARN.md`. |
| `<preset>/openbci.txt` | Select the file in OpenBCI GUI Playback. Four EXG channels at 200 Hz with synthetic board metadata and a fixed UTC clock. The channels are in µV. Read experiment events from `events.csv`. |
| `manifest.json` | Generator inputs, channel mapping, expected metrics, stream-check outcomes and SHA-256 digests for the other files. |
| `schema.json` | JSON Schema Draft 2020-12 for a recording, playback file or one bridge message. It checks structure. Use the readers to verify clock continuity and signal-derived values. |
| `faults.json` | Five intentionally invalid synthetic messages with expected rejection reasons. Each case uses a fresh receiver. Keep them separate from scored sessions. |
| `<preset>/recording.json` | Choose **Open session JSON** in the [recorder](https://linked.davidtphung.com/recorder/) or [case study](https://linked.davidtphung.com/case-study/#session). The recorder recomputes the detector locally before it displays the report. |
| `<preset>/playback.json` | Open [Spring Lab](https://linked.davidtphung.com/), then **Signal settings → Playback**. Choose this file to loop the four channels, scripted cursor and switch events. |
| `<preset>/samples.csv` | One row per 5 ms frame. Read with a spreadsheet, Python or R. |
| `<preset>/events.csv` | Timing labels for the cue schedule, intended gestures, artifacts, detected pulses and resulting notes. |
| `<preset>/bridge.jsonl` | One JSON array per line. Each message holds four samples spanning 20 ms. Each sample identifies the source as `Synthetic` and board ID as `-1`. |

Browser exports add `simulated-<preset>-` to filenames. No board identifiers are generated in the raw recording. The source is `Example`. All fatigue fields are null, all display timing arrays are empty and no person-specific inference is made.

## Clocks and fields

Every block includes a 2,000 ms unscored lead-in. The same filter sees the lead-in to avoid counting an already-held gesture as a selection. The filter and detector reset on each new block.

| Block | Task | Start ms | First scored ms | End ms, exclusive | Frames |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | Before · 8 cues | 0 | 2,000 | 14,800 | 2,960 |
| 2 | Before · 16 music steps | 14,800 | 16,800 | 29,600 | 2,960 |
| 3 | Calibration · rest, then hold | 29,600 | 31,600 | 41,600 | 2,400 |
| 4 | After · 8 cues | 41,600 | 43,600 | 56,400 | 2,960 |
| 5 | After · 16 music steps | 56,400 | 58,400 | 71,200 | 2,960 |

- `t_ms` is an integer on a continuous 5 ms clock, from 0 through 71,195. In simulation `received_ms` equals `t_ms`. No USB, Bluetooth, display or network delays are implied.
- `local_ms` is relative to the scored start of each block. Negative values mark the lead-in. The summary’s pulse times and each block’s `pulsesMs` are local.
- `ch` holds CH1 through CH4, in µV, rounded to 0.001 µV before processing. The corresponding CSV columns are `ch1_uv` through `ch4_uv`. `switch_ch` is one-based. `rms_uv` and `threshold_uv` are derived from that channel. Calibration leaves the threshold cell empty. `pulse` is 0 or 1 in CSV and a Boolean in JSON.
- `segment` and `index` are one-based. Event intervals use absolute `start_ms` inclusive and `end_ms` exclusive. A pulse or note occupies one timestamp interval. A note label marks its onset, independent of audio duration.
- `select`, `rest`, `slot` and `hold` describe the schedule. `gesture` marks an intended burst, and `artifact` an unintended one. `amplitude_uv` is the multiplier for the synthetic carrier, independent of the measured RMS. `pulse` and `note` are detector outputs. Overlapping rows are intentional.
- Pitch values 0, 2, 3 and 5 index C, E, G and high C in the Studio scale. Music slots and planned bursts name their pitch even if no note sounds. Empty CSV fields mean inapplicable.
- Playback `x` and `y` follow a scripted normalized path. `intent_energy` is RMS divided by the applicable threshold and clipped to 1, or 0 during calibration. `confidence` is a constant playback placeholder. `commit_pulse` and `trigger_state` follow the actual switch pulse.
- The JSONL transport uses a synthetic packet counter modulo 256 and sets `brainflow_ms` to the synthetic clock. It models the Studio wire format and skips hardware-specific packet compression.

## Generate and validate

With Node 22.12+ in the repository root, run the following. It writes `datasets-generated/Telepathy-Simulations.zip`, its checksum and an extracted copy. The build uses a fixed file list and reads no local session data.

```sh
npm ci
npm run datasets
python3 analysis/datasets/run.py
```

From the extracted **Telepathy-Simulations** folder, use Python 3.11+ to run the same independent validator or print the labeled timeline. Both commands use only the standard library.

```sh
python3 run.py
python3 run.py --replay quiet --speed 8
```

The runner checks digests, channel and clock alignment across six file formats, and the equality of repeated inputs. It independently implements the filters, RMS and switch logic, then checks the resulting calibration, pulses and scores against the recording. A nonzero exit means validation failed.

OpenBCI playback uses the GUI’s `BoardBrainFlowSynthetic` layout. Its 32 numeric fields include the sample index, four EXG rows (1–4), timestamp in seconds (30) and marker (31). Remaining rows are zero. A formatted timestamp follows. The 200 Hz playback rate comes from the header. This differs from live BrainFlow Synthetic at 250 Hz. Actual Ganglion BLE and native exports have 15 numeric fields, with timestamp in row 13 and marker in row 14. The local file preview never routes imported rows to the live bridge or a scored session.

## NumPy arrays

The optional converter uses NumPy. Run `python3 arrays.py` in the extracted folder, or `python3 analysis/datasets/arrays.py` in the repository after generating the data. It writes `signals.npz` alongside the manifest, verifies each saved array and uses no pickled objects. You can use the Mac kit’s Python environment, which includes NumPy.

```python
import numpy as np

with np.load("signals.npz", allow_pickle=False) as d:
    print(d["channels_uv"].shape)   # (5, 14240, 4)
    i = d["scenario"].tolist().index("quiet")
    channel = int(d["switch_ch"][i]) - 1
    trace = d["channels_uv"][i, :, channel]
    clicks_ms = d["t_ms"][d["pulse"][i]]
    print(trace.shape, clicks_ms)
```

| Shape | Arrays |
| --- | --- |
| Scalar | `format`, `simulated`, `hz` |
| 5 presets | `scenario`, `switch_ch` (1–4), `notch_hz` |
| 14,240 time points | `t_ms`, `segment` (1–5), `local_ms`, `cue` (lead, select, rest, slot or hold), `index` (1-based, 0 during lead-in) |
| 5 × 14,240 × 4 | `channels_uv`, ordered by preset, time and channel |
| 5 × 14,240 | `rms_uv`, `threshold_uv` (NaN during calibration), `gesture` and `artifact` interval masks, `pulse` onset mask, `note` (pitch at onset, otherwise −1) |

## Optional local WebSocket test

Start the repository with `npm run dev` on the default port 5173. Stop any existing bridge on port 8765. In another terminal at the repository root, use a virtual environment with `websockets==15.0.1`. If the Mac kit already installed the package, its Python works too.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install websockets==15.0.1
.venv/bin/python analysis/datasets/run.py --serve mains
```

Visit [the local Studio](http://127.0.0.1:5173/#openbci) and select **Connect bridge**. The server binds to 127.0.0.1 and accepts only localhost or 127.0.0.1 on ports 5173 and 4173. The simulated trace loops on an increasing clock. The hardware recorder intentionally rejects this source. Use the dataset page for scored playback. Stop the server with Control+C before connecting hardware.

## Method

Each preset supplies a seed, selected channel, mains frequency and amplitudes. A seeded 32-bit linear congruential generator supplies background noise. The synthesis combines 25 Hz and 37 Hz components with attack and release ramps, weak spillover to other channels, a slow baseline, a background oscillation and mains hum. This simplified waveform is designed to exercise decision boundaries. It is unsuitable for training a physiological or neural decoder.

The recorder applies its own notch and band filters and a 20-sample RMS window. The baseline threshold is 40 µV. The detector measures five seconds each of rest and hold and excludes the first 500 ms of each state from its mean. Calibration requires the active mean to exceed 1.5 times the resting mean plus 1 µV. The learned threshold is their midpoint. A new pulse requires release and at least 350 ms since the last pulse. Cues last 1,600 ms and music steps last 800 ms.

[Generator and player](https://github.com/davidtphung/BCI-HUD-UI/tree/claw/src/datasets) · [Recorder protocol](https://github.com/davidtphung/BCI-HUD-UI/blob/claw/src/recorder/protocol.ts) · [Detector](https://github.com/davidtphung/BCI-HUD-UI/blob/claw/src/engine/dsp.ts)
