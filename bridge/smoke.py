import argparse
import json
import math
from websockets.exceptions import InvalidStatus
from websockets.sync.client import connect

url = "ws://127.0.0.1:8765"
parser = argparse.ArgumentParser()
parser.add_argument("--studio", action="store_true")
local, studio = "http://localhost:5173", "https://linked.davidtphung.com"
allowed, rejected = (studio, local) if parser.parse_args().studio else (local, studio)
for origin in (None, "https://untrusted.invalid", "http://localhost:9999",
               "http://linked.davidtphung.com", rejected):
    try:
        with connect(url, origin=origin, proxy=None):
            raise AssertionError(f"Unexpectedly accepted {origin=}")
    except InvalidStatus as exc:
        assert exc.response.status_code == 403

with connect(url, origin=allowed, proxy=None) as ws:
    data = []
    while len(data) < 200:
        data.extend(json.loads(ws.recv(timeout=3)))
    assert all(len(p['ch']) == 4 and all(map(math.isfinite,p['ch'])) for p in data)
    assert data[199]['t_ms'] - data[0]['t_ms'] == 995
    assert all(p['hz'] == 200 and isinstance(p['packet'], int)
               and math.isfinite(p['brainflow_ms']) for p in data)
    assert all(p['board_id'] in (1, 46) if p['board'] == 'Ganglion'
               else p['board'] == 'Synthetic' and p['board_id'] == -1 for p in data)
    assert all(b['t_ms'] - a['t_ms'] == 5 for a, b in zip(data, data[1:]))
    assert len({p['ch'][0] for p in data}) > 10
    print("200 sequential frames, 4 varying channels,", data[0]['board'])
