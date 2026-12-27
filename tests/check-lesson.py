"""Check the teaching release after npm run datasets. Requires NumPy and PyTorch."""
import hashlib
import json
import runpy
import sys
from io import StringIO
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
    for name in ("Ganglion.ipynb", "lesson.py", "openbci_io.py", "signals.npz", "LEARN.md"):
        assert (ROOT / "learn" / name).read_bytes() == (lessons / name).read_bytes()

notebook = json.loads((lessons / "Ganglion.ipynb").read_text())
blocks = (lessons / "lesson.py").read_text().split("# %%")[1:]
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
