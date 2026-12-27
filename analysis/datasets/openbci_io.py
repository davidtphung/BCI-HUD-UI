"""Read an OpenBCI GUI EXG text file locally. Never publish recordings.

python openbci_io.py --sample      # fetch one pinned, public Cyton example
python openbci_io.py --file /path/to/OpenBCI-RAW-example.txt
"""
import argparse
import csv
import hashlib
import io
from dataclasses import dataclass
from pathlib import Path
from urllib.request import urlopen

import numpy as np

GUI = "https://raw.githubusercontent.com/OpenBCI/OpenBCI_GUI/e23869e7b5cc621e733d8fa0d81f05d477264306/"
SAMPLE = GUI + "OpenBCI_GUI/data/EEG_Sample_Data/OpenBCI_GUI-v6-blinks-jawClench-alpha.txt"
SAMPLE_HASH = "cc5f303bba1270a9a236b42497dfec531c8a1e91d8540eab1e097848940395d3"

# (displayed channels, sample rate, numeric fields, timestamp column).
# The public Cyton example predates today's timestamp convention.
LAYOUTS = {
    "BoardGanglionBLE": (4, 200, 15, 13),
    "BoardGanglionNative": (4, 200, 15, 13),
    "BoardBrainFlowSynthetic": (4, 200, 32, 30),
    "BoardCytonSerial": (8, 250, 24, 22),
}


@dataclass
class Trace:
    board: str
    hz: int
    uv: np.ndarray  # rows of samples, channels in order. No re-scaling.
    timestamps_s: np.ndarray
    markers: np.ndarray

    @property
    def gaps(self):
        # Only a warning. Packet pairs can share a timestamp, and the
        # computer clock is not a reliable BLE continuity check.
        delta = np.diff(self.timestamps_s)
        return np.flatnonzero((delta < -0.00501) | (delta > 3.01 / self.hz)) + 1


def parse_gui(stream):
    """Strict subset of ODF files with four EXG channels or the Cyton example."""
    if stream.readline().strip() != "%OpenBCI Raw EXG Data":
        raise ValueError("Expected an OpenBCI GUI EXG text file")
    fields = {}
    for line in stream:
        if not line.startswith("%"):
            break
        key, sep, val = line[1:].partition("=")
        if sep:
            if key.strip() in fields:
                raise ValueError("Repeated header field")
            fields[key.strip()] = val.strip()
    else:
        raise ValueError("Missing OpenBCI column names")
    prefix = "OpenBCI_GUI$"
    name = fields.get("Board", "")
    board = name.removeprefix(prefix)
    if not name.startswith(prefix) or board not in LAYOUTS:
        raise ValueError("Unsupported OpenBCI board. Use a GUI EXG text recording.")
    count, hz, width, clock = LAYOUTS[board]
    if fields.get("Number of channels") != str(count) or fields.get("Sample Rate") != f"{hz} Hz":
        raise ValueError(f"Expected {count} channels at {hz} Hz for this file type")
    columns = [s.strip() for s in line.split(",")]
    exg = [f"EXG Channel {i}" for i in range(count)]
    if (len(columns) != width + 1 or columns[:count+1] != ["Sample Index", *exg]
            or [s for s in columns if s.startswith("EXG")] != exg
            or columns[clock:] != ["Timestamp", "Marker Channel", "Timestamp (Formatted)"]):
        raise ValueError("Unexpected channel order or column count")

    def numbers():
        for i, row in enumerate(csv.reader(stream, skipinitialspace=True), 1):
            if len(row) != width + 1:
                raise ValueError(f"Wrong column count on sample {i}")
            try:
                values = np.asarray(row[:-1], dtype=np.float64)
            except ValueError:
                raise ValueError(f"Non-numeric field on sample {i}") from None
            if not np.isfinite(values).all():
                raise ValueError(f"Nonfinite data on sample {i}")
            limit = 200 if board in ("BoardGanglionBLE", "BoardGanglionNative") else 255
            if not 0 <= values[0] <= limit or not values[0].is_integer() or values[clock] < 0:
                raise ValueError(f"Invalid sample index or timestamp on sample {i}")
            if np.abs(values[1:count+1]).max() > 1e9:
                raise ValueError(f"EXG data out of range on sample {i}")
            # Sample Index can repeat for Ganglion pairs. Preserve both rows.
            yield from values[1:count+1]
            yield values[clock]
            yield values[clock+1]

    matrix = np.fromiter(numbers(), dtype=np.float64).reshape(-1, count + 2)
    if not len(matrix):
        raise ValueError("No signal samples")
    timestamps = matrix[:, count]
    if timestamps[0] > 1e11:  # older OpenBCI GUI versions wrote Unix milliseconds
        timestamps /= 1000
    return Trace(board, hz, matrix[:, :count].copy(), timestamps, matrix[:, -1])


def local(path):
    with Path(path).open("r", encoding="utf-8-sig", newline="") as stream:
        return parse_gui(stream)


def public_sample():
    with urlopen(SAMPLE, timeout=45) as response:
        raw = response.read(3_555_563)
    if hashlib.sha256(raw).hexdigest() != SAMPLE_HASH:
        raise ValueError("OpenBCI sample failed verification")
    return parse_gui(io.StringIO(raw.decode("utf-8-sig")))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--file", type=Path, help="Local GUI .txt. No network access.")
    source.add_argument("--sample", action="store_true", help="Fetch the public 8-channel Cyton example.")
    args = parser.parse_args()
    try:
        trace = public_sample() if args.sample else local(args.file)
    except (OSError, ValueError, csv.Error) as exc:
        parser.error(str(exc))
    print(f"{trace.board} · {trace.hz} Hz · {trace.uv.shape} [samples, channels] in µV")
    print(f"{len(trace.gaps)} clock warnings · {np.count_nonzero(trace.markers)} nonzero markers")
    print("Inspection only. No gesture labels, channel assignments or session scores inferred.")


if __name__ == "__main__":
    main()
