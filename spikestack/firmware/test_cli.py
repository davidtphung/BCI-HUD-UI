"""Hardware-in-the-loop style host test with a separate whole-trace oracle."""

import csv
from pathlib import Path
import random
import struct
import subprocess
import sys
import unittest

PROGRAM = Path(__file__).with_name("extract")
if __name__ == "__main__" and len(sys.argv) == 2 and not sys.argv[1].startswith("-"):
    PROGRAM = Path(sys.argv.pop()).resolve()


def reference(trace, threshold, lane):
    def trunc(x, d):
        return (1 if x >= 0 else -1) * (abs(x) // d)

    wave = []
    if not trace:
        return
    dc = trace[0] * 256
    for val in trace:
        y = val * 256 - dc
        dc += trunc(y, 16)
        wave.append(trunc(y + (128 if y >= 0 else -128), 256))
    last = -100
    for i in range(8, len(wave) - 12):
        if i - last < 24 or wave[i] > -threshold:
            continue
        neighbors = wave[i - 8 : i + 9]
        if neighbors.index(min(neighbors)) != 8:
            continue
        left = max(range(i - 1, i - 9, -1), key=wave.__getitem__)
        right = max(range(i + 1, i + 13), key=wave.__getitem__)
        yield (i, lane, wave[left], wave[i], wave[right], left - i, 0, right - i)
        last = i


def invoke(n, threshold, raw):
    return subprocess.run(
        [str(PROGRAM), str(n), str(threshold)],
        input=raw,
        capture_output=True,
        timeout=15,
    )


class Driver(unittest.TestCase):
    def check_stream(self, lanes, threshold):
        raw = b"".join(struct.pack(f"<{len(row)}h", *row) for row in zip(*lanes))
        got = invoke(len(lanes), threshold, raw)
        self.assertEqual(got.returncode, 0, got.stderr)
        self.assertFalse(got.stderr)
        rows = iter(csv.reader(got.stdout.decode("ascii").splitlines()))
        self.assertEqual(next(rows), "sample channel a0 a1 a2 t0 t1 t2".split())
        expected = sorted(
            event
            for lane, trace in enumerate(lanes)
            for event in reference(trace, threshold, lane)
        )
        self.assertEqual([tuple(map(int, row)) for row in rows], expected)
        return expected

    def test_differential(self):
        rng = random.Random(88)
        for count, threshold in [(1, 1), (3, 46), (12, 350), (33, 800)]:
            self.check_stream(
                [
                    [rng.randint(-512, 511) for _ in range(2035)]
                    for _ in range(count)
                ],
                threshold,
            )

    def test_dma_tail_and_bin_edges(self):
        for sample in [7, 8, 15, 16, 299, 300, 301, 319, 320]:
            lane = [3] * 332
            lane[sample] = -150
            events = self.check_stream([lane, [3] * 332, lane], 40)
            self.assertEqual(len(events), 2 if 8 <= sample <= 319 else 0)

    def test_rejection(self):
        for n, threshold in [(0, 1), (1, 0), ("2.0", 1), (1025, 1), (1, -1), (1, 1024)]:
            self.assertNotEqual(invoke(n, threshold, b"").returncode, 0)
        for raw in [b"\x00", b"\x00" * 34, struct.pack("<hh", 0, -513)]:
            trial = invoke(2, 40, raw)
            self.assertNotEqual(trial.returncode, 0)
            self.assertIn(b"frame", trial.stderr)

    def test_zero_complete_frames(self):
        self.assertEqual(self.check_stream([[]], 12), [])


if __name__ == "__main__":
    unittest.main()
