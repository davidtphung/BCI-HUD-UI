"""Guard clock offsets, strict causality, independent reaches and metric units."""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from public import benchmark as bench  # Sets numerical thread limits first.
from public import models
import numpy as np
import torch


class BenchmarkTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        torch.set_num_threads(1)

    def test_impulses_at_the_clock_edges(self):
        raw = np.zeros((2, 110, 122), dtype=np.uint8)
        raw[0, [0, 15, 16, 109], 0] = [1, 2, 4, 8]
        features = models.history(raw)
        self.assertFalse(features[:, 0].any())
        self.assertEqual(features[0, 16, 0], 3)
        self.assertEqual(features[0, 17, 0], 6)
        self.assertEqual(features[0, 32, 0], 4)
        self.assertFalse(features[:, 33:].any())
        self.assertFalse(features[1].any())

    def test_held_suffix_and_neighbor_change(self):
        rng = np.random.default_rng(143)
        counts, velocity, split = bench.maze.load()
        train, held = split == "train", split == "test"
        train_x = models.history(counts[train])
        mu, sd = models.normalize(train_x)
        train_x = (train_x - mu) / sd
        mean_y, sd_y = models.normalize(velocity[train])
        train_y = (velocity[train] - mean_y) / sd_y
        unchanged = counts[held][:2]
        changed = unchanged.copy()
        changed[0, 53:] = rng.integers(0, 4, size=changed[0, 53:].shape)
        changed[1] = 0
        variants = [(models.history(c) - mu) / sd for c in (unchanged, changed)]
        self.assertTrue((variants[0][0, 54] != variants[1][0, 54]).any())

        # A change to count i must leave forecasts through i unaffected.
        with torch.inference_mode():
            for name in [*bench.BASELINES, *bench.NETWORKS]:
                with self.subTest(name=name):
                    if name in bench.BASELINES:
                        model = bench.BASELINES[name](train_x, train_y)
                        xs = variants
                    else:
                        torch.manual_seed(11)
                        model = models.Decoder(name).eval()
                        xs = [torch.tensor(x, dtype=torch.float32) for x in variants]
                    a, b = [np.asarray(model(x))[0] for x in xs]
                    np.testing.assert_allclose(a[:54], b[:54], atol=1e-6, rtol=1e-6)
                    if name != "time":
                        self.assertTrue(np.abs(a[54:] - b[54:]).max() > 1e-6)
                    # State is empty at the first bin. Replay one row incrementally.
                    state = None
                    replay = []
                    for i in range(110):
                        pred, state = model.step(xs[0][:1, i], i, state)
                        replay.append(np.asarray(pred)[0])
                    np.testing.assert_allclose(a, replay, rtol=1e-5, atol=1e-5)

    def test_bootstrap_resamples_complete_reaches(self):
        rng = np.random.default_rng(143)
        y = rng.normal(size=(6, 110, 2))
        pred = y + 0.5
        pred[:, :16] = pred[:, 94:] = 1e6  # unscored startup and end bins
        draws = np.array([[0, 0, 1, 4, 4, 1], [2, 3, 4, 3, 0, 5]])
        summary, bootstrap = bench.statistics(y, [pred, y], draws)
        self.assertEqual(summary["per_fit_r2"][1], 1)
        self.assertLess(summary["mismatched_r2"], 0)

        def expected(rows):
            target = y[rows, 16:94]
            sst = ((target - target.mean(axis=(0, 1))) ** 2).sum()
            return 1 - 0.5 * 0.25 * target.size / sst

        self.assertAlmostEqual(summary["r2"], expected(np.arange(len(y))))
        np.testing.assert_allclose(bootstrap, [expected(rows) for rows in draws])

    def test_reproducible_trial_draws(self):
        d = bench.trial_sampler(249)
        self.assertEqual(d.shape, (2000, 249))
        np.testing.assert_array_equal(d, bench.trial_sampler(249))


if __name__ == "__main__":
    unittest.main()
