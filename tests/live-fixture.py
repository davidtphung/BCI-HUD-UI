"""Write a disposable, explicitly generated Ganglion Live training take for tests."""
import json
import math
from pathlib import Path
import sys


def practice():
    rows, cues = [], []
    for rnd, order in enumerate([[1, 2, 4, 8], [4, 1, 8, 2], [8, 4, 2, 1]], 1):
        for mask in order:
            trial = len(cues)//2 + 1
            for target in (0, mask):
                start = len(rows)
                cues.append(dict(round=rnd, trial=trial, start=start, end=start+400,
                                 presented_ms=start*5+12, target_mask=target))
                for k in range(400):
                    t = len(rows)
                    wave = [math.sin(t*.92+i) * (85 if (target & 1 << i and k > 40) else 3)
                            for i in range(4)]
                    # Deliberately uninformative detection history. Only cues label windows.
                    rows.append(dict(ch=wave, t_ms=t*5, received_ms=t*5, voices=0))
    return dict(schema="telepathy-ganglion-live/1", source="Practice", board_id=None,
                scripted=True, id="practice-fixture", mode="solo", status="complete",
                sample_rate_hz=200, notch_hz=60, unit="µV", samples=rows, cues=cues,
                excluded_trials=[], channels=["CH1", "CH2", "CH3", "CH4"])


if __name__ == "__main__":
    with Path(sys.argv[1]).open("x", encoding="utf-8") as target:
        json.dump(practice(), target)
