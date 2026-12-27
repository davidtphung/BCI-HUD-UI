# Ganglion Live · Practice dataset

[Play Ganglion Live](https://linked.davidtphung.com/live/) · [Get the Mac kit](https://linked.davidtphung.com/kit/) · [Watch the exercise](https://linked.davidtphung.com/videos/#live) · [Training code and guide](https://github.com/davidtphung/BCI-HUD-UI/tree/28ed30dac180f365030c681adf49a79aad6f7c5d/analysis/live)

**[Download Ganglion-Live-Practice.zip](https://raw.githubusercontent.com/davidtphung/BCI-HUD-UI/data/ganglion-live/Ganglion-Live-Practice.zip)** and open **Start here.txt**. This example is generated entirely in Ganglion Live’s Practice mode using **With chords → Play a generated example automatically**. All four inputs are simulated. No participant or board recordings are included.

[Open the two-page playing and training guide](Ganglion-Live-Guide.pdf). For real EMG, write down which gesture belongs to each channel and check off each input as you verify it in OpenBCI GUI. The blank PDF has four text fields and four boxes. Save any completed copy privately.

The same take powers **Chords.wav**, **Chords.mid**, **Chords.json** and the offline **Cue report.html**. It contains 72 seconds of simulated four-channel signals at 200 Hz. The 36 cues include 18 rest prompts, 12 individual notes and 6 pairs. The prompts are independent of detected notes.

1. In Practice, press A, S, D and F or tap the pads. Open **Voice settings → Load voice model** to test the supplied Practice model. Rest for a second before playing.
2. Extract both ZIP files in Downloads on your Mac. Install Python 3.11 or 3.12 if needed.
3. In Terminal run the commands below. The first run installs NumPy and PyTorch.

```sh
cd "$HOME/Downloads/Telepathy-Ganglion-Mac"
bash Train.command --practice "$HOME/Downloads/Ganglion-Live-Practice/Chords.json"
```

Each 500 ms training example contains 100 samples from each of the four leads. **windows.npz** includes 108 windows, split by round into 72 training windows and 36 evaluation windows. The report scores each held-out cue once. Use **recording-01.npz** for the full 14,400 samples per channel. The ZIP contains a working PyTorch DataLoader example and individual file checksums.

## Work through the example

Open [Ganglion-Live.ipynb](Ganglion-Live.ipynb) locally in the same directory as the extracted files, or use [learn.py](learn.py) with the kit's Python environment. Both files are included in the ZIP. You can run every step without installing Jupyter.

```sh
.venv-train/bin/python "$HOME/Downloads/Ganglion-Live-Practice/learn.py"
```

The seven sections check the source, keep trials together, build batches, remove line noise, fit four independent PyTorch gates and compare three thresholds. The final results match the production trainer on the supplied generated example. For your own complete take, run the kit trainer first. In a local copy of the lesson, point `my_run` to its output folder. Keep notebook outputs private.

To verify the archive, save the adjacent **SHA256SUMS** and ZIP in one folder, then run `shasum -a 256 -c SHA256SUMS` there. Keep real signals separate from generated files and off public repositories.
