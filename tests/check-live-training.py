"""Run with a Python 3.11/3.12 environment containing NumPy and PyTorch."""
import json
from pathlib import Path
import runpy
import sys
import tempfile

import numpy as np

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "analysis/live"))
from recording import read_take, windows  # noqa: E402
from train import run  # noqa: E402

fixture = runpy.run_path(str(root / "tests/live-fixture.py"))["practice"]


def rejects(fun, message):
    try:
        fun()
    except ValueError as err:
        assert message.lower() in str(err).lower(), err
        return
    raise AssertionError(message)


with tempfile.TemporaryDirectory() as tmp:
    directory = Path(tmp)
    path = directory / "test.json"
    take = fixture()

    def write(t):
        path.write_text(json.dumps(t), encoding="utf-8")
        return path

    write(take)
    rejects(lambda: read_take(path), "Expected Ganglion")
    a = read_take(path, practice=True)
    assert a["ch_uv"].shape == (4, 9600)
    assert not a["voice_mask"].any()
    single = windows([a])
    assert single["X_uv"].shape == (72, 4, 100)
    assert single["y"].shape == (72, 4)
    held = single["held_out"]
    assert held.sum() == 24
    assert set(single["round"][held]) == {3}
    assert not set(single["trial"][held]) & set(single["trial"][~held])
    assert single["y"].sum() == 36  # detector masks are all zero
    assert np.all(single["X_uv"][0] == a["ch_uv"][:, 150:250])

    bad = dict(take, mode="free", cues=[], excluded_trials=[])
    raw = read_take(write(bad), practice=True)
    assert (raw["target_mask"] == -1).all()
    rejects(lambda: windows([raw]), "complete guided")
    out = run([path], practice=True, prepare_only=True, output=directory / "free")
    assert {p.name for p in out.iterdir()} == {"recording-01.npz"}
    with np.load(out / "recording-01.npz", allow_pickle=False) as npz:
        for key in npz.files:
            assert npz[key].dtype != object
        assert np.array_equal(npz["ch_uv"], raw["ch_uv"])
    rejects(lambda: windows([dict(a, status="partial")]), "complete guided")
    rejects(lambda: windows([dict(a, status="interrupted")]), "complete guided")
    b = read_take(write(dict(take, excluded_trials=[1])), practice=True)
    assert not b["usable"][:800].any()
    assert len(windows([b])["y"]) == 66
    c = read_take(write(dict(take, excluded_trials=[9])), practice=True)
    rejects(lambda: windows([c]), "every gesture")
    write(take)
    rejects(lambda: run([path, path], practice=True), "Duplicate")
    for key, value, why in [("ch", [1, 2, 3], "channel"),
                            ("t_ms", 25, "clock gap"),
                            ("received_ms", 2000, "Arrival gap"),
                            ("ch", [0, 1, float("nan"), 3], "channel"),
                            ("voices", 16, "mask")]:
        row = take["samples"][100]
        original = row[key]
        row[key] = value
        rejects(lambda: read_take(write(take), practice=True), why)
        row[key] = original
    take["cues"][1]["target_mask"] = 4
    rejects(lambda: read_take(write(take), practice=True), "unexpected label")
    take["cues"][1]["target_mask"] = 1
    take["cues"][1]["presented_ms"] = 2555
    late = read_take(write(take), practice=True)
    assert not late["usable"][400:800].any()
    take["cues"][1]["presented_ms"] = 2012
    out = run([write(take)], practice=True, output=directory / "single")
    one = json.loads((out / "voice-model.json").read_text())
    assert one["source"] == "Practice"
    metrics = json.loads((out / "metrics.json").read_text())
    assert metrics["evaluated_cues"] == metrics["exact_matches"] == 8
    assert metrics["false_rest_cues"] == 0
    assert metrics["played_matches"] == 4
    assert metrics["played_false_rest_cues"] == 0
    assert all(row["played"] == 0 and row["estimate"] == row["prompt"] for row in metrics["cue_checks"])
    report = (out / "Cue report.html").read_text()
    assert "Generated practice" in report and "8 / 8" in report and "4 / 8" in report
    assert "practice-fixture" not in report and "<script" not in report and "http://" not in report
    assert (out / "model.pt").stat().st_size > 100
    # A radically different held-out take cannot affect the fitted model.
    take["id"] = "second-practice"
    for row in take["samples"]:
        row["ch"] = [v*100 for v in row["ch"]]
    second = directory / "second.json"
    second.write_text(json.dumps(take))
    out2 = run([path, second], practice=True, output=directory / "multi")
    with np.load(out2 / "windows.npz", allow_pickle=False) as data:
        assert (data["held_out"] == (data["session"] == 1)).all()
        source = data["X_uv"][~data["held_out"]]
        assert np.max(np.abs(source)) < 90
    assert max(json.loads((out2 / "voice-model.json").read_text())["center"]) < 3
    take = fixture()
    for row in take["samples"][6400:]:
        row["ch"] = [v*10 for v in row["ch"]]
    out3 = run([write(take)], practice=True, output=directory / "changed")
    assert json.loads((out3 / "voice-model.json").read_text()) == one

    # Only exercise the parser with mock wire metadata in this temporary
    # directory. Never save a model or published recording from these fixtures.
    for i, row in enumerate(take["samples"]):
        row.update(packet=i//2 % 100, brainflow_ms=i//2*10+.21)
    for board in (1, 46):
        mock = dict(take, source="Ganglion", scripted=False, board_id=board)
        parsed = read_take(write(mock))
        assert np.array_equal(parsed["packet"][:4], [0, 0, 1, 1])
        assert np.array_equal(parsed["ch_uv"].T[700], take["samples"][700]["ch"])
        rejects(lambda: read_take(path, practice=True), "Expected Practice")
        take["samples"][200]["packet"] = 4
        rejects(lambda: read_take(write(mock)), "discontinuity")
        take["samples"][200]["packet"] = 0
        take["samples"][200]["brainflow_ms"] += 500
        rejects(lambda: read_take(write(mock)), "BrainFlow gap")
        take["samples"][200]["brainflow_ms"] -= 500

print("Raw tensors, cue boundaries, exclusions, leakage guards, both mock device profiles and local fitting passed.")
