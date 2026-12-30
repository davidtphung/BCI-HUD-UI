"""Five independent synthetic noise/spike realizations. Run from spikestack/."""
import argparse
import hashlib
import json
from pathlib import Path
from time import perf_counter_ns
import numpy as np
import control
import packets
import sorter
from sim import (FS, CH, N, BIN, STEPS, TRIAL, N_TRAIN, CAL, DAY, TEST,
                 DIRECTIONS, extract, quality, simulate)

SEEDS=(11,22,33,44,55)

def digest(b):
    return hashlib.sha256(b).hexdigest()

def timed(function,*args):
    start=perf_counter_ns()
    result=function(*args)
    return result, (perf_counter_ns()-start)/1e6

def session(seed,folder=None):
    s=simulate(seed)
    original,extract_ms=timed(extract,s.raw)
    sigma,usable,rail,accepted=quality(s.raw,original)
    wire,pack_ms=timed(packets.encode, original, CH, N*STEPS, accepted)
    (events,keep),unpack_ms=timed(packets.decode_screened,wire)
    if not (np.array_equal(events,original) and np.array_equal(keep,accepted)):
        raise ValueError('packet loss')
    if not np.array_equal(rail,s.saturation):
        raise ValueError('simulated rail mismatch')
    clean=events[keep]
    sorting, unit_clean, drift=sorter.benchmark(clean,s.truth,usable)
    all_detection=sorter.evaluate(events,s.truth,sorter.match(events,s.truth))
    ideal=simulate(seed,adverse=False)
    clean_env=extract(ideal.raw)
    if not np.array_equal(s.truth,ideal.truth):
        raise ValueError('unmatched clean control')
    clean_report=sorter.evaluate(clean_env,ideal.truth,sorter.match(clean_env,s.truth))
    unit=np.full(len(events),-1,dtype=int)
    unit[keep]=unit_clean
    counts=control.bin_events(clean,unit_clean)
    unsorted=control.bin_events(clean)
    all_counts=control.bin_events(events)
    scores, labels, flagged, oof, model, est, rotation=control.assess(s.cue,s.target,counts,unsorted,all_counts)
    fixed,p0=control.cursor(seed,counts,model,s.target,False)
    adaptive,p1=control.cursor(seed,counts,model,s.target,True)
    nbytes=N*TRIAL*CH*10//8
    channels=[]
    for ch in range(CH):
        cal=events[(events[:,0]<CAL*TRIAL)&(events[:,1]==ch)]
        channels.append(dict(id=ch,sigma=float(sigma[ch]),usable=bool(usable[ch]),
          # Threshold-selected amplitudes give an upward-biased proxy.
          peak_noise_ratio=float(np.median(-cal[:,3])/sigma[ch]) if len(cal) and sigma[ch] else None,
          rejected=int((~keep & (events[:,1]==ch)).sum()),center_change=float(drift[ch]) if usable[ch] else None))
    row=dict(seed=seed,truth_events=len(s.truth),raw_sha256=digest(s.raw.tobytes()),wire_sha256=digest(wire),
             clean_environment=clean_report,all_detection=all_detection,sorting=sorting,
             labels=labels,direction_r2=scores,channels=channels,cursor=dict(frozen=fixed,adaptive=adaptive),
             transport=dict(raw_packed=nbytes,raw_container=s.raw.nbytes,events=len(events),
             packet_bytes=len(wire),features_only_bytes=len(packets.encode(events,CH,N*STEPS)),ratio=nbytes/len(wire),bit_s=len(wire)*8*FS/len(s.raw),
             channels_u8_payload=unsorted.size,units_u8_payload=counts.size,
             max_count=int(counts.max()),clipped_bins=int(rail.any(1).sum()),
             host_ms=dict(extract_with_io=extract_ms,pack=pack_ms,unpack=unpack_ms)))
    if counts.max()>255 or unsorted.max()>255:
        raise ValueError('uint8 count overflow')
    if folder is not None:
        folder.mkdir(parents=True,exist_ok=True)
        np.savez_compressed(folder/'session.npz',raw=s.raw,truth=s.truth,events=events,keep=keep,unit=unit,
                            cue=s.cue,target=s.target,flagged=flagged,usable=usable,sigma=sigma,
                            rail=rail,counts=counts,seed=seed,threshold=35)
        (folder/'events.ssk').write_bytes(wire)
        # Publish a single 240 ms snippet and enough information to inspect the audit.
        i=N_TRAIN
        begin=i*TRIAL
        e=(events[:,0]>=begin)&(events[:,0]<begin+TRIAL)
        demo=dict(seed=seed,sample_start=begin,fs=FS,bin_samples=BIN,trial=i,
                  raw=s.raw[begin:begin+TRIAL].T.tolist(),events=events[e].tolist(),
                  keep=keep[e].tolist(),unit=unit[e].tolist(),channels=channels,
                  rail=rail[i*STEPS:(i+1)*STEPS].tolist(),
                  flag='SIMULATED',cue=s.cue.tolist(),target=s.target.tolist(),flagged=flagged.tolist(),
                  oof=oof.round(5).tolist(),pred=est.round(5).tolist(),
                  cursor=dict(frozen=p0,adaptive=p1),rotation=rotation.tolist(),
                  tuning=DIRECTIONS.tolist(),day_start=DAY)
        # Two training-only principal axes of 15 ms counts for viewer playback.
        base=counts[:N_TRAIN].reshape(-1,CH*2)
        _,_,v=np.linalg.svd(base-base.mean(0),full_matrices=False)
        demo['latent']=((counts-base.mean(0))@v[:2].T).round(4).tolist()
        save(folder/'demo.json',demo)
    return row

def scorecard(rows):
    metrics=['all_detection.precision','all_detection.recall','clean_environment.recall',
        'sorting.online.precision','sorting.online.recall','sorting.online.matched_accuracy',
        'sorting.online.all_truth_accuracy','sorting.static.all_truth_accuracy',
        'sorting.offline.all_truth_accuracy','sorting.online.us_per_event',
        'sorting.static.us_per_event','sorting.offline.us_per_event','labels.precision','labels.recall',
        'transport.ratio','transport.bit_s','cursor.frozen.bits_s','cursor.adaptive.bits_s',
        'cursor.frozen.success','cursor.adaptive.success','cursor.adaptive.decision_ms_p95']
    metrics+=['direction_r2.'+k for k in rows[0]['direction_r2']]
    def get(row,key):
        for part in key.split('.'):
            row=row[part]
        return row
    def summary(values):
        xs=[v for v in values if v is not None]
        return dict(mean=float(np.mean(xs)) if xs else None,sd=float(np.std(xs,ddof=1)) if len(xs)>1 else None,n=len(xs))
    results={k:summary([get(r,k) for r in rows]) for k in metrics}
    results['tracking_minus_static']=summary([r['sorting']['online']['all_truth_accuracy']-r['sorting']['static']['all_truth_accuracy'] for r in rows])
    results['screened_minus_sorted']=summary([r['direction_r2']['screened']-r['direction_r2']['sorted'] for r in rows])
    return results

def save(name,data):
    name.parent.mkdir(exist_ok=True,parents=True)
    name.write_text(json.dumps(data,allow_nan=False,separators=(',',':'))+'\n')

def run(folder):
    rows=[session(seed,folder if seed==SEEDS[0] else None) for seed in SEEDS]
    return dict(schema='spikestack.synthetic/0.1',flag='SIMULATED',
                timing='MEASURED on host only',seeds=list(SEEDS),
                summary=scorecard(rows),runs=rows)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--out',type=Path,default=Path('results/synthetic.json'))
    parser.add_argument('--build',type=Path,default=Path('build'))
    args=parser.parse_args()
    data=run(args.build)
    save(args.out,data)
    for k,v in data['summary'].items():
        print(f"{k:40} {v['mean']:.5f} ± {v['sd']:.5f}" if v['sd'] is not None else (k,v))
