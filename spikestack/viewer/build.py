"""Build a single local reader. The page has no external assets or network calls."""
from pathlib import Path
import json
import hashlib
import base64
import struct
import numpy as np

BASE = Path(__file__).resolve().parent
ROOT = BASE.parent
BUILD = ROOT/'build'

def read(file):
    return json.loads(file.read_text())

def lab_data():
    lab = {key:read(ROOT/file) for key,file in {
        'radio':'wireless/results.json', 'input':'wireless/fixture.json',
        'profiles':'studies/profiles.json','extension':'extension/results.json',
        'instrument':'instrument/results.json', 'study':'studies/results.json',
        'cycle':'results/cycle-0001.json','source':'results/2026-W53.json',
        'rotation':'experiments/rotation.json','pulse':'results/pulse-0001.json'
    }.items()}
    blind=read(ROOT/'studies/blind.json')['items']
    lab['blind']=[{'id':r['trial_id'],'cue':r['cue']} for r in blind]
    if len(blind)!=80 or len({r['id'] for r in lab['blind']})!=80:
        raise ValueError('review panel')
    lab['thresholds']=read(ROOT/'calibration/results.json')['overall']
    for item in ('cycle','source','pulse'):
        receipt=lab[item].copy()
        expected=receipt.pop('sha256')
        # The original weekly source receipt uses the standard JSON spacing.
        separators=None if item=='source' else (',',':')
        raw=json.dumps(receipt,sort_keys=True,separators=separators,allow_nan=False).encode()
        if hashlib.sha256(raw).hexdigest()!=expected:
            raise ValueError('Corrupt receipt '+item)
    return lab


def build():
    sim=read(BUILD/'demo.json')
    syn=read(ROOT/'results/synthetic.json')
    maze=read(ROOT/'results/maze.json')
    # Show the exact filtered samples the embedded extrema came from.
    with np.load(BUILD/'session.npz') as session:
        raw=session['raw']
        a=sim['sample_start']
        b=a+4800
        events=session['events']
        window=(events[:,0]>=a)&(events[:,0]<b)
        expected=dict(seed=session['seed'],raw=raw[a:b].T,events=events[window],
                      keep=session['keep'][window],unit=session['unit'][window],
                      rail=session['rail'][a//300:b//300],
                      cue=session['cue'],target=session['target'],flagged=session['flagged'])
        if a != 80*4800 or sim['trial']!=80 or sim['seed']!=syn['runs'][0]['seed']:
            raise ValueError('unexpected trial')
        for key,values in expected.items():
            if not np.array_equal(sim[key],values):
                raise ValueError('demo mismatch: '+key)
        sim['raw_sha256']=syn['runs'][0]['raw_sha256']
    if hashlib.sha256(raw.tobytes()).hexdigest()!=syn['runs'][0]['raw_sha256']:
        raise ValueError('regenerate the synthetic trial')
    filtered=[]
    for c in range(raw.shape[1]):
        base=int(raw[0,c])*256
        trace=[]
        for i,x in enumerate(raw[:b,c].tolist()):
            delta=x*256-base
            base+=int(delta/16)
            if i>=a:
                trace.append(int((delta+(128 if delta>=0 else -128))/256))
        filtered.append(trace)
    for when,c,*measure in sim['events']:
        assert [filtered[c][when-a+t] for t in measure[3:]]==measure[:3]
    sim['residual']=filtered
    # Package the exact 16 SSK2 frames corresponding to the visible excerpt.
    raw=(BUILD/'events.ssk').read_bytes()
    if raw[:4]!=b'SSK2' or hashlib.sha256(raw).hexdigest()!=syn['runs'][0]['wire_sha256']:
        raise ValueError('regenerate the SSK2 transport')
    frames=[]
    offset=14
    while offset<len(raw):
        seq,count,size=struct.unpack_from('<IHI',raw,offset)
        end=offset+size+14
        if a//300<=seq<b//300:
            frames.append(base64.b64encode(raw[offset:end]).decode())
        offset=end
    if len(frames)!=16 or end!=len(raw):
        raise ValueError('frame mismatch')
    data=json.dumps(dict(lab=lab_data(),sim=sim,summary=syn['summary'],maze=maze,frames=frames,
                         host=read(ROOT/'firmware'/'host.json'),
                         notice=(ROOT/'public/data/NOTICE.md').read_text()),
                    separators=(',',':'), allow_nan=False).replace('<',r'\u003c')
    html=(BASE/'index.html').read_text()
    style=(BASE/'style.css').read_text()+(BASE/'live.css').read_text()
    code='\n'.join(p.read_text() for p in (ROOT/'wireless/engine.js', BASE/'app.js',BASE/'live.js',BASE/'lab.js',BASE/'recordings.js'))
    for key,value in [('STYLE',style),('CODE',code),('PACKET',data)]:
        assert html.count('@@'+key+'@@')==1
        html=html.replace('@@'+key+'@@',value)
    out=BUILD/'SpikeStack.html'
    out.write_text(html)
    print(out,len(html.encode()),hashlib.sha256(html.encode()).hexdigest())

if __name__=='__main__':
    build()
