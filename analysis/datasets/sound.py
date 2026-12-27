# %% [markdown]
# # Four channels, four notes
# **NLT143 RESEARCH · David T Phung** · [Channel lab](https://linked.davidtphung.com/channels/) · [Source and files](https://github.com/davidtphung/BCI-HUD-UI/tree/data/ganglion)
#
# Listen for **C4, E4, G4, C5**. Each note follows one simulated muscle input. In this 24-second exercise, you’ll turn four 200 Hz signals into sound using only PyTorch and NumPy. The note assignment is a design choice. The simulated input controls volume. Keep listening volume low and press Play when ready.
#
# Choose **Run all** in Colab. For offline use, open this notebook in the extracted simulation pack, or put the two simulated routing TXT files beside the notebook. The lesson reads only the verified public examples. Keep personal recordings off Colab. No board, microphone, participant data or medical interpretation is involved.

# %% [markdown]
# ## 1 · Find the four inputs
# Start with the same routing file used in [OpenBCI GUI Playback](https://github.com/OpenBCI/OpenBCI_GUI). Change `mains_hz` to 50 to try the other simulation. Both files contain 200 samples per second. The number 50 or 60 describes the modeled mains interference.
# %%
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from urllib.request import urlopen
import wave

import numpy as np
import torch
from torch.nn.functional import interpolate

REV = "e4761aecc979544875b6fa49fc94e1e4c016bfb6"
ROOT = f"https://raw.githubusercontent.com/davidtphung/BCI-HUD-UI/{REV}/"
DIGEST = {
    50: "ae5b1bce86fc05c584d73fb38181e342858ac26465ca4cf49744cb6ee88e58e8",
    60: "4c3418e233ea4cd05b0b0b597c57b3a206a9381dee57bb3535e19032acd98691",
}


def routing_file(folder, hz):
    if hz not in DIGEST:
        raise ValueError("Choose 50 or 60 Hz.")
    name = f"simulated-routing-{hz}hz-openbci.txt"
    path = folder / name
    if not path.is_file() and folder.name == "learn":
        path = folder.parent / "routing" / name
    if path.is_file():
        if path.stat().st_size > 800_000:
            raise ValueError("Expected the original routing simulation.")
        data = path.read_bytes()
    else:
        with urlopen(ROOT + name, timeout=45) as response:
            data = response.read(800_000)
    if sha256(data).hexdigest() != DIGEST[hz]:
        raise ValueError("This lesson requires the unmodified synthetic routing file.")
    # Column 0 is a counter. Columns 1–4 are EXG Channel 0–3. Column 31 holds cues.
    values = np.loadtxt(BytesIO(data), delimiter=",", skiprows=6, usecols=(1, 2, 3, 4, 31))
    signals = torch.from_numpy(values[:, :4].T.copy()).float()
    cues = torch.from_numpy(values[:, 4].copy()).long()
    return signals, cues


mains_hz = 60
folder = Path(__file__).resolve().parent if "__file__" in globals() else Path.cwd()
signals, cues = routing_file(folder, mains_hz)
sample_rate = 200
print("Simulated µV [channel, sample]", tuple(signals.shape))
for i in cues.nonzero().flatten().tolist():
    print(f"Hold cue {int(cues[i])} at {i / sample_rate:.1f} seconds")

# %% [markdown]
# ## 2 · Measure a gesture
# Group every 20 readings into 100 ms. Square, average and take the square root to get the **root mean square** (RMS) in microvolts. Negative and positive voltages both contribute. This small lesson uses unfiltered blocks. The Studio recorder has a separate filtered detector.
#
# Compare the active seconds below with the cue markers above. The cues say when a hold was requested. Only the signal determines whether sound plays.
# %%
blocks = signals.unfold(1, 20, 20)
rms = blocks.square().mean(dim=2).sqrt()
print("Blocks", tuple(blocks.shape), "→ RMS", tuple(rms.shape))

# 12 µV and the 40 µV range are chosen for this simulation only.
levels = ((rms - 12.0) / 40.0).clamp(0, 1)
for ch, row in enumerate(levels):
    active = row.nonzero().flatten()
    if active.numel():
        print(f"CH{ch+1} · first audible block {int(active[0]) / 10:.1f} s · {len(active)} active blocks")
    else:
        print(f"CH{ch+1} · silent")

# %% [markdown]
# ## 3 · Turn each channel into a note
# A 200 Hz sensor stream is too slow to store an ordinary audio waveform. Instead, interpolate each channel’s loudness onto an audio timeline and generate the note at 48,000 samples per second. MIDI note 60 is middle C and adding 12 raises it by an octave. Try `notes = [72, 67, 64, 60]`. Which note moves to the first hold?
# %%
audio_rate = 48_000


def make_music(gains, notes, speed=1):
    if len(notes) != 4 or any(not 36 <= n <= 84 for n in notes) or speed not in (1, 2):
        raise ValueError("Use four MIDI notes from 36 to 84 and speed 1 or 2.")
    duration = gains.shape[1] / (10 * speed)
    frames = round(duration * audio_rate)
    # Use double precision for oscillator phase even near the end of 24 seconds.
    time = torch.arange(frames, dtype=torch.float64) / audio_rate
    amplitude = interpolate(gains[None], size=frames, mode="linear", align_corners=False)[0]
    mix = torch.zeros_like(time)
    for channel, note in enumerate(notes):
        frequency = 440 * 2 ** ((note - 69) / 12)
        phase = 2 * torch.pi * frequency * time
        tone = torch.sin(phase) + 0.18 * torch.sin(2 * phase) + 0.06 * torch.sin(3 * phase)
        mix += amplitude[channel] * tone
    return (0.16 * mix).clamp(-0.8, 0.8).float()


notes = [60, 64, 67, 72]
music = make_music(levels, notes)
print(f"{len(music)/audio_rate:.1f} seconds of mono audio. The first two seconds are quiet.")

# %% [markdown]
# ## 4 · Play and keep your arrangement
# Press Play below. To write a WAV file, change `save_wav` to `True` and run this cell again. The file stays in the current notebook runtime. In Colab, use the Files panel to save a copy before the session ends. The code preserves any existing WAV with that name. From Terminal you can run `python3 sound.py --save` instead.
# %%
def wav_bytes(samples):
    buffer = BytesIO()
    with wave.open(buffer, "wb") as wav:
        wav.setparams((1, 2, audio_rate, 0, "NONE", "not compressed"))
        pcm = np.rint(samples.numpy().clip(-1, 1) * 32767).astype("<i2")
        wav.writeframes(pcm.tobytes())
    return buffer.getvalue()


recording = wav_bytes(music)
if "__file__" not in globals():
    from IPython.display import Audio, display
    display(Audio(data=recording, autoplay=False))

save_wav = False
if "__file__" in globals() and __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Play simulated EXG levels as four notes.")
    parser.add_argument("--save", action="store_true", help="Write Four-Notes.wav in this folder")
    save_wav = parser.parse_args().save
if save_wav:
    with open("Four-Notes.wav", "xb") as destination:
        destination.write(recording)
    print("Saved Four-Notes.wav")

# %% [markdown]
# ## One change to try
# Mute CH2 without changing the markers. In a new cell, run the following.
#
# ```python
# muted = levels.clone()
# muted[1] = 0
# display(Audio(data=wav_bytes(make_music(muted, notes)), autoplay=False))
# ```
#
# The second cue still occurs at 8 seconds, but E4 disappears with the default arrangement. Return to [the classification notebook](https://colab.research.google.com/github/davidtphung/BCI-HUD-UI/blob/claw/analysis/datasets/Ganglion.ipynb) to learn why cues, measured activity and classifier output need separate labels. For practice with a single switch, [try the music maker](https://linked.davidtphung.com/#music).
