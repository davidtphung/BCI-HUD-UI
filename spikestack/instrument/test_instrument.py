"""Generated digital counter and rail fixtures only. No hardware measurements."""

import json
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import analyze


class Capture(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory(dir=HERE)
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        self.meta, self.count, self.rail = [
            root / p for p in ("setup.json", "bins.csv", "rail.csv")
        ]
        self.data = {
            "capture": "fixture",
            "scope": "SIMULATED",
            "board": "test only",
            "meter": "test only",
            "calibration": "fixture",
            "rail": "mock",
            "firmware_sha256": "0" * 64,
            "clock_hz": 200_000_000,
            "counter_bits": 16,
            "max_gap_ns": 500,
            "timing_tolerance_ns": 50,
        }
        # A 5 µs active marker interval offset from sample edges on both sides.
        # 1,000 counter ticks with one wrap and 2 V × 2 mA = 4 mW.
        ref = json.loads((HERE / "results.json").read_text())
        self.counters = [analyze.COUNTERS]
        for j, digest in enumerate(ref["host"]["digests"]):
            a = j * 8000 + 50
            self.counters.append(f"fixture,{j},{a},{a + 5000},65000,464,512,{digest}")
        self.power = [analyze.RAIL] + [
            f"fixture,{t},2,0.002" for t in range(0, 48 * 8000, 500)
        ]

    def run_case(self):
        self.meta.write_text(json.dumps(self.data))
        self.count.write_text("\n".join(self.counters))
        self.rail.write_text("\n".join(self.power))
        return analyze.board(self.meta, self.count, self.rail)

    def test_wrap_energy_and_duty(self):
        out = self.run_case()
        self.assertEqual(out["flag"], "SIMULATED")
        self.assertEqual(out["status"], "NEEDS_REVIEW")
        self.assertEqual(out["cycles"], [1000] * 48)
        self.assertAlmostEqual(out["energy_uj_per_bin"], 0.02)
        self.assertAlmostEqual(out["power_mw"], 4)
        self.assertEqual(out["misses"], 0)

    def test_partial_intervals_on_linear_power(self):
        # Integrate 1 to 3 W over 1,000 ns between two interpolated endpoints.
        self.assertAlmostEqual(
            analyze.integrate([0, 1000, 2000], [0, 2, 4], 500, 1500), 2
        )

    def test_disagreeing_clocks(self):
        self.counters[1] = self.counters[1].replace(",464,", ",440,")
        with self.assertRaisesRegex(ValueError, "disagreement"):
            self.run_case()

    def test_ambiguous_counter(self):
        self.data["clock_hz"] = 10000000000
        self.data["counter_bits"] = 15
        self.counters = [x.replace("65000", "25000") for x in self.counters]
        with self.assertRaisesRegex(ValueError, "wraps"):
            self.run_case()

    def test_missing_gate(self):
        self.counters.pop(5)
        with self.assertRaisesRegex(ValueError, "missing"):
            self.run_case()

    def test_cross_capture(self):
        self.power[5] = self.power[5].replace("fixture", "different")
        with self.assertRaisesRegex(ValueError, "capture"):
            self.run_case()

    def test_negative_and_nonfinite(self):
        for amp in ("nan", "-0.1", "inf"):
            self.power[1] = "fixture,0,2," + amp
            with self.assertRaisesRegex(ValueError, "rail"):
                self.run_case()

    def test_gap(self):
        self.power.pop(3)
        with self.assertRaisesRegex(ValueError, "gap"):
            self.run_case()

    def test_unbracketed(self):
        self.power.pop(1)
        with self.assertRaisesRegex(ValueError, "bracket"):
            self.run_case()

    def test_wrong_firmware_result(self):
        self.counters[1] = self.counters[1].rsplit(",", 1)[0] + ",wrong"
        with self.assertRaisesRegex(ValueError, "event mismatch"):
            self.run_case()

    def test_flatline_pulse(self):
        self.power[1:13] = [s.replace(",2,0.002", ",2,0") for s in self.power[1:13]]
        with self.assertRaisesRegex(ValueError, "flat zero"):
            self.run_case()

    def test_duplicate_metadata(self):
        self.meta.write_text('{"clock_hz":200000000,"clock_hz":1}')
        with self.assertRaisesRegex(ValueError, "duplicate"):
            analyze.board(self.meta, self.count, self.rail)

    def test_missing_tail(self):
        self.counters.pop()
        with self.assertRaisesRegex(ValueError, "incomplete capture"):
            self.run_case()

    def test_missing_calibration(self):
        del self.data["calibration"]
        with self.assertRaisesRegex(ValueError, "calibration"):
            self.run_case()


class Host(unittest.TestCase):
    def test_actual_replay(self):
        ref = json.loads((HERE / "results.json").read_text())
        run = analyze.host()
        self.assertEqual(ref["host"]["digests"], run["host"]["digests"])
        self.assertEqual(ref["sha256"], run["sha256"])
        self.assertEqual(ref["host"]["bins"], 48)
        self.assertEqual(run["board"]["flag"], "GAP")
        self.assertIsNone(run["board"]["power_mw"])
        self.assertIsNone(run["board"]["energy_uj_per_bin"])
        self.assertIsNone(run["board"]["cycles_per_bin"])
        for report in (ref, run):
            h = report["host"]
            times = sorted(h["elapsed_us"])
            self.assertEqual(h["misses"], sum(x > 15000 for x in times))
            self.assertEqual(h["p95_us"], times[45])
            self.assertEqual(h["max_us"], times[-1])
            self.assertGreater(times[0], 0)


if __name__ == "__main__":
    unittest.main()
