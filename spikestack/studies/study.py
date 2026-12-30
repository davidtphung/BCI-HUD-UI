"""Synthetic studies. Run with -IB and --write to regenerate study artifacts."""
import argparse
import hashlib
import json
from pathlib import Path
import sys

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import control
import sim
import sorter

PLAN = '2083459fd5d64534ca4a3afd6457607b29bd6879a82fbbccc5d73f68b4bc8bf6'
CALIBRATION = range(301, 311)
EVALUATION = range(401, 411)
CUTS = [10, 20, 30, 40, 50, 65, 90]
DRAW = np.random.default_rng(751).integers(len(EVALUATION), size=(20_000, len(EVALUATION)))
ARMS = ('frozen', 'user', 'decoder', 'both')
CONDITIONS = {'baseline': (False, 0), 'dropout': (True, 0), 'delay': (False, 6), 'stress': (True, 6)}


def perturb(labels, seed, n, stream):
    rng = np.random.default_rng([seed, stream])
    copy = labels.copy()
    selected = rng.choice(len(copy), n, replace=False)
    copy[selected] = (labels[selected] + rng.choice([-1, 1], n)) % 8
    return copy


def record(seed):
    s = sim.simulate(seed)
    events = sim.extract(s.raw)
    _, usable, _, keep = sim.quality(s.raw, events)
    unit, _, _ = sorter.sort(events[keep], 'online', usable)
    counts = control.bin_events(events[keep], unit)
    # Fixture generation. The original broad flips are never used.
    cue = perturb(s.target[:80], seed, 12, 1)
    old, forecast = control.audit(counts[:80], cue)
    theta = np.arctan2(forecast[:, 1], forecast[:, 0])
    angle = abs((np.degrees(theta) - 45 * cue + 180) % 360 - 180)
    return counts, usable, s.target, cue, old, forecast, angle


def calibrate():
    total = np.zeros(len(CUTS) + 1, int)
    wrong = total.copy()
    for seed in CALIBRATION:
        _, _, target, cue, _, _, angle = record(seed)
        bins = np.digitize(angle, CUTS)
        total += np.bincount(bins, minlength=len(total))
        wrong += np.bincount(bins[cue != target[:80]], minlength=len(total))
    return total, wrong, (wrong + 1) / (total + 2)


def packet(seed, cue, forecast, angle, prob, target):
    # Pseudonyms and randomized rows hide time order. Truth never enters items.
    items, answers = [], {}
    order = np.random.default_rng([seed, 2]).permutation(len(cue))
    for serial, i in enumerate(order, start=1):
        name = f'Q{serial:03}'
        items.append(dict(trial_id=name, cue=int(cue[i]), forecast=forecast[i].tolist(),
                          disagreement_deg=float(angle[i]), confidence=float(prob[i]),
                          flagged=bool(prob[i] >= .5)))
        answers[name] = dict(target=int(target[i]), wrong=bool(target[i] != cue[i]))
    return (dict(schema='spikestack.blind/1', flag='SIMULATED', items=items),
            dict(schema='spikestack.key/1', flag='SIMULATED', answers=answers))


def interval(x):
    return np.quantile(np.asarray(x)[DRAW].mean(1), [.025, .975]).tolist()


def summary(x):
    return dict(mean=float(np.mean(x)), sd=float(np.std(x, ddof=1)), ci95=interval(x))


def cue_metrics(truth, prob, legacy, prior):
    def flags(pred):
        tp = int(np.sum(pred & truth))
        return dict(flagged=int(pred.sum()), tp=tp,
                    precision=tp/int(pred.sum()) if pred.any() else None,
                    recall=tp/int(truth.sum()) if truth.any() else None)
    bins = np.minimum((prob * 5).astype(int), 4)
    table, ece = [], 0.
    for i in range(5):
        use = bins == i
        row = dict(n=int(use.sum()), mean_p=None, observed=None)
        if use.any():
            row.update(mean_p=float(prob[use].mean()), observed=float(truth[use].mean()))
            ece += use.mean() * abs(row['mean_p'] - row['observed'])
        table.append(row)
    brier = ((prob - truth)**2).mean(1)
    baseline = ((prior - truth)**2).mean(1)
    return dict(n=truth.size, wrong=int(truth.sum()), **flags(prob >= .5),
                **{'legacy_' + k: v for k, v in flags(legacy).items()},
                brier=float(brier.mean()), prior_brier=float(baseline.mean()),
                brier_minus_prior=summary(brier-baseline), ece=float(ece), reliability=table)


def dropout(counts, usable, seed):
    active = np.flatnonzero(np.repeat(usable, 2))
    removed = np.random.default_rng([seed, 3]).choice(active, 4, replace=False)
    copy = counts.copy()
    copy[sim.DAY:, :, removed] = 0
    return copy, removed


def alignment(seed, counts, model, target):
    estimate = control.predict(counts.sum(1), model)
    labels = target[sim.ADAPT]
    noisy = perturb(labels, seed, 2, 4)
    y = sim.DIRECTIONS[target[sim.SHIFT]]
    shifted = estimate[sim.SHIFT]
    scores = dict(frozen=control.r2(y, shifted))
    for name, cue in [('clean', labels), ('noisy', noisy)]:
        rotation = control.align(estimate[sim.ADAPT], sim.DIRECTIONS[cue])
        scores[name] = control.r2(y, shifted @ rotation)
    return scores


def cursor(seed, counts, model, target, lag, arm):
    """Mirror control.cursor, delaying the position and end-of-trial error samples."""
    rng = np.random.default_rng(seed + 733)
    pool = [counts[sim.SHIFT][target[sim.SHIFT] == d].reshape(-1, 2 * sim.CH)
            for d in range(8)]
    goals = np.concatenate([rng.permutation(8) for _ in range(4)])
    draws = rng.random((len(goals), 120))
    user, gain = 0., 0.
    hits = elapsed = 0
    for d, samples in zip(goals, draws):
        goal = sim.DIRECTIONS[d]
        path = [np.zeros(2)]
        filtered = np.zeros(2 * sim.CH)
        errors = []
        c, s = np.cos(gain), np.sin(gain)
        rot = np.array([[c, s], [-s, c]])
        for j, z in enumerate(samples):
            rem = goal - path[max(j-lag, 0)]
            theta = np.arctan2(rem[1], rem[0])
            bank = pool[int(round((theta + user)*4/np.pi)) % 8]
            filtered = .8 * filtered + .2 * bank[int(len(bank)*z)]
            cmd = control.predict(sim.STEPS * filtered, model) @ rot
            if 6 <= j < 16:
                errors.append(np.angle(np.exp(1j * (theta - np.arctan2(cmd[1], cmd[0])))))
            path.append(path[-1] + .043 * cmd / max(.6, np.linalg.norm(cmd)))
            if np.linalg.norm(path[-1] - goal) <= .16:
                hits += 1
                break
        elapsed += j + 1
        # Use only errors from steps 6..15 available at trial end.
        available = errors[:max(0, j + 1 - lag - 6)]
        change = float(np.clip(np.median(available), -.6, .6)) if available else 0.
        if arm in ('decoder', 'both'):
            gain = float(np.clip(gain + .22 * change, -1.2, 1.2))
        if arm in ('user', 'both'):
            user = float(np.clip(user + .08 * change, -.6, .6))
    return hits, hits * np.log2(1 + 1/.32) / (elapsed * .015)


def session(seed, counts, usable, target, cue, flags):
    model = control.fit(counts[:80][~flags].sum(1), sim.DIRECTIONS[cue[~flags]])
    dropped, removed = dropout(counts, usable, seed)
    scores = alignment(seed, dropped, model, target)
    rows = {}
    for name, (loss, lag) in CONDITIONS.items():
        history = dropped if loss else counts
        rows[name] = {arm: cursor(seed, history, model, target, lag, arm) for arm in ARMS}
    for arm in ('frozen', 'both'):
        reference, _ = control.cursor(seed, counts, model, target, arm == 'both')
        np.testing.assert_allclose(rows['baseline'][arm], [reference['hits'], reference['bits_s']],
                                   rtol=0, atol=1e-12)
    return dict(seed=seed, removed=removed.tolist(), cursor=rows, direction_r2=scores)


def cursor_metrics(rows):
    out = {}
    for condition in CONDITIONS:
        out[condition] = {}
        for arm in ARMS:
            hits, rate = np.array([s['cursor'][condition][arm] for s in rows]).T
            out[condition][arm] = dict(bits_s=float(rate.mean()), sd=float(rate.std(ddof=1)),
                                       ci95=interval(rate), hits=int(hits.sum()), attempts=32*len(rows))
    for arm in ARMS[1:]:
        out[arm + '_minus_frozen_stress'] = summary(
            [s['cursor']['stress'][arm][1] - s['cursor']['stress']['frozen'][1] for s in rows])
    return out


def run():
    if hashlib.sha256((HERE/'plan.md').read_bytes()).hexdigest() != PLAN:
        raise ValueError('plan changed')
    if set(CALIBRATION) & set(EVALUATION) or (sim.N_TRAIN, sim.DAY, sim.N) != (80, 104, 136):
        raise ValueError('check splits')
    total, wrong, confidence = calibrate()
    truth, prob, legacy, rows = [], [], [], []
    for seed in EVALUATION:
        counts, usable, target, cue, old, forecast, angle = record(seed)
        p = confidence[np.digitize(angle, CUTS)]
        if seed == EVALUATION.start:
            blind, key = packet(seed, cue, forecast, angle, p, target[:80])
        rows.append(session(seed, counts, usable, target, cue, p >= .5))
        truth.append(cue != target[:80])
        prob.append(p)
        legacy.append(old)
    metrics = cue_metrics(np.stack(truth), np.stack(prob), np.stack(legacy), wrong.sum()/total.sum())
    labels = {k: summary([r['direction_r2'][k] for r in rows]) for k in ('frozen','clean','noisy')}
    result = dict(flag='SIMULATED', plan_sha256=PLAN, numpy=np.__version__,
                  calibration=dict(cuts=CUTS, n=total.tolist(), wrong=wrong.tolist(),
                                   p_error=confidence.tolist()), cue=metrics, cursor=cursor_metrics(rows),
                  dropout_direction_r2=labels)
    return {'results': result, 'blind': blind, 'key': key,
            'runs': dict(flag='SIMULATED', cursor_pair=['hits','bits_s'], sessions=rows)}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true', help='regenerate the four local study files')
    args = parser.parse_args()
    artifacts = run()
    if args.write:
        for name, data in artifacts.items():
            (HERE / (name + '.json')).write_text(json.dumps(data, allow_nan=False, indent=2) + '\n')
    print(json.dumps(artifacts['results'], allow_nan=False, indent=2))
