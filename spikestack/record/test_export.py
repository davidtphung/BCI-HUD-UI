"""Verify format round trips and rejection of mismatched trusted fixtures."""

import sys
import tempfile
import unittest
from pathlib import Path

import h5py
import numpy as np
import zarr

sys.path.insert(0, str(Path(__file__).resolve().parent))
import export


class Record(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        temp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(temp.cleanup)
        cls.source = Path(temp.name) / "session.npz"
        cls.out = Path(temp.name) / "record"
        cls.d = export.replay(11, 35)
        np.savez(cls.source, **cls.d, seed=11, threshold=35)
        cls.meta = export.export(cls.source, cls.out)

    def test_bin_index_and_trial_boundaries(self):
        groups = export.column_groups(self.d)
        bins, trials = groups["bins"], groups["trials"]
        np.testing.assert_array_equal(np.diff(trials["sample"]), 4800)
        np.testing.assert_array_equal(np.bincount(trials["split"]), [80, 24, 8, 24])
        np.testing.assert_array_equal(bins["stop_row"][:-1], bins["start_row"][1:])
        owners = np.repeat(np.arange(2176), bins["stop_row"] - bins["start_row"])
        np.testing.assert_array_equal(owners, self.d["events"][:, 0] // 300)
        self.assertFalse(self.d["flagged"][80:].any())
        self.assertEqual(self.meta["participants"], 0)

    def test_reject_changed_reference_label(self):
        path = self.source.with_name("changed.npz")
        modified = dict(self.d)
        modified["target"] = self.d["target"].copy()
        modified["target"][30] ^= 1
        np.savez(path, **modified, seed=11, threshold=35)
        with self.assertRaisesRegex(ValueError, "target"):
            export.load(path)

    def test_bids_damage(self):
        f = self.out / export.TSV
        body = f.read_text()
        try:
            f.write_text(body.replace("0.240000", "0.250000", 1))
            with self.assertRaisesRegex(ValueError, "metadata mismatch"):
                export.transfer(self.out, self.d, self.meta)
        finally:
            f.write_text(body)

    def test_zarr_damage(self):
        root = zarr.open_group(str(self.out / "session.zarr"), mode="r+")
        tab = root["bins/start_row"]
        try:
            tab[0] = 1
            with self.assertRaisesRegex(ValueError, "Zarr bins/start_row"):
                export.transfer(self.out, self.d, self.meta)
        finally:
            tab[0] = 0

    def test_nwb_damage(self):
        path = self.out / "session.nwb"
        name = "acquisition/raw/data"
        try:
            with h5py.File(path, "r+") as f:
                f[name][0, 0] = 511
            with self.assertRaisesRegex(ValueError, "NWB raw"):
                export.transfer(self.out, self.d, self.meta)
        finally:
            with h5py.File(path, "r+") as f:
                f[name][0, 0] = self.d["raw"][0, 0]

    def test_readback_and_no_overwrite(self):
        self.assertEqual(export.export(self.source, self.out, check=True), self.meta)
        with self.assertRaisesRegex(ValueError, "fresh directory"):
            export.export(self.source, self.out)


if __name__ == "__main__":
    unittest.main()
