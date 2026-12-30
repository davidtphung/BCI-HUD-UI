"""Unassisted review supplement. Only calibration headings label reference rows."""
import json
from pathlib import Path
import sys

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from study import CALIBRATION, EVALUATION, record


def references():
    totals = np.zeros((8, 16), dtype=np.int64)
    n = np.zeros(8, dtype=np.int64)
    for seed in CALIBRATION:
        counts, _, target, *_ = record(seed)
        np.add.at(totals, target[:80], counts[:80].sum(1))
        np.add.at(n, target[:80], 1)
    if not np.all(n == 100):
        raise ValueError('reference support changed')
    return (totals / n[:, None]).tolist()


def profiles():
    ref = references()
    seed = EVALUATION.start
    counts, _, _, cue, *_ = record(seed)
    order = np.random.default_rng([seed, 2]).permutation(80)
    items = json.loads((HERE/'blind.json').read_bytes())['items']
    table = {}
    for i, row in zip(order, items, strict=True):
        if row['cue'] != cue[i]:
            raise ValueError('packet order changed')
        table[row['trial_id']] = counts[i].sum(0).tolist()
    return dict(schema='spikestack.profiles/1', flag='SIMULATED',
                columns=[f'CH{ch:02}{u}' for ch in range(1, 9) for u in ('A','B')],
                duration_ms=240, calibration_trials_per_heading=100,
                trial_counts=table, references=ref)


if __name__ == '__main__':
    print(json.dumps(profiles(), allow_nan=False, separators=(',', ':')))
