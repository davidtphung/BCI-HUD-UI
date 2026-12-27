"""Check the teaching release after npm run datasets. Requires NumPy and PyTorch."""
import hashlib
import json
import runpy
import sys
import wave
from io import StringIO, BytesIO
from pathlib import Path
from zipfile import ZipFile

import numpy as np

root = Path(__file__).resolve().parents[1]
lessons = root / "analysis/datasets"
sys.path.insert(0, str(lessons))
from arrays import convert
from openbci_io import local, parse_gui
from run import ROOT

# Keep the packaged notebook, CLI and reference input tied to the repository.
manifest = json.loads((ROOT / "manifest.json").read_text())
with ZipFile(ROOT.with_suffix(".zip")) as pack:
    expected = set(manifest["sha256"]) | {"manifest.json"}
    assert sorted(pack.namelist()) == sorted(f"{ROOT.name}/{f}" for f in expected)
    for path, digest in manifest["sha256"].items():
        assert hashlib.sha256(pack.read(f"{ROOT.name}/{path}")).hexdigest() == digest
        assert hashlib.sha256((ROOT / path).read_bytes()).hexdigest() == digest
    for name in ("Ganglion.ipynb", "lesson.py", "Ganglion-Sound.ipynb", "sound.py",
                 "openbci_io.py", "signals.npz", "LEARN.md"):
        assert (ROOT / "learn" / name).read_bytes() == (lessons / name).read_bytes()
    for extension in ("mp4", "vtt"):
        source = root / f"public/walkthroughs/channels.{extension}"
        assert (ROOT / f"watch/Four channels, four notes.{extension}").read_bytes() == source.read_bytes()

for book, source in (("Ganglion.ipynb", "lesson.py"), ("Ganglion-Sound.ipynb", "sound.py")):
    notebook = json.loads((lessons / book).read_text())
    blocks = (lessons / source).read_text().split("# %%")[1:]
    assert len(blocks) == len(notebook["cells"])
    for cell, block in zip(notebook["cells"], blocks):
        marker, body = block.split("\n", 1)
        if marker.strip() == "[markdown]":
            body = "\n".join(line.removeprefix("#").removeprefix(" ") for line in body.splitlines())
            assert cell["cell_type"] == "markdown"
        else:
            assert cell["cell_type"] == "code" and not cell["outputs"]
        assert "".join(cell["source"]) == body.rstrip(), "Run python3 scripts/notebook.py"

# Generated labels and training windows must still match the signal files.
generated = convert()
with np.load(lessons / "signals.npz", allow_pickle=False) as pinned:
    assert set(generated) == set(pinned.files)
    for field, array in generated.items():
        np.testing.assert_equal(pinned[field], array)
for i, scenario in enumerate(generated["scenario"]):
    trace = local(ROOT / scenario / "openbci.txt")
    assert trace.hz == 200 and trace.board == "BoardBrainFlowSynthetic" and not trace.gaps.size
    np.testing.assert_equal(trace.uv, generated["channels_uv"][i])
for hz in (50, 60):
    trace = local(ROOT / f"routing/simulated-routing-{hz}hz-openbci.txt")
    assert trace.uv.shape == (4800, 4) and trace.gaps.size == 0
    np.testing.assert_equal(np.flatnonzero(trace.markers), [400, 1600, 2800, 4000])
    for channel in range(4):
        start = 1200 * channel + 400
        assert trace.markers[start] == channel + 1
        assert np.argmax(np.std(trace.uv[start:start+400], axis=0)) == channel

# Synthetic rows in the two GUI BLE layouts. No connection, device or participant.
for board in ("BoardGanglionBLE", "BoardGanglionNative"):
    columns = ["Sample Index", *(f"EXG Channel {i}" for i in range(4)), *(["Other"]*8),
               "Timestamp", "Marker Channel", "Timestamp (Formatted)"]
    lines = ["%OpenBCI Raw EXG Data", "%Number of channels = 4", "%Sample Rate = 200 Hz",
             f"%Board = OpenBCI_GUI${board}", ", ".join(columns)]
    for i in (0, 1):
        lines.append(", ".join(map(str, [10, i, 2, 3, 4, *([0]*8), 1710000000000, 0, "00:00:00"])))
    text = "\n".join(lines)
    sample = parse_gui(StringIO(text))
    np.testing.assert_equal(sample.uv, [[0, 2, 3, 4], [1, 2, 3, 4]])
    np.testing.assert_equal(sample.timestamps_s, [1710000000, 1710000000])
    assert not sample.gaps.size
    for a, b in [("200 Hz", "250 Hz"), ("EXG Channel 1", "EXG Channel 0"),
                 ("10, 0,", "10, nan,"), ("10, 0,", "201, 0,")]:
        try:
            parse_gui(StringIO(text.replace(a, b)))
        except ValueError:
            continue
        raise AssertionError(f"Accepted bad {board} example")

# No network is necessary. Verify counts behind the website's reference table.
lesson = runpy.run_path(str(lessons / "lesson.py"))
assert tuple(lesson["x_train"].shape) == (768, 4, 20)
assert tuple(lesson["batch_x"].shape) == (32, 4, 20)
assert int(lesson["y_train"].sum()) == 96
scores = lesson["results"]
assert scores["mains", "peak"][:4] == (32, 224, 0, 0)
assert scores["mains", "relative"][:4] == (28, 1, 4, 223)
for name in ("peak", "relative"):
    assert scores["artifacts", name][:4] == (32, 9, 0, 215)
print("Release digests, GUI mappings, all 18 arrays, notebook cells and CPU reference results passed.")

# Execute the actual packaged lesson offline. The routing files live beside learn/.
sound = runpy.run_path(str(ROOT / "learn/sound.py"))
for hz in (50, 60):
    signals, cues = sound["routing_file"](ROOT / "learn", hz)
    assert tuple(signals.shape) == (4, 4800)
    assert cues.nonzero().flatten().tolist() == [400, 1600, 2800, 4000]
    assert cues[cues > 0].tolist() == [1, 2, 3, 4]
    levels = signals.unfold(1, 20, 20).square().mean(dim=2).sqrt()
    assert [int(row.gt(12).nonzero()[0, 0]) for row in levels] == [21, 81, 141, 201]

with wave.open(BytesIO(sound["recording"]), "rb") as wav:
    assert (wav.getnchannels(), wav.getsampwidth(), wav.getframerate()) == (1, 2, 48000)
    assert wav.getnframes() == 24 * 48000
    pcm = np.frombuffer(wav.readframes(wav.getnframes()), dtype="<i2").reshape(24, 48000)
assert np.abs(pcm.astype(float)).max() < 0.25 * 32768
for i, pitch in enumerate((261.63, 329.63, 392.00, 523.25)):
    start = 6 * i
    assert not pcm[start:start + 2].any() and not pcm[start + 5].any()
    tone = pcm[start + 2:start + 4].ravel()
    frequency = np.argmax(np.abs(np.fft.rfft(tone))) / 2
    assert abs(frequency - pitch) < 0.3, (i, frequency)
muted = sound["levels"].clone()
muted[1] = 0
remix = sound["make_music"](muted, sound["notes"])
assert not remix[6 * 48000:12 * 48000].any()
assert remix[:6 * 48000].equal(sound["music"][:6 * 48000])
assert remix[12 * 48000:].equal(sound["music"][12 * 48000:])
print("Four pitches, 24 seconds at 48 kHz, quiet rests and CH2 mute passed.")
