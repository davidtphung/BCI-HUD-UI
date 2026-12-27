"""Validate a Ganglion Live take and create windows without using detected notes."""
import json
import math
from pathlib import Path

import numpy as np

PROGRAMS = {
    "free": [],
    "solo": [[1, 2, 4, 8], [4, 1, 8, 2], [8, 4, 2, 1]],
    "chords": [[1, 2, 3, 4, 8, 12], [4, 1, 5, 8, 2, 10], [8, 4, 6, 2, 1, 9]],
}
RATE = 200
WIDTH = 100
SPAN = 400
COLUMNS = ["CH1", "CH2", "CH3", "CH4"]


def require(ok, message):
    if not ok:
        raise ValueError(message)


def number(v):
    return type(v) in (int, float) and math.isfinite(v)


def follows(a, b):
    # BrainFlow may unpack two samples with the same Ganglion packet ID.
    # Firmware v2 has a reference packet. v3 uses two possible ranges.
    return (b == a + 1 or (a, b) in {
        (0, 101), (99, 0), (100, 0), (100, 1), (199, 100), (200, 0), (200, 101)
    })


def read_take(file, *, practice=False):
    path = Path(file)
    require(path.is_file() and path.suffix.lower() == ".json",
            "Select a JSON recording saved by Ganglion Live.")
    require(path.stat().st_size <= 32 * 1024 * 1024, "File exceeds the recording limit.")
    with path.open(encoding="utf-8") as f:
        take = json.load(f)
    require(isinstance(take, dict) and take.get("schema") == "telepathy-ganglion-live/1",
            "Expected Ganglion Live v1. The single-switch recorder uses another format.")
    source = "Practice" if practice else "Ganglion"
    require(take.get("source") == source, "Expected " + source +
            " only. Run practice files separately with --practice.")
    require("board_id" in take and type(take.get("scripted")) is bool, "Missing source metadata.")
    board = take["board_id"]
    require((practice and board is None) or
            (not practice and type(board) is int and board in (1, 46) and not take["scripted"]),
            "Hardware and practice metadata conflict.")
    require(take.get("sample_rate_hz") == RATE and take.get("unit") == "µV" and
            take.get("channels") == COLUMNS and take.get("notch_hz") in (50, 60),
            "Expected CH1–CH4 at 200 Hz in µV and a 50/60 Hz setting.")
    require(isinstance(take.get("id"), str) and 1 <= len(take["id"]) <= 64, "Invalid take identifier.")
    mode = take.get("mode")
    require(isinstance(mode, str) and mode in PROGRAMS and
            take.get("status") in ("complete", "interrupted", "partial"), "Invalid recording mode.")
    rows = take.get("samples")
    require(isinstance(rows, list) and 0 < len(rows) <= 300 * RATE, "Missing or oversized recording.")
    count = len(rows)
    signal = np.empty((4, count), dtype=np.float64)
    received = np.zeros(count, dtype=np.float64)
    stamps = np.full(count, np.nan, dtype=np.float64)
    packets = np.full(count, -1, dtype=np.int32)
    voices = np.zeros(count, dtype=np.uint8)
    repeated = False
    for i, row in enumerate(rows):
        require(isinstance(row, dict) and type(row.get("t_ms")) is int and row["t_ms"] == 5*i,
                f"Sample clock gap at row {i}.")
        ch = row.get("ch")
        require(isinstance(ch, list) and len(ch) == 4 and
                all(number(x) and abs(x) <= 1e9 for x in ch), f"Bad channel at row {i}.")
        signal[:, i] = ch
        t = row.get("received_ms")
        require(number(t) and ((i == 0 and t == 0) or
                (i > 0 and 0 <= t-received[i-1] <= 351)), f"Arrival gap at row {i}.")
        received[i] = t
        require(type(row.get("voices")) is int and 0 <= row["voices"] <= 15, "Bad note mask.")
        voices[i] = row["voices"]
        if practice:
            require("packet" not in row and "brainflow_ms" not in row,
                    "Unexpected hardware metadata in a practice take.")
            continue
        stamp, packet = row.get("brainflow_ms"), row.get("packet")
        require(number(stamp) and stamp >= 0 and type(packet) is int and 0 <= packet <= 200,
                f"Missing BrainFlow fields at row {i}.")
        if i:
            require(-5 <= stamp-stamps[i-1] <= 350, f"BrainFlow gap at row {i}.")
            previous = int(packets[i-1])
            require((not repeated if packet == previous else follows(previous, packet)),
                    f"Packet discontinuity at row {i}.")
            repeated = packet == previous
        stamps[i], packets[i] = stamp, packet

    # Keep nominal cues, exclusions and detected voices in different arrays.
    plan = [(r, mask) for r, order in enumerate(PROGRAMS[mode], 1)
            for target in order for mask in (0, target)]
    if mode != "free":
        require(count <= SPAN*len(plan) and
                (take["status"] != "complete" or count == SPAN*len(plan)),
                "The take length differs from the cue program.")
    cues = take.get("cues")
    require(isinstance(cues, list) and len(cues) == (0 if not plan else math.ceil(count/SPAN)),
            "The cue program is incomplete.")
    excluded = take.get("excluded_trials")
    require(isinstance(excluded, list) and
            all(type(n) is int and 1 <= n <= len(cues)//2 for n in excluded) and
            len(set(excluded)) == len(excluded), "Invalid trial exclusions.")
    targets = np.full(count, -1, dtype=np.int8)
    trials = np.zeros(count, dtype=np.int16)
    rounds = np.zeros(count, dtype=np.int8)
    usable = np.zeros(count, dtype=bool)
    shown = np.full(len(cues), np.nan)
    for j, cue in enumerate(cues):
        rnd, mask = plan[j]
        trial = j//2 + 1
        start, end = SPAN*j, min(SPAN*(j+1), count)
        expected = dict(start=start, end=end, round=rnd, trial=trial, target_mask=mask)
        require(isinstance(cue, dict) and all(type(cue.get(k)) is int and cue[k] == v
                for k, v in expected.items()), f"Unexpected label at cue {j+1}.")
        targets[start:end] = mask
        trials[start:end] = trial
        rounds[start:end] = rnd
        value = cue.get("presented_ms")
        require(value is None or (number(value) and value >= 0), "Invalid cue display time.")
        if value is not None:
            shown[j] = value
        # A deliberately excluded trial removes both phases. A missed browser
        # update never creates a valid training label from an unshown cue.
        timely = value is not None and -20 <= value-received[start] <= 250
        if trial not in excluded and end-start == SPAN and timely:
            usable[start:end] = True

    return {
        "id": take["id"], "source": source, "mode": mode, "status": take["status"],
        "board_id": -1 if practice else board, "scripted": take["scripted"],
        "sample_rate_hz": RATE, "channels": np.array(COLUMNS), "notch_hz": take["notch_hz"],
        "ch_uv": signal, "t_ms": np.arange(count)*5, "received_ms": received,
        "brainflow_ms": stamps, "packet": packets, "voice_mask": voices,
        "target_mask": targets, "trial": trials, "round": rounds, "usable": usable,
        "excluded_trials": np.array(excluded, dtype=np.int16), "presented_ms": shown,
    }


def windows(takes):
    """Use the central second of each two-second cue. Keep whole groups apart."""
    parts = []
    for session, data in enumerate(takes):
        require(data["status"] == "complete" and data["mode"] != "free",
                "Training needs a complete guided take. Use --prepare-only for raw data.")
        for start in range(0, data["ch_uv"].shape[1], SPAN):
            if not data["usable"][start]:
                continue
            mask = int(data["target_mask"][start])
            label = [(mask >> i) & 1 for i in range(4)]
            rnd = int(data["round"][start])
            held = rnd == 3 if len(takes) == 1 else session == len(takes)-1
            # Start 750 ms after the cue. All three windows end by 1.75 s.
            for i in (start+150, start+200, start+250):
                parts.append((data["ch_uv"][:, i:i+WIDTH], label, session,
                              i, data["trial"][start], rnd, held))
    require(parts, "No eligible cues. Keep the tab visible during recording.")
    x, y, sessions, starts, trials, rounds, held = map(np.asarray, zip(*parts))
    for subset in (y[~held], y[held]):
        require(len(subset) and (subset.sum(0) > 0).all() and (subset.sum(0) < len(subset)).all(),
                "Need rest and every gesture in both splits. Check exclusions and repeat the exercise.")
    return dict(X_uv=x, y=y.astype(np.float32), session=sessions, start=starts,
                trial=trials, round=rounds, held_out=held)
