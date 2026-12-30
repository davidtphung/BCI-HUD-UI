"""Linux offline checks. The end-to-end test executes one real isolated pulse."""
from datetime import UTC, datetime
import fcntl
import json
import math
import os
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parent))
import pulse


def fast(files, store, event):
    event['wireless'] = {'at_32': {'events': {'r2': .4}, 'counts': {'r2': .9}}}
    event['host'] = {'misses': 0}


class PulseChecks(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.store = Path(folder.name).resolve()
        self.now = datetime(2026, 1, 1, tzinfo=UTC)

    def execute(self, n=1, sleep=None):
        def delay(seconds):
            self.assertLessEqual(seconds, 15)
            self.now += pulse.DAY
        return pulse.schedule(self.store, n, lambda: self.now, sleep or delay, lambda _: None)

    def test_integrated(self):
        before = pulse.snapshot()
        self.assertEqual(self.execute(), 0)
        row, = pulse.history(self.store)
        self.assertEqual((row['status'], row['changes_applied']), ('PASSED', 0))
        self.assertEqual(row['host']['board'], 'GAP')
        self.assertEqual(row['wireless']['excluded_zero_based'], [[7]] * 5)
        self.assertEqual(row['wireless']['node_settings'], 54)
        self.assertEqual([p.name for p in self.store.iterdir()], ['pulse-0001.json'])
        self.assertEqual(before, pulse.snapshot())

    def test_resume_stop_and_finish_interval(self):
        def slow(files, store, event):
            fast(files, store, event)
            self.now += pulse.timedelta(seconds=25)
        with patch.object(pulse, 'replay', slow):
            self.assertEqual(self.execute(), 0)
            self.assertEqual(self.execute(), 0)
            self.assertEqual(self.execute(2, lambda _: (self.store/'STOP').touch()), 0)
            self.assertEqual(len(pulse.history(self.store)), 1)
            (self.store/'STOP').unlink()
            self.assertEqual(self.execute(2), 0)
        a, b = pulse.history(self.store)
        self.assertEqual(pulse.stamp(b['started']) - pulse.stamp(a['finished']), pulse.DAY)
        self.assertEqual(a['sha256'], b['previous'])

    def test_pin_failure_before_execution_and_interrupted_record(self):
        with patch.object(pulse, 'PIN', 'bad'), patch.object(pulse, 'replay') as fake:
            self.assertEqual(self.execute(), 1)
            fake.assert_not_called()
        path = self.store/'pulse-0001.json'
        self.assertEqual(json.loads(path.read_text())['stage'], 'inputs')
        with self.assertRaises(ValueError):
            self.execute()
        path.write_text('')
        with self.assertRaises(ValueError):
            self.execute()

    def test_guard_and_changed_history(self):
        with patch.object(pulse, 'snapshot', side_effect=[{'a': b'1'}, {'a': b'2'}]), \
                patch.object(pulse, 'replay', fast):
            self.assertEqual(self.execute(), 1)
        row = json.loads((self.store/'pulse-0001.json').read_bytes())
        self.assertEqual((row['stage'],row['status']), ('guard','HALTED'))

    def test_damage_and_fork(self):
        with patch.object(pulse, 'replay', fast):
            self.execute(2)
        path = self.store/'pulse-0002.json'
        row = json.loads(path.read_bytes())
        row['previous'] = None
        path.write_text(json.dumps(row))
        with self.assertRaisesRegex(ValueError, 'receipt mismatch'):
            self.execute(2)
        del row['sha256']
        row['sha256'] = pulse.digest(row)
        path.write_text(json.dumps(row))
        with self.assertRaisesRegex(ValueError, 'broken chain'):
            self.execute(2)

    def test_store_access_boundaries(self):
        for n in (0, 29):
            with self.assertRaises(ValueError):
                self.execute(n)
        with self.assertRaises(ValueError):
            pulse.schedule(pulse.ROOT)
        fd = os.open(self.store, os.O_DIRECTORY)
        self.addCleanup(os.close, fd)
        fcntl.flock(fd, fcntl.LOCK_EX)
        with self.assertRaises(BlockingIOError):
            self.execute()
        self.store.chmod(0o755)
        with self.assertRaisesRegex(ValueError, 'private store'):
            self.execute()

    def test_portability_only_for_float_roundoff(self):
        self.assertTrue(pulse.same({'a':[.1]}, {'a':[.1+1e-12]}))
        for value in (math.nan, math.inf, .1001, True):
            self.assertFalse(pulse.same(.1, value))
        self.assertFalse(pulse.same([1], [True]))
        self.assertFalse(pulse.same({'a':1}, {'b':1}))

    def test_probe_digest_and_misses(self):
        ref = json.loads((pulse.ROOT/'instrument/results.json').read_bytes())
        got = json.loads(json.dumps(ref))
        pulse.host_result(got,ref)
        got['host']['digests'][0] = 'unexpected'
        with self.assertRaisesRegex(ValueError, 'probe mismatch'):
            pulse.host_result(got,ref)
        row = {}
        fast(None,None,row)
        row['host']['misses'] = 1
        self.assertIn('1/48', pulse.proposal(row)['basis'])


if __name__ == '__main__':
    unittest.main()
