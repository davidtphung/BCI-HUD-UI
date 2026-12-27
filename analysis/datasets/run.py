"""Independently replay the simulated signal lab with Python 3.11+. No board I/O."""
import argparse
import asyncio
import csv
import hashlib
import json
import math
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE if (HERE / "manifest.json").exists() else HERE.parents[1] / "datasets-generated" / "Telepathy-Simulations"
SCENARIOS = ("quiet", "clean", "artifacts", "mains", "repeat")
TARGETS = (1, 0, 1, 1, 0, 1, 1, 1)
TASKS = ("targets", "music", "calibration", "targets", "music")
FILES = ("recording.json", "playback.json", "samples.csv", "events.csv", "bridge.jsonl", "openbci.txt")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def stage(b0, b1, b2, a1, a2):
    # Direct form I, independent of the studio's transposed filter state.
    x1 = x2 = y1 = y2 = 0.0

    def apply(x):
        nonlocal x1, x2, y1, y2
        y = b0*x + b1*x1 + b2*x2 - a1*y1 - a2*y2
        x2, x1, y2, y1 = x1, x, y1, y
        return y

    return apply


def detect(block, channel, hz, threshold):
    a, b = (0.9756097560975611, 0) if hz == 50 else (0.9767757758358028, 0.6036806288540737)
    notch = stage(a, b, a, b, 2*a - 1)
    band = stage(0.4527360844103589, 0, -0.4527360844103589, -1.0655461796197905, 0.09452783117928205)
    window = [0.0] * 20
    pulses, levels = [], []
    last, held = -math.inf, False
    for i, frame in enumerate(block["frames"]):
        t = i * 5 - 2000
        window[i % 20] = band(notch(frame["ch"][channel - 1])) ** 2
        rms = math.sqrt(sum(window) / 20)
        require(abs(rms - frame["rms_uv"]) < 1e-6, f"RMS mismatch at {frame['t_ms']} ms")
        levels.append(rms)
        active = threshold is not None and rms > threshold
        fire = active and not held and t - last >= 350
        if fire:
            last = t
            if t >= 0:
                pulses.append(t)
        require(frame["pulse"] is (fire and t >= 0), "Pulse mismatch")
        held = active
    require(block["pulsesMs"] == pulses, "Switch times disagree")
    if threshold is None:
        rest = sum(levels[500:1400]) / 900
        active = sum(levels[1500:2400]) / 900
        require(active > 1.5*rest + 1, "Weak calibration")
        return rest, active
    return pulses


def analyze(doc, entry):
    require(doc["simulated"] is True and doc["source"] == "Example" and doc["complete"] is True,
            "Expected a complete simulated example")
    require(doc["scenario"] == entry["id"] and doc["seed"] == entry["seed"], "Preset mismatch")
    summary = doc["summary"]
    require(summary["source"] == "Example", "Unexpected source")
    require(summary["settings"] == {k: entry[k] for k in ("channel", "notch")}, "Settings mismatch")
    limit, results = 40, []
    for j, block in enumerate(doc["segments"]):
        condition = "before" if j < 2 else "calibration" if j == 2 else "after"
        require(block["task"] == TASKS[j] and block["condition"] == condition, "Wrong block order")
        require(len(block["frames"]) == (2400 if j == 2 else 2960), "Wrong block length")
        result = detect(block, entry["channel"], entry["notch"], None if j == 2 else limit)
        if j == 2:
            rest, active = result
            require(abs(rest - summary["calibration"]["restUv"]) < 1e-6 and
                    abs(active - summary["calibration"]["activeUv"]) < 1e-6, "Calibration mismatch")
            limit = (rest + active) / 2
            continue
        require(abs(block["thresholdUv"] - limit) < 1e-6, "Wrong threshold")
        if j > 2:
            matched = doc["segments"][j-3]["frames"]
            require(all(a["ch"] == b["ch"] for a, b in zip(matched, block["frames"], strict=True)),
                    "Takes contain different inputs")
        take = summary[condition]
        require(take["fatigueStart"] is None and take["fatigueEnd"] is None, "Unexpected rating")
        if j in (0, 3):
            require(result == take["targetPulseMs"], "Target pulses disagree")
            counts = [sum(t // 1600 == i for t in result) for i in range(8)]
            correct = sum(n == goal for n, goal in zip(counts, TARGETS))
            extras = sum(max(0, n - goal) for n, goal in zip(counts, TARGETS))
        else:
            require(result == take["musicPulseMs"], "Music pulses disagree")
            notes = len({t // 800 for t in result})
            scores = dict(correct=correct, accuracy=correct * 12.5, extras=extras, notes=notes, repeats=len(result)-notes)
            require(all(doc["metrics"][condition][key] == value for key, value in scores.items()),
                    "Recomputed scores disagree")
            results.append(scores)
    return limit, results


def validate_playback(path, rows):
    """Verify the 32 numeric BrainFlow Synthetic rows plus GUI timestamp."""
    with path.open(encoding="utf-8", newline="") as stream:
        header = [stream.readline().strip() for _ in range(5)]
        require(header[:4] == ["%OpenBCI Raw EXG Data", "%Number of channels = 4",
                "%Sample Rate = 200 Hz", "%Board = OpenBCI_GUI$BoardBrainFlowSynthetic"]
                and header[4].startswith("%SIMULATED "), "Invalid GUI playback header")
        reader = csv.reader(stream, skipinitialspace=True)
        names = next(reader)
        require(len(names) == 33 and names[1:5] == [f"EXG Channel {i}" for i in range(4)]
                and names[30:] == ["Timestamp", "Marker Channel", "Timestamp (Formatted)"],
                "Invalid GUI column layout")
        for i, (raw, row) in enumerate(zip(rows, reader, strict=True)):
            require(len(row) == 33, "Unexpected GUI column count")
            fields = list(map(float, row[:-1]))
            ms = i * 5
            require(fields[0] == i % 256 and fields[1:5] == raw["ch"] and not any(fields[5:30])
                    and fields[30] == 946684800 + ms/1000 and fields[31] == 0
                    and row[-1] == f"2000-01-01 00:{ms//60000:02d}:{ms//1000%60:02d}.{ms%1000:03d}",
                    f"GUI playback mismatch at frame {i}")


def validate(entry, manifest):
    name = entry["id"]
    folder = ROOT / name
    for file in FILES:
        digest = hashlib.sha256((folder / file).read_bytes()).hexdigest()
        require(digest == manifest["sha256"][name + "/" + file], f"Checksum mismatch in {name}/{file}")
    doc = json.loads((folder / "recording.json").read_text())
    playback = json.loads((folder / "playback.json").read_text())
    require(playback["simulated"] is True and playback["scenario"] == name, "Unexpected playback")
    rows = [f for block in doc["segments"] for f in block["frames"]]
    require(len(rows) == 14240, "Expected 14,240 samples per channel")
    validate_playback(folder / "openbci.txt", rows)
    with (folder / "samples.csv").open(newline="") as csv_file, (folder / "bridge.jsonl").open() as wire:
        bridge = (row for line in wire for row in json.loads(line))
        for i, (raw, frame, message, sample) in enumerate(zip(rows, playback["runs"][0]["frames"], bridge,
                                                               csv.DictReader(csv_file), strict=True)):
            require(raw["t_ms"] == i*5 == raw["received_ms"] == frame["t_ms"] == message["t_ms"] == int(sample["t_ms"]),
                    f"Clock mismatch at frame {i}")
            values = [float(sample[f"ch{c}_uv"]) for c in range(1, 5)]
            require(raw["ch"] == frame["ch"] == message["ch"] == values and all(map(math.isfinite, values)),
                    f"Signal mismatch at frame {i}")
            require(raw["pulse"] is frame["commit_pulse"] is bool(int(sample["pulse"])), "Click mismatch")
            require(message["board"] == "Synthetic" and message["board_id"] == -1 and message["hz"] == 200,
                    "Expected synthetic transport")
    with (folder / "events.csv").open(newline="") as labels:
        for event, label in zip(doc["annotations"], csv.DictReader(labels), strict=True):
            for field, value in event.items():
                require(label[field] == ("" if value is None else str(value)), "Event mismatch")
    limit, scores = analyze(doc, entry)
    a, b = scores
    print(f"{name:11} CH{entry['channel']}  {entry['notch']} Hz   40 → {limit:4.1f} µV    "
          f"{a['correct']} → {b['correct']} / 8     {a['extras']} → {b['extras']}      {a['notes']:2} → {b['notes']:2}")
    return doc


def replay(doc, speed):
    start = time.monotonic()
    print(f"Simulated event playback · {speed:g}× · Ctrl+C to stop", flush=True)
    for event in doc["annotations"]:
        t = event["start_ms"]
        time.sleep(max(0, start + t/1000/speed - time.monotonic()))
        pitch = {0: "C", 2: "E", 3: "G", 5: "C′"}.get(event["pitch"], "")
        print(f"{t:5} ms   block {event['segment']}   step {event['index']:2}   {event['kind']:9} {pitch}", flush=True)
    time.sleep(max(0, start + 71.2/speed - time.monotonic()))


async def serve_replay(doc):
    try:
        from websockets.asyncio.server import serve
        from websockets.exceptions import ConnectionClosed
    except ImportError:
        raise SystemExit("Use the kit virtual environment or install websockets==15.0.1 for --serve.") from None
    channels = [f["ch"] for block in doc["segments"] for f in block["frames"]]
    origins = [f"http://{host}:{port}" for host in ("localhost", "127.0.0.1") for port in (4173, 5173)]

    async def stream(socket):
        clock, index = time.monotonic(), 0
        try:
            while True:
                due = clock + index/200
                await asyncio.sleep(max(0, due-time.monotonic()))
                if time.monotonic()-due > .15:
                    await socket.close(1011, "Simulation clock interrupted")
                    return
                batch = [{"ch": channels[j % len(channels)], "board": "Synthetic", "board_id": -1,
                          "hz": 200, "packet": j % 256, "t_ms": 5*j, "brainflow_ms": 5*j}
                         for j in range(index, index + 4)]
                await asyncio.wait_for(socket.send(json.dumps(batch, separators=(",", ":"))), .1)
                index += 4
        except (ConnectionClosed, TimeoutError):
            return

    async with serve(stream, "127.0.0.1", 8765, origins=origins, compression=None, max_size=1024):
        print("Synthetic only · 200 Hz on 127.0.0.1:8765 · Ctrl+C to stop", flush=True)
        await asyncio.Future()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--replay", choices=SCENARIOS, help="Print the event timeline at the selected speed")
    mode.add_argument("--serve", choices=SCENARIOS, help="Loop a synthetic signal for the local studio")
    parser.add_argument("--speed", type=float, choices=(.5, 1, 2, 4, 8), default=1, help="For --replay only")
    args = parser.parse_args()
    if args.speed != 1 and not args.replay:
        parser.error("--speed requires --replay")
    if not (ROOT / "manifest.json").is_file():
        parser.error("Run npm run datasets in the repository or extract the full simulation ZIP.")
    manifest = json.loads((ROOT / "manifest.json").read_text())
    require(manifest["simulated"] is True and manifest["format"] == "telepathy-simulation/1", "Wrong dataset")
    require([s["id"] for s in manifest["scenarios"]] == list(SCENARIOS), "Unexpected scenario list")
    print("Simulation  Channel     Threshold       Correct      Extras     Notes")
    for entry in manifest["scenarios"]:
        if args.replay or args.serve:
            if entry["id"] != (args.replay or args.serve):
                continue
        doc = validate(entry, manifest)
        if args.replay:
            replay(doc, args.speed)
        if args.serve:
            asyncio.run(serve_replay(doc))
    print("Validation passed. All signals are simulated.")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        pass
    except (OSError, ValueError, KeyError, TypeError, IndexError) as error:
        sys.exit(f"Simulation failed · {error}")
