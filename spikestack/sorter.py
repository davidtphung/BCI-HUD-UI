"""Calibration-only unit ID mapping is used only in the scorer, never the decoder."""
from time import perf_counter_ns
import numpy as np
from sim import CAL, TRIAL, CH, DAY, N, N_TRAIN

# Explicit weights in ADC/sample units. Middle offset is always zero.
SCALE = np.array([18, 30, 20, 6, 1, 4], float)

def centers(x):
    if len(x) < 2:
        raise ValueError('need two calibration examples on every active channel')
    order = x[:,1].argsort()
    c = x[order[[len(x)//4, 3*len(x)//4]]].copy()
    for _ in range(25):
        mask = ((x-c[0])**2).sum(1) > ((x-c[1])**2).sum(1)
        if mask.all() or not mask.any():
            raise ValueError('degenerate calibration')
        new = np.stack([x[~mask].mean(0), x[mask].mean(0)])
        if np.allclose(new,c):
            break
        c = new
    return c

def sort(events, mode, usable):
    if mode not in ('static','online','offline'):
        raise ValueError('unknown mode')
    t0 = perf_counter_ns()
    features = events[:,2:] / SCALE
    assignment = np.full(len(events), -1, int)
    drift = np.zeros(len(usable))
    for ch in np.where(usable)[0]:
        idx = np.where(events[:,1] == ch)[0]
        x = features[idx]
        cut = np.searchsorted(events[idx,0], CAL*TRIAL)
        c = centers(x if mode=='offline' else x[:cut])
        initial = c.copy()
        n = cut if mode=='online' else len(x)
        assignment[idx[:n]] = ((x[:n]-c[0])**2).sum(1) > ((x[:n]-c[1])**2).sum(1)
        if mode == 'online':
            for row, point in zip(idx[cut:], x[cut:]):
                which = int((point - c[0]) @ (point - c[0]) > (point - c[1]) @ (point - c[1]))
                assignment[row] = which
                c[which] += .025 * (point-c[which])
        drift[ch] = np.linalg.norm(c-initial)
    if np.any(assignment < 0):
        raise ValueError('mask excluded channels before sorting')
    return assignment, drift, (perf_counter_ns()-t0)/1e6

def match(events, truth):
    """Return truth row for each hit, -1 for unmatched. Both tables time ordered."""
    out = np.full(len(events), -1, int)
    used = np.zeros(len(truth),bool)
    for ch in range(CH):
        idx = np.where(truth[:,1]==ch)[0]
        det = np.where(events[:,1]==ch)[0]
        t = events[det,0]
        lo = np.searchsorted(truth[idx,0],t-4)
        hi = np.searchsorted(truth[idx,0],t+4,'right')
        for row, a,b in zip(det,lo,hi):
            if a==b:
                continue
            valid = [j for j in idx[a:b] if not used[j]]
            if valid:
                j=min(valid,key=lambda k:abs(events[row,0]-truth[k,0]))
                out[row]=j
                used[j]=True
    return out

def evaluate(events, truth, matches, unit=None):
    # Avoid cross-split identity leakage even at a boundary.
    start, end = N_TRAIN*TRIAL, N*TRIAL
    test = (events[:,0]>=start)&(events[:,0]<end)
    linked = matches>=0
    linked_time = np.full(len(events), -1, dtype=int)
    linked_time[linked] = truth[matches[linked],0]
    correct = test & linked & (linked_time>=start) & (linked_time<end)
    nt = int(((truth[:,0]>=start)&(truth[:,0]<end)).sum())
    nd, tp = int(test.sum()), int(correct.sum())
    result = dict(truth=nt, detected=nd, matched=tp, missed=nt-tp, false_alarms=nd-tp,
                  precision=tp/nd if nd else None, recall=tp/nt if nt else None)
    if unit is not None:
        cal = (events[:,0]<CAL*TRIAL)&linked&(linked_time<CAL*TRIAL)
        true_id=np.full(len(events),-1,dtype=int)
        true_id[linked]=truth[matches[linked],2]
        right=0
        for c in np.unique(events[:,1]):
            use = events[:,1]==c
            train = use & cal
            if not train.any():
                raise ValueError('missing evaluation mapping')
            flip = int(np.count_nonzero(unit[train]!=true_id[train]) > train.sum()/2)
            right+=int(((unit^flip == true_id)&correct&use).sum())
        result.update(sorted_hits=right, matched_accuracy=right/tp if tp else None,
                      all_truth_accuracy=right/nt if nt else None)
    return result

def benchmark(events, truth, usable):
    matched=match(events,truth)
    report={}
    for name in ('static','offline','online'):
        unit, drift, elapsed = sort(events,name,usable)
        report[name]={**evaluate(events,truth,matched,unit),'host_ms':elapsed,
                      'us_per_event':elapsed*1000/len(events)}
    return report,unit,drift
