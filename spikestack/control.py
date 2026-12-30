"""Counts -> cue audit -> direction decoder -> feedback in a synthetic task."""
import numpy as np
from sim import CH, N, BIN, STEPS, N_TRAIN, SHIFT, ADAPT, TEST, DIRECTIONS

def bin_events(events, units=None):
    if (events.ndim!=2 or events.shape[1]!=8 or events.dtype.kind!='i' or
            (events[:,:2]<0).any() or (events[:,0]>=N*STEPS*BIN).any() or
            (events[:,1]>=CH).any()):
        raise ValueError('invalid event table')
    if units is not None and (units.shape!=(len(events),) or units.dtype.kind!='i'
                              or (units<0).any() or (units>1).any()):
        raise ValueError('select kept events before binning')
    n = CH if units is None else 2*CH
    keys = events[:,1] if units is None else 2*events[:,1] + units
    counts = np.zeros((N*STEPS,n), np.int32)
    np.add.at(counts, (events[:,0]//BIN,keys),1)
    return counts.reshape(N, STEPS, n)

def fit(x, y, penalty=5):
    # Centered ridge. The intercept has no penalty.
    xm, ym = x.mean(0), y.mean(0)
    a = x-xm
    w = np.linalg.solve(a.T@a + penalty*np.eye(a.shape[-1]), a.T@(y-ym))
    return w, ym-xm@w

def predict(x,model):
    return x@model[0]+model[1]

def audit(counts,cue):
    """Out-of-fold disagreement screen. Do not automatically overwrite labels."""
    x = counts[:N_TRAIN].sum(1)
    y = DIRECTIONS[cue[:N_TRAIN]]
    estimate = np.zeros_like(y)
    folds = np.arange(N_TRAIN)%5
    for f in range(5):
        train = folds!=f
        estimate[~train] = predict(x[~train],fit(x[train],y[train]))
    # Require both confidence in the vector and wide angular disagreement.
    norm = np.linalg.norm(estimate,axis=1)
    agreement = (estimate*y).sum(1)/np.maximum(1e-6,norm)
    flagged = np.zeros(len(counts),bool)
    flagged[:N_TRAIN] = (agreement<0)&(norm>.28)
    return flagged,estimate

def r2(y,p):
    denom = ((y-y.mean(0))**2).sum()
    return float(1 - ((y-p)**2).sum()/denom) if denom>0 else None

def align(pred, labels):
    """2-D rotation by paired Procrustes, constrained to proper rotations."""
    u,_,v = np.linalg.svd(pred.T@labels)
    return u@np.diag([1., np.linalg.det(u@v)])@v

def assess(cue,target,counts,plain,unclean):
    flagged,oof=audit(counts,cue)
    wrong=cue[:N_TRAIN]!=target[:N_TRAIN]
    hit=int((flagged[:N_TRAIN] & wrong).sum())
    labels=dict(flagged=int(flagged.sum()),corrupted=int(wrong.sum()),correct=hit,
                precision=hit/int(flagged.sum()) if flagged.any() else None,
                recall=hit/int(wrong.sum()) if wrong.any() else None)
    train=(np.arange(len(counts))<N_TRAIN)
    y=DIRECTIONS[target]
    scores={}
    for name,series,mask in [('all_channels',unclean,train), ('channel_counts',plain,train),
                             ('sorted',counts,train),('screened',counts,train&~flagged)]:
        x=series.sum(1)
        model=fit(x[mask],DIRECTIONS[cue[mask]])
        est=predict(x,model)
        scores[name]=r2(y[TEST],est[TEST])
    # Additional matched-mask control isolates loss of within-channel identities.
    ids=train&~flagged
    xc=plain.sum(1)
    scores['screened_channel']=r2(y[TEST],predict(xc[TEST],fit(xc[ids],DIRECTIONS[cue[ids]])))
    rotation=align(est[ADAPT],DIRECTIONS[cue[ADAPT]])
    scores['day2_frozen']=r2(y[SHIFT],est[SHIFT])
    scores['day2_aligned']=r2(y[SHIFT],est[SHIFT]@rotation)
    scores['day2_change']=scores['day2_frozen']-scores['screened']
    scores['shuffled']=r2(y[TEST],est[TEST][::-1])
    return scores, labels, flagged, oof, model, est, rotation

def cursor(seed,counts,model,target,adaptive):
    """Synthetic user replays direction-matched 15 ms bins from held-out day B.
    No generator truth enters the fitted decoder. The simulated user sees the goal.
    """
    rng=np.random.default_rng(seed+733)
    pool=[counts[SHIFT][target[SHIFT]==d].reshape(-1,2*CH) for d in range(8)]
    if not all(len(group) for group in pool):
        raise ValueError('missing simulated direction')
    goals=np.concatenate([rng.permutation(8) for _ in range(4)])
    # Same random quantiles irrespective of timeouts or branch length.
    draws=rng.random((len(goals),120))
    gain = 0.
    user=0.
    outcomes=[]
    decoder_ms=[]
    from time import perf_counter_ns
    for i,d in enumerate(goals):
        goal=DIRECTIONS[d]
        pos=np.zeros(2)
        filtered=np.zeros(2*CH)
        path=[pos.tolist()]
        error=[]
        requests=[]
        for j,z in enumerate(draws[i]):
            rem=goal-pos
            theta=np.arctan2(rem[1],rem[0])
            request=int(round((theta+user)*4/np.pi))%8
            requests.append(request)
            bank=pool[request]
            tick=perf_counter_ns()
            filtered = .8*filtered+.2*bank[int(len(bank)*z)]
            vec=predict(STEPS*filtered,model)
            c,s=np.cos(gain),np.sin(gain)
            cmd=vec@np.array([[c,s],[-s,c]])
            decoder_ms.append((perf_counter_ns()-tick)/1e6)
            if 6<=j<16:
                error.append(np.angle(np.exp(1j*(theta-np.arctan2(cmd[1],cmd[0])))))
            pos=pos+.043*cmd/max(.6,np.linalg.norm(cmd))
            path.append(pos.tolist())
            if np.linalg.norm(pos-goal)<=.16:
                break
        hit=bool(np.linalg.norm(pos-goal)<=.16)
        outcomes.append(dict(direction=int(d),hit=hit,path=path,request=requests,
                             bins=len(path)-1,rotation=float(gain),user=float(user)))
        if adaptive:
            # Delayed visual feedback at the end of each reach. No future trial input.
            delta=float(np.clip(np.median(error),-.6,.6))
            gain=float(np.clip(gain+.22*delta,-1.2,1.2))
            user=float(np.clip(user+.08*delta,-.6,.6))
    hits=sum(x['hit'] for x in outcomes)
    duration=sum(x['bins'] for x in outcomes)*.015
    return dict(hits=hits,attempts=len(goals),success=hits/len(goals),
                total_seconds=duration,bits_s=float(hits*np.log2(1+1/.32)/duration),
                decision_ms_p50=float(np.median(decoder_ms)),
                decision_ms_p95=float(np.percentile(decoder_ms,95))), outcomes
