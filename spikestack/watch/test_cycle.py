"""Offline tests of the controller and real reviewed deterministic result contract."""

import copy
import fcntl
import json
import os
import sys
import tempfile
import unittest
from datetime import UTC, datetime, timedelta
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cycle


class CycleTest(unittest.TestCase):
    def setUp(self):
        self.store = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.utc = datetime(2026, 12, 30, tzinfo=UTC)
        self.report = json.loads(cycle.REFERENCE.read_bytes())
        self.replay = self.enterContext(patch.object(cycle, "replay", return_value=self.report))

    def run_watch(self, weeks=1, online=False):
        return cycle.schedule(
            self.store, weeks, online, clock=lambda: self.utc,
            sleep=self.sleep, emit=lambda msg: None,
        )

    def sleep(self, delay):
        self.assertTrue(0 < delay <= 30)
        self.utc += timedelta(days=7)

    def test_pinned_baseline_and_wall_time(self):
        baseline = cycle.baseline(cycle.snapshot())
        for row in self.report["runs"]:
            row["transport"]["host_ms"]["pack"] += 2
            row["sorting"]["online"]["us_per_event"] += 5
            row["cursor"]["frozen"]["decision_ms_p95"] += 8
        self.report["summary"]["sorting.static.us_per_event"]["mean"] += 99
        self.assertEqual(baseline, cycle.normalize(self.report))
        self.report["runs"][0]["cursor"]["adaptive"]["total_seconds"] += 0.015
        self.assertNotEqual(baseline, cycle.normalize(self.report))

    def test_missing_seed_or_new_fields(self):
        baseline = cycle.baseline(cycle.snapshot())
        changed = copy.deepcopy(self.report)
        changed["runs"][4]["transport"]["host_ms"]["new_metric"] = 5
        self.assertNotEqual(baseline, cycle.normalize(changed))
        self.report["runs"].pop()
        with self.assertRaises(ValueError):
            cycle.normalize(self.report)

    def test_single_seed_failure_blocks_future_runs(self):
        self.report["runs"][-1]["sorting"]["offline"]["sorted_hits"] += 1
        self.assertEqual(self.run_watch(weeks=4), 1)
        receipt = json.loads((self.store / "cycle-0001.json").read_bytes())
        self.assertEqual(receipt["failed_stage"], "compare")
        checks = receipt["regression"]["per_seed"]
        self.assertEqual([r["seed"] for r in checks if r["actual"] != r["expected"]], [55])
        with self.assertRaises(ValueError):
            self.run_watch()
        self.replay.assert_called_once()

    def test_repeat_budget_and_rollback(self):
        self.assertEqual(self.run_watch(4), 0)
        rows = cycle.history(self.store, False)
        self.assertEqual(len(rows), 4)
        self.assertTrue(all(r["changes_applied"] == 0 and r["proposal"]["rollback"] for r in rows))
        self.assertEqual(rows[3]["previous"], rows[2]["sha256"])
        self.assertEqual(self.run_watch(4), 0)
        self.assertEqual(self.replay.call_count, 4)
        with self.assertRaises(ValueError):
            self.run_watch(5)

    def test_links_lock_and_interrupt(self):
        fd = os.open(self.store, os.O_DIRECTORY)
        try:
            fcntl.flock(fd, fcntl.LOCK_EX)
            with self.assertRaises(BlockingIOError):
                self.run_watch()
        finally:
            os.close(fd)
        hold = self.store / "cycle-0001.json"
        hold.touch()
        with self.assertRaises(ValueError):
            self.run_watch()
        self.assertEqual(hold.read_bytes(), b"")
        self.replay.assert_not_called()

    def test_stop_before_network_or_replay(self):
        (self.store / "STOP").touch()
        with patch.object(cycle.review, "review") as read:
            self.assertEqual(self.run_watch(4, True), 0)
            read.assert_not_called()
            self.replay.assert_not_called()

    def test_source_reuse_and_tamper(self):
        source, _ = cycle.review.review(self.store, online=False, clock=lambda: self.utc)
        for row in source["sources"]:
            row.update(status="MATCH", head=row["reviewed"])
        source.update(status="CHECKED", requests=6, review=[])
        source["sha256"] = cycle.review.digest(source)
        path = self.store / (source["week"] + ".json")
        path.write_text(json.dumps(source))
        with patch.object(cycle.review, "build_opener", side_effect=AssertionError):
            self.assertEqual(self.run_watch(online=True), 0)
        info = cycle.history(self.store, True)[0]["source"]
        self.assertTrue(info["reused"])
        self.assertEqual(info["requests"], 0)
        path.write_text("{}")
        with self.assertRaises(ValueError):
            self.run_watch(online=True)

    def test_pin_change_aborts_before_network(self):
        files = cycle.snapshot()
        files["control.py"] += b"\n"
        with patch.object(cycle, "snapshot", return_value=files), patch.object(cycle.review, "review") as read:
            self.assertEqual(self.run_watch(online=True), 1)
            read.assert_not_called()
            self.replay.assert_not_called()

    def test_receipt_tamper(self):
        self.run_watch()
        path = self.store / "cycle-0001.json"
        path.write_bytes(path.read_bytes().replace(b"PASSED", b"HALTED"))
        with self.assertRaises(ValueError):
            self.run_watch(4)
        self.replay.assert_called_once()


if __name__ == "__main__":
    unittest.main()
