import json
from pathlib import Path
import sys
import unittest

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import evaluate as ev


class ExtensionTests(unittest.TestCase):
    def test_integrity_before_parsing(self):
        for name in ev.HASHES:
            with self.assertRaises(ValueError):
                ev.verified(name, b"unrecognized")

    def test_boundary_spike_and_no_future_label(self):
        t = np.arange(501) / 1000.
        counts, y = ev.aggregate([np.array([0., .25, .5])], t, t)
        np.testing.assert_array_equal(counts[:, 0], [1, 1])
        np.testing.assert_allclose(y, [.249, .499])

    def test_reject_stale_tracking_and_disordered_events(self):
        with self.assertRaises(ValueError):
            ev.aggregate([], np.array([0., .3]), np.array([1., 2.]))
        with self.assertRaises(ValueError):
            t = np.arange(501) / 1000.
            ev.aggregate([np.array([.24, .14])], t, t)

    def test_wrap_shortest_arc(self):
        self.assertAlmostEqual(ev.angle_error(np.deg2rad(359.), np.deg2rad(1.)), 2.)

    def test_gap_cannot_affect_fit_or_test(self):
        t = np.arange(800) / 13
        x = np.stack([np.cos(t), np.sin(t)], axis=1)
        before = ev.decode(x, t)
        x[596:600] = -6e6
        t[596:600] = 3
        self.assertEqual(before, ev.decode(x, t))
        self.assertEqual(before["train_bins"], 596)
        self.assertEqual(before["test_bins"], 200)

    def test_residual_polarity(self):
        raw = np.array([0, 16, -15, -8, 0])
        np.testing.assert_array_equal(ev.residual(raw), [0, 16, -16, -8, 1])
        np.testing.assert_array_equal(ev.residual(-raw), -ev.residual(raw))

    def test_one_to_one_tolerance(self):
        self.assertEqual(ev.match([100, 160, 280], [40, 90, 92, 111, 171, 290], 10), 2)
        self.assertEqual(ev.match([100, 101], [101], 10), 1)
        self.assertEqual(ev.match([101], [], 10), 0)

    def test_published_total_includes_zero_recall_seed(self):
        result = json.loads(Path(__file__).with_name("results.json").read_text())
        sim = result["simulation"]
        for k in ["truth", "detections", "matches"]:
            self.assertEqual(sum(r[k] for r in sim["runs"]), sim[k])
        weak = next(r for r in sim["runs"] if r["seed"] == 883)
        self.assertEqual((weak["detections"], weak["threshold_samples"]), (0, 0))
        self.assertGreater(weak["filtered_range"][0], -35)
        self.assertEqual(round(sim["matches"] / sim["truth"], 5), sim["recall"])
        self.assertEqual(result["recording"]["sha256"], ev.HASHES[ev.NWB])


if __name__ == "__main__":
    unittest.main()
