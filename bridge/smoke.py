import json
import math
from websockets.exceptions import InvalidStatus
from websockets.sync.client import connect

url = "ws://127.0.0.1:8765"
for origin in (None, "https://untrusted.invalid", "http://localhost:9999"):
    try:
        with connect(url, origin=origin, proxy=None):
            raise AssertionError(f"Unexpectedly accepted {origin=}")
    except InvalidStatus as exc:
        assert exc.response.status_code == 403

with connect(url, origin="http://localhost:5173", proxy=None) as ws:
    data = []
    while len(data) < 200:
        data.extend(json.loads(ws.recv(timeout=3)))
    assert all(len(p['ch']) == 4 and all(map(math.isfinite,p['ch'])) for p in data)
    assert data[199]['t_ms'] - data[0]['t_ms'] == 995
    assert len({p['ch'][0] for p in data}) > 10
    print("200 sequential frames, 4 varying channels,", data[0]['board'])
