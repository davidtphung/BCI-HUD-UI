"""Offline tests for the weekly watcher. No live service or account."""

import io
import json
import sys
import tempfile
import unittest
from datetime import UTC, datetime, timedelta
from pathlib import Path
from urllib.error import HTTPError

sys.path.insert(0, str(Path(__file__).resolve().parent))
import review


class Response(io.BytesIO):
    status = 200

    def __init__(self, data, headers=None):
        super().__init__(data)
        self.headers = headers or {}


class Stub:
    def __init__(self, first=None):
        self.requests = []
        self.first = first

    def open(self, request, timeout):
        self.requests.append(request)
        if len(self.requests) == 1 and self.first is not None:
            if isinstance(self.first, Exception):
                raise self.first
            return self.first
        repo = request.full_url.split("/repos/")[1].split("/commits/")[0]
        key = next(x for x in review.plan(review.REGISTRY.read_bytes()) if x["repo"] == repo)
        return Response(key["reviewed"].encode("ascii"))


class ReviewTest(unittest.TestCase):
    def setUp(self):
        self.store = Path(self.enterContext(tempfile.TemporaryDirectory())) / "checks"
        self.client = Stub()
        self.utc = datetime(2026, 12, 31, tzinfo=UTC)
        self.wait = []

    def run_week(self):
        return review.review(
            self.store, online=True, client=self.client,
            clock=lambda: self.utc, wait=self.wait.append,
        )

    def test_dry_run(self):
        report, used = review.review(self.store, client=self.client)
        self.assertEqual((report["status"], used), ("DRY_RUN", False))
        self.assertFalse(self.client.requests)
        self.assertFalse(self.store.exists())

    def test_approved_commits_and_week_boundary(self):
        self.client.first = Response(b"0" * 40)
        report, used = self.run_week()
        self.assertFalse(used)
        self.assertEqual(report["review"], ["maze-138"])
        self.assertEqual(report["status"], "CHECKED")
        self.assertEqual(self.wait, [1] * 5)
        self.assertEqual(len(self.client.requests), 6)
        for request in self.client.requests:
            self.assertEqual(request.get_method(), "GET")
            self.assertEqual(request.host, "api.github.com")
            self.assertTrue(request.full_url.endswith("/commits/HEAD"))
            self.assertFalse(request.has_header("Authorization"))
        path = self.store / "2026-W53.json"
        original = path.read_bytes()
        self.utc += timedelta(days=1)
        self.assertEqual(self.run_week(), (report, True))
        self.assertEqual(len(self.client.requests), 6)
        self.utc += timedelta(days=3)
        later, used = self.run_week()
        self.assertFalse(used)
        self.assertEqual(later["week"], "2027-W01")
        self.assertEqual(path.read_bytes(), original)
        self.assertEqual(len(self.client.requests), 12)

    def test_rate_budget(self):
        self.client.first = Response(b"0" * 40, {"X-RateLimit-Remaining": "3"})
        row, _ = self.run_week()
        self.assertEqual(row["reason"], "RATE_RESERVE")
        self.assertEqual([r["status"] for r in row["sources"]][1:], ["SKIPPED"] * 5)
        self.assertEqual(len(self.client.requests), 1)

    def test_no_retry_after_error(self):
        self.client.first = HTTPError("https://api.github.com/", 429, "limit", {}, None)
        row, _ = self.run_week()
        self.assertEqual(row["reason"], "HTTP_429")
        self.assertEqual(row["status"], "HALTED")
        self.assertEqual(self.run_week(), (row, True))
        self.assertEqual(len(self.client.requests), 1)

    def test_reject_malformed(self):
        self.client.first = Response(b"a" * 40 + b"\n" * 25)
        row, _ = self.run_week()
        self.assertEqual(row["status"], "HALTED")
        self.assertEqual(row["sources"][0]["status"], "UNRESOLVED")
        self.assertFalse(row["review"])

    def test_tamper_or_interrupt(self):
        self.run_week()
        path = self.store / "2026-W53.json"
        row = json.loads(path.read_text())
        row["review"] = ["forged"]
        path.write_text(json.dumps(row))
        with self.assertRaises(ValueError):
            self.run_week()
        path.write_text("")
        with self.assertRaises(ValueError):
            self.run_week()
        self.assertEqual(len(self.client.requests), 6)

    def test_unreviewed_source(self):
        registry = json.loads(review.REGISTRY.read_bytes())
        target = next(row for row in registry["sources"] if row["id"] == "nlb-tools")
        target["url"] = target["url"].replace("githubusercontent.com", "example.org")
        with self.assertRaises(ValueError):
            review.plan(json.dumps(registry))
        with self.assertRaises(ValueError):
            review.observe("example/outsider", self.client)
        self.assertFalse(self.client.requests)

    def test_redirect_denied_and_unsafe_store(self):
        self.assertIsNone(review.NoRedirect().redirect_request())
        self.store.mkdir(mode=0o700)
        self.store.chmod(0o755)
        with self.assertRaises(ValueError):
            self.run_week()
        self.assertFalse(self.client.requests)


if __name__ == "__main__":
    unittest.main()
