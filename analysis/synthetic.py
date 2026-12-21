"""Build a deterministic synthetic playback file. No participant data."""
import json
import math
import random
from pathlib import Path

def recording(seconds=10):
    rng = random.Random(2026)
    for i in range(200 * seconds):
        t = i / 200
        pulse = i % 300 == 220
        samples = [8 * math.sin(2 * math.pi * (9 + c) * t) + rng.gauss(0, 1.5)
                   for c in range(4)]
        if 200 <= i % 300 < 230:
            samples[0] += 55 * math.sin(2 * math.pi * 32 * t)
        yield dict(t_ms=i * 5, x=.5+.3*math.sin(2*t), y=.5+.25*math.cos(2*t),
                   intent_energy=float(pulse), commit_pulse=pulse, packet_dropped=False,
                   trigger_state="commit" if pulse else None, source="Playback", ch=samples,
                   confidence=.8, latencyMs=0, noiseLevel=1.5)

if __name__ == "__main__":
    data = {"synthetic": True, "runs": [{"complete": True, "frames": list(recording())}]}
    Path("synthetic.json").write_text(json.dumps(data))
