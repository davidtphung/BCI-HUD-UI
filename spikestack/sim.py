"""Deterministic extracellular fixtures. No intact person, animal or device."""
from dataclasses import dataclass
import io
import subprocess
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent
FS, BIN, CH, STEPS = 20_000, 300, 8, 16
N_TRAIN, N_TEST, N_ADAPT, N_DAY = 80, 24, 8, 24
N = N_TRAIN + N_TEST + N_ADAPT + N_DAY
DAY = N_TRAIN + N_TEST
TEST = slice(N_TRAIN, DAY)
ADAPT = slice(DAY, DAY + N_ADAPT)
SHIFT = slice(DAY + N_ADAPT, N)
CAL = 32
TRIAL = BIN * STEPS
HEADER = 'sample,channel,a0,a1,a2,t0,t1,t2'
DIRECTIONS = np.column_stack([f(np.arange(8) * np.pi / 4) for f in (np.cos, np.sin)])

@dataclass
class Session:
    raw: np.ndarray
    truth: np.ndarray
    target: np.ndarray
    cue: np.ndarray
    saturation: np.ndarray

def simulate(seed, adverse=True):
    """Two units per channel. Trial-wise Poisson counts with collisions retained."""
    rng = np.random.default_rng(seed)
    target = np.concatenate([rng.permutation(8) for _ in range(N // 8)])
    cue = target.copy()
    bad = rng.choice(N_TRAIN, 12, replace=False)
    cue[bad] = (target[bad] + rng.choice([3, 4, 5], len(bad))) % 8
    # Reuse the same ground truth across clean and degraded comparisons.
    time = np.arange(N * TRIAL)
    phase = rng.uniform(0, 2 * np.pi, CH)
    noise = rng.standard_normal((len(time), CH), dtype=np.float32)
    if adverse:
        noise[:, -1] *= 2.25
    raw = noise * 6.5
    raw += 14 * np.sin((time[:, None] * (2*np.pi*60/FS) + phase).astype('f'))
    # Angles are synthetic tuning parameters. Only the controller sees targets.
    angle = np.pi / 4 * target + (np.arange(N) >= DAY) * 0.70
    pref = np.arange(CH)[:, None] * np.pi / CH + np.array([0, np.pi])
    rates = 6 + 38 * np.maximum(0, np.cos(angle[:, None, None] - pref))
    counts = rng.poisson(rates * TRIAL / FS)
    trials, channels, units = np.indices(counts.shape).reshape(3, -1)
    trials, channels, units = [np.repeat(x, counts.ravel()) for x in (trials, channels, units)]
    sample = trials*TRIAL + rng.integers(32, TRIAL - 32, len(trials))
    truth = np.column_stack([sample, channels, units])
    truth = truth[np.argsort(sample, kind='stable')]
    dt = np.arange(-11, 19)
    # Narrow/deep and broad/shallow templates with distinct pre and rebound peaks.
    def bump(mu, sigma):
        return np.exp(-0.5 * ((dt - mu)/sigma)**2)
    templates = np.stack([18*bump(-4,1.25)-99*bump(0,1.1)+23*bump(4,1.3),
                          10*bump(-6,1.5)-61*bump(0,1.9)+43*bump(8,1.9)])
    gain = rng.uniform(.88, 1.12, len(units))
    if adverse:
        gain *= 1 - .19 * (trials / N)
    np.add.at(raw, (sample[:, None]+dt, channels[:, None]), templates[units] * gain[:, None])
    saturation = np.zeros((N*STEPS, CH), dtype=bool)
    glitches = rng.choice(N*STEPS, 38, replace=False)
    if adverse:
        # A shared transient clips the ADC, a separate stationarity challenge.
        raw[glitches*BIN+110] = -900
        saturation[glitches] = True
    return Session(np.clip(np.rint(raw), -512, 511).astype('<i2'), truth,
                   target, cue, saturation)

def extract(raw, threshold=35):
    if raw.dtype != np.dtype('<i2') or raw.ndim != 2:
        raise ValueError('DMA requires little-endian signed int16 frames')
    p = subprocess.run([str(ROOT/'firmware'/'extract'), str(raw.shape[1]), str(threshold)],
                       input=raw.tobytes(), stdout=subprocess.PIPE, check=True, timeout=60)
    header, rows = p.stdout.split(b'\n', 1)
    if header.decode().strip() != HEADER:
        raise ValueError('unexpected firmware event schema')
    if not rows:
        return np.empty((0, 8), dtype=np.int64)
    return np.loadtxt(io.BytesIO(rows), delimiter=',', dtype=np.int64, ndmin=2)

def quality(raw, events):
    """Predict channel health from calibration only. Update rail flags per bin."""
    prefix = raw[:CAL*TRIAL].astype(float)
    sigma = np.median(np.abs(np.diff(prefix, axis=0)), axis=0)/(.67449*np.sqrt(2))
    usable = (sigma >= 1) & (sigma <= 11)
    clipped = (raw == -512) | (raw == 511)
    rail = clipped.reshape(-1, BIN, CH).any(axis=1)
    # Reject the entire trough bin plus any clipping in the exact flank support.
    # No lookahead into the remainder of the following bin.
    t,c = events[:,0], events[:,1]
    overlap = clipped[t[:,None] + np.arange(-8, 13), c[:,None]].any(1)
    keep = usable[c] & ~(rail[t//BIN,c] | overlap)
    return sigma, usable, rail, keep
