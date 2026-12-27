# Ganglion Channel Lab

[Try Channel Lab](https://linked.davidtphung.com/channels/) · [Run the PyTorch lesson in Colab](https://colab.research.google.com/github/davidtphung/BCI-HUD-UI/blob/claw/analysis/datasets/Ganglion.ipynb) · [Read the tutorial](https://github.com/davidtphung/BCI-HUD-UI/blob/78fd694d3fe19946a092f352ad5e8098ba3f3acd/analysis/datasets/LEARN.md)

Rehearse a single muscle switch with four simulated surface EMG inputs at 200 Hz. Compare rest, hold and release on every channel, inspect a GUI recording locally and see how shared hum and unwanted movement affect a small PyTorch model.

## Choose a starting point

These files accompany [source revision 78fd694](https://github.com/davidtphung/BCI-HUD-UI/tree/78fd694d3fe19946a092f352ad5e8098ba3f3acd). Start with the guide or choose the simulations ZIP for the complete lesson.

- **[Ganglion-Channel-Guide.pdf](Ganglion-Channel-Guide.pdf)** explains the four lead pairs, shows the expected waveform and walks through a first training batch.
- **[Telepathy-Simulations.zip](Telepathy-Simulations.zip)** contains both offline viewers, two 24-second routing tests, five 71.2-second labeled simulations, GUI playback files, JSON, CSV, a Python validator and the PyTorch lesson. Extract the folder and open **Open Channel Lab.html**.
- **[simulated-routing-60hz-openbci.txt](simulated-routing-60hz-openbci.txt)** and **[simulated-routing-50hz-openbci.txt](simulated-routing-50hz-openbci.txt)** open directly in OpenBCI GUI Playback. Markers 1–4 indicate the hold cues at 2, 8, 14 and 20 seconds.
- **[Ganglion.ipynb](Ganglion.ipynb)** and **[signals.npz](signals.npz)** work together. Place them in the same folder for local use. The notebook can also fetch the checksum-verified simulations from GitHub. It treats OpenBCI’s optional eight-channel Cyton sample as a separate, unlabeled exercise.
- **[Telepathy-Ganglion-Mac.zip](Telepathy-Ganglion-Mac.zip)** contains the local Studio and launcher. Follow the [Mac setup guide](https://linked.davidtphung.com/kit/). Use Python 3.11 or 3.12. Run the software check before connecting a board.
- **[SHA256SUMS](SHA256SUMS)** lists the digests for these seven assets. In the same folder as all seven, run `shasum -a 256 -c SHA256SUMS`.

All bundled samples are synthetic. There are no participant recordings or clinical results. Keep personal recordings local. Use battery power and disconnect electrodes before charging. Follow [OpenBCI’s EMG guide](https://github.com/OpenBCI/Documentation/blob/e168ecdce018c1d2ce7a4fa0c545c8def4776eec/website/docs/GettingStarted/Biosensing-Setups/02-EMG-Setup.md#obtain-emg-data-with-openbci-ganglion-board).

**NLT143 RESEARCH** · [@davidtphung](https://x.com/davidtphung)
