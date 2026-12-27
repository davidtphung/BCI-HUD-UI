# Ganglion Channel Lab

[Watch the 59-second film](https://linked.davidtphung.com/videos/#channels) · [Try Channel Lab](https://linked.davidtphung.com/channels/) · [Run the PyTorch lesson in Colab](https://colab.research.google.com/github/davidtphung/BCI-HUD-UI/blob/claw/analysis/datasets/Ganglion.ipynb) · [Read the tutorial](https://github.com/davidtphung/BCI-HUD-UI/blob/a25fb0132a3f1c4e7b52d39a53057b22a378e855/analysis/datasets/LEARN.md)

Rehearse a single muscle switch with four simulated surface EMG inputs at 200 Hz. Compare rest, hold and release on every channel, inspect a GUI recording locally and see how shared hum and unwanted movement affect a small PyTorch model.

## Play four notes

Set the volume low. In Channel Lab, turn on **Sound** below the traces and choose **Play all 4 channels**. CH1 through CH4 play C4, E4, G4 and C5. Each note follows a different simulated muscle signal. Only simulated inputs play sound in Channel Lab.

- **[Ganglion-Sound.ipynb](Ganglion-Sound.ipynb)** opens the 24-second test, measures 100 ms windows, creates four tones and lets you mute an input or save a WAV. [Run in Colab](https://colab.research.google.com/github/davidtphung/BCI-HUD-UI/blob/claw/analysis/datasets/Ganglion-Sound.ipynb).
- **[Four-Notes.wav](Four-Notes.wav)** is the notebook output. Listen for a note just after each hold cue. The first two seconds are quiet.

## Choose a starting point

These files accompany [source revision a25fb01](https://github.com/davidtphung/BCI-HUD-UI/tree/a25fb0132a3f1c4e7b52d39a53057b22a378e855). Start with the guide or choose the simulations ZIP for the complete lesson.

- **[Ganglion-Channel-Guide.pdf](Ganglion-Channel-Guide.pdf)** explains the four lead pairs, shows the expected waveform and walks through a first training batch.
- **[Ganglion-First-Check.pdf](Ganglion-First-Check.pdf)** is a blank, fillable worksheet for one six-second channel check. Save your copy locally and leave out names.
- **[Telepathy-Simulations.zip](Telepathy-Simulations.zip)** contains both offline viewers, a captioned film, two 24-second routing tests, five 71.2-second labeled simulations, GUI playback files, JSON, CSV, a Python validator and both PyTorch lessons. Extract the folder and open **Open Channel Lab.html**.
- **[simulated-routing-60hz-openbci.txt](simulated-routing-60hz-openbci.txt)** and **[simulated-routing-50hz-openbci.txt](simulated-routing-50hz-openbci.txt)** open directly in OpenBCI GUI Playback. Markers 1–4 indicate the hold cues at 2, 8, 14 and 20 seconds.
- **[Ganglion.ipynb](Ganglion.ipynb)** and **[signals.npz](signals.npz)** work together. Place them in the same folder for local use. The notebook can also fetch the checksum-verified simulations from GitHub. It treats OpenBCI’s optional eight-channel Cyton sample as a separate, unlabeled exercise.
- **[Telepathy-Ganglion-Mac.zip](Telepathy-Ganglion-Mac.zip)** contains the local Studio and launcher. Follow the [Mac setup guide](https://linked.davidtphung.com/kit/). Use Python 3.11 or 3.12. Run the software check before connecting a board.
- **[SHA256SUMS](SHA256SUMS)** lists the digests for these ten assets. In the same folder as all ten, run `shasum -a 256 -c SHA256SUMS`.

All bundled samples are synthetic. There are no participant recordings or clinical results. Keep personal recordings local. Use battery power and disconnect electrodes before charging. Follow [OpenBCI’s EMG guide](https://github.com/OpenBCI/Documentation/blob/e168ecdce018c1d2ce7a4fa0c545c8def4776eec/website/docs/GettingStarted/Biosensing-Setups/02-EMG-Setup.md#obtain-emg-data-with-openbci-ganglion-board).

**NLT143 RESEARCH** · [@davidtphung](https://x.com/davidtphung)
