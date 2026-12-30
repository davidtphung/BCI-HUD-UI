"""Once per ISO week, compare reviewed source pins to public GitHub commit IDs.

Dry-run by default. No credentials, redirects, downloads of recordings or source
files, automated adoption or publication. An interrupted check remains reserved.
"""

from __future__ import annotations

import argparse
import hashlib
from http.client import HTTPException
import json
import os
import re
import sys
import time
from datetime import UTC, datetime
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import HTTPRedirectHandler, Request, build_opener

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "docs" / "sources.json"
# The registry supplies only a baseline. It cannot introduce a network target.
REPOS = {
    "maze-138": "dandisets/000138",
    "catnip-reaches": "catniplab/latent_dynamics_workshop",
    "nlb-tools": "neurallatents/nlb_tools",
    "mearec": "SpikeInterface/MEArec",
    "si-match": "SpikeInterface/spikeinterface",
    "ubm-readme": "facebookresearch/universal-brain",
}
SHA = re.compile(r"[0-9a-f]{40}")
LIMIT = 6


def plan(raw):
    records = json.loads(raw)
    if records["schema"] != "spikestack.sources/1" or len(REPOS) > LIMIT:
        raise ValueError("unreviewed configuration")
    entries = []
    for key, repo in REPOS.items():
        item, = [s for s in records["sources"] if s["id"] == key]
        pin = item["version"]
        if not (
            item["status"] in ("READ", "VERIFIED_BYTES")
            and SHA.fullmatch(pin)
            and re.fullmatch("[0-9a-f]{64}", item["sha256"])
            and item["url"].startswith((
                f"https://raw.githubusercontent.com/{repo}/{pin}/",
                f"https://github.com/{repo}/blob/{pin}/",
            ))
        ):
            raise ValueError(f"invalid source for {key}")
        entries.append(dict(id=key, repo=repo, reviewed=pin))
    return entries


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def observe(repo, client):
    if repo not in REPOS.values():
        raise ValueError("unapproved repository")
    req = Request(
        f"https://api.github.com/repos/{repo}/commits/HEAD",
        headers={
            "Accept": "application/vnd.github.sha",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "SpikeStack-watch/0.1",
        },
    )
    with client.open(req, timeout=10) as reply:
        value = reply.read(65)
        if reply.status != 200 or len(value) > 64:
            raise ValueError("invalid response")
        head = value.decode("ascii").strip()
        if not SHA.fullmatch(head):
            raise ValueError("invalid commit ID")
        left = reply.headers.get("X-RateLimit-Remaining", "")
        pause = left.isdigit() and int(left) <= 3 or "Retry-After" in reply.headers
        return head, pause


def compare(entries, client, wait):
    count = 0
    stop = None
    for row in entries:
        if stop:
            row["status"] = "SKIPPED"
            continue
        if count:
            wait(1)
        count += 1
        try:
            head, pause = observe(row["repo"], client)
            row.update(head=head, status="MATCH" if head == row["reviewed"] else "REVIEW_HEAD")
            if pause:
                stop = "RATE_RESERVE"
        except HTTPError as exc:
            stop = f"HTTP_{exc.code}"
            exc.close()
            row["status"] = "UNRESOLVED"
        except (ValueError, OSError, HTTPException):
            stop = "TRANSPORT_OR_RESPONSE"
            row["status"] = "UNRESOLVED"
    return count, stop


def digest(report):
    return hashlib.sha256(json.dumps(report, sort_keys=True).encode()).hexdigest()


def review(store, *, online=False, clock=lambda: datetime.now(UTC), client=None, wait=time.sleep):
    raw = REGISTRY.read_bytes()
    entries = plan(raw)
    now = clock().astimezone(UTC)
    week = now.strftime("%G-W%V")
    context = dict(
        schema="spikestack.weekly/1",
        week=week,
        registry_sha256=hashlib.sha256(raw).hexdigest(),
        sources=entries,
    )
    if not online:
        return dict(**context, status="DRY_RUN", requests=0), False

    if not store or store.resolve().is_relative_to(ROOT) or store.is_symlink():
        raise ValueError("use a private store outside SpikeStack")
    store.mkdir(mode=0o700, exist_ok=True, parents=True)
    if store.stat().st_uid != os.getuid() or store.stat().st_mode & 0o077:
        raise ValueError("store must be owner-only")
    path = store / f"{week}.json"
    if path.is_symlink():
        raise ValueError("linked receipt")
    if path.exists():
        if not path.is_file() or path.stat().st_size > 16384:
            raise ValueError("invalid receipt")
        prior = json.loads(path.read_bytes())
        witness = prior.pop("sha256")
        if (
            witness != digest(prior)
            or any(prior[k] != context[k] for k in ("registry_sha256", "schema", "week"))
            or [{k: row[k] for k in ("repo", "id", "reviewed")} for row in prior["sources"]] != entries
        ):
            raise ValueError("receipt or registry changed during this week")
        return dict(**prior, sha256=witness), True

    # Exclusive creation reserves the week before network traffic. A truncated
    # file requires review instead of silently retrying a partially spent budget.
    with path.open("x", encoding="utf8") as out:
        count, stop = compare(entries, client or build_opener(NoRedirect()), wait)
        report = dict(
            **context, started=now.isoformat(), finished=clock().astimezone(UTC).isoformat(),
            status="HALTED" if stop else "CHECKED", reason=stop, requests=count,
            review=[s["id"] for s in entries if s["status"] == "REVIEW_HEAD"],
        )
        report["sha256"] = digest(report)
        json.dump(report, out, indent=2)
        out.write("\n")
        out.flush()
        os.fsync(out.fileno())
    return report, False


def main():
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("--store", type=Path)
    parser.add_argument("--online", action="store_true")
    args = parser.parse_args()
    try:
        record, reused = review(args.store, online=args.online)
    except (OSError, ValueError, KeyError, TypeError):
        sys.exit("Review halted. Check the registry, permissions and reserved weekly receipt.")
    print(json.dumps(dict(receipt=record, reused=reused, requests_this_run=0 if reused else record["requests"])))
    return 1 if record["status"] == "HALTED" else 0


if __name__ == "__main__":
    sys.exit(main())
