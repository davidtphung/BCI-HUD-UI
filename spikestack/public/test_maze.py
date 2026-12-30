"""Public derivative tests. No network or HDF5 dependency."""

import hashlib
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import maze


class MazeTests(unittest.TestCase):
    def test_scope_order_and_denominator(self):
        x, y, split = maze.load()
        self.assertEqual(x.shape, (499, 110, 122))
        self.assertEqual(y.shape, (499, 110, 2))
        self.assertEqual(split.tolist(), ["train"] * 250 + ["test"] * 249)
        self.assertEqual(x.dtype, np.uint8)
        self.assertEqual(y.dtype, np.float64)
        self.assertEqual(x[:250].sum(), 91046)
        self.assertEqual(x[250:].sum(), 90868)
        self.assertTrue(np.isfinite(y).all())
        for array in (x, y, split):
            self.assertFalse(array.flags.writeable)

    def test_whole_reaches_do_not_repeat(self):
        for array in maze.load()[:2]:
            self.assertEqual(len({hashlib.sha256(x).digest() for x in array}), 499)

    def test_onset_and_endpoints(self):
        x, y, split = maze.load()
        sync_x, sync_y, sync_split = maze.aligned()
        np.testing.assert_array_equal(split, sync_split)
        np.testing.assert_array_equal(sync_x, x[:, 16:110])
        np.testing.assert_array_equal(sync_y, y[:, :94])
        np.testing.assert_array_equal(sync_x[:, 20], x[:, 36])
        self.assertEqual(sync_x.sum(), 153129)
        self.assertEqual(maze.NEURAL_START_MS + 36 * maze.BIN_MS, 0)
        self.assertEqual(maze.VELOCITY_START_MS + 20 * maze.BIN_MS, 0)

    def test_changed_rights_or_bytes_fail_closed(self):
        original_read = Path.read_bytes
        for name in ("NOTICE.md", "sources.json", "train.bin.gz", "val.bin.gz"):
            def tamper(path):
                raw = original_read(path)
                return raw[:-1] + bytes([raw[-1] ^ 1]) if path.name == name else raw

            with self.subTest(name=name), patch.object(Path, "read_bytes", tamper):
                with self.assertRaisesRegex(ValueError, "Unreviewed public input"):
                    maze.load()


if __name__ == "__main__":
    unittest.main()
