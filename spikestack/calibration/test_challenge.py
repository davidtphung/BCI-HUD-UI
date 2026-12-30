"""Offline checks. No network or SpikeInterface installation required."""
import hashlib
import json
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import challenge as ch


class CalibrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.summary = json.loads((HERE/"results.json").read_text())
        cls.rows = cls.summary["held_out"]

    def test_calibrate_on_prefix_only(self):
        raw = np.zeros((4*ch.FS, 8), dtype="<i2")
        raw[1:ch.FS:2] = 5
        before = ch.thresholds(raw)
        self.assertEqual(before, {"fixed35": 35, "robust5": 27, "robust3": 16})
        raw[ch.FS:] = 511
        raw[ch.FS::2] = -512
        self.assertEqual(before, ch.thresholds(raw))

    def test_amplitude_extremes_are_valid(self):
        raw = np.zeros((ch.FS, 8), dtype="<i2")
        self.assertEqual(ch.thresholds(raw)["robust5"], 1)
        raw[::2] = -512
        raw[1::2] = 511
        self.assertEqual(ch.thresholds(raw)["robust5"], 1023)

    def test_pool_cross_channel_duplicates_and_edges(self):
        self.assertEqual(ch.pool([19999, 20000, 20000, 20023, 20024, 79999, 80000]),
                         [20000, 20024, 79999])

    def test_uses_all_channels(self):
        rows = np.array([[20010, 7], [20011, 0], [20102, 3], [20208, 5]])
        with patch.object(ch, "extract", return_value=rows) as extract:
            outputs = ch.infer(np.zeros((4*ch.FS, 8), dtype="<i2"))
            self.assertEqual(extract.call_count, 3)
        for _, times in outputs.values():
            self.assertEqual(times, [20010, 20102, 20208])

    def test_plan_is_pinned(self):
        self.assertEqual(hashlib.sha256((HERE/"PLAN.md").read_bytes()).hexdigest(), ch.PLAN_HASH)
        self.assertEqual(self.summary["plan_sha256"], ch.PLAN_HASH)
        self.assertFalse(self.summary["auto_promote"])
        self.assertEqual(self.summary["further_study"], [])

    def test_disjoint_seeds_and_adc(self):
        self.assertEqual([r["seed"] for r in self.rows], list(range(3100, 3116)))
        self.assertEqual([r["control_seed"] for r in self.rows], list(range(4100, 4116)))
        self.assertEqual([r["noise"] for r in self.rows], list(ch.NOISE)*4)
        hashes = {r[k] for r in self.rows for k in ("adc_sha256", "control_sha256")}
        self.assertEqual(len(hashes), 32)
        self.assertNotIn(self.summary["retrospective"]["adc_sha256"], hashes)

    def test_recompute_metrics_and_intervals(self):
        self.assertEqual(ch.summaries(self.rows), self.summary["overall"])
        self.assertEqual(ch.paired(self.rows), self.summary["paired_difference_vs_fixed35"])
        for row in self.rows:
            self.assertEqual(row["metrics"], ch.summaries([row]))
            self.assertEqual(len({row[a]["tp"] + row[a]["fn"] for a in ch.ARMS}), 1)

    def test_retrospective_miss_is_visible(self):
        old = self.summary["retrospective"]
        self.assertEqual(old["seed"], 883)
        self.assertEqual((old["robust5"]["tp"], old["robust5"]["fn"]), (0, 38))
        self.assertIsNone(self.summary["retrospective_metrics"]["robust5"]["precision"])
        self.assertEqual(old["robust3"]["fp"], 448)


if __name__ == "__main__":
    unittest.main()
