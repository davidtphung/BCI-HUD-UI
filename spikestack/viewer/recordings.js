function datasets(){
  const {recording:r,simulation:q}=lab.extension
  labHeader('Independent recordings','Inspect a second movement task and a separate test of the spike detector.',[
    ['Sorted units',r.units],['Test bins',r.test_bins],['Mean error',r.mae_deg.toFixed(2)+'°']
  ],'Measured input  /  One animal  /  Species unspecified')
  $('view').innerHTML=`<section class="panel"><div class="bar"><h2>Head direction</h2><span class="tag">PREDICTED</span></div>
    <div class="pad"><small>Session ${r.session} · Angular error</small><div class="big mint">${r.mae_deg.toFixed(2)}°</div>
    <p>Lower is better. The 95% moving-block interval is ${r.ci95_deg.map(x=>x.toFixed(2)).join('° to ')}°.</p>
    ${[['Aligned activity',r.mae_deg,mint],['Training mean',r.baseline_deg,blue],['Shifted control',r.shifted_deg,orange]].map(([name,v,color])=>`<div class="arm"><div class="flex"><b>${name}</b><span>${v.toFixed(2)}°</span></div>
    <div class="track" style="--color:${color};--fill:${v/180*100}%"></div></div>`).join('')}
    <div class="flex sub"><span>0°</span><span>180°</span></div></div>
    <div class="pad"><h3>One session, split by time</h3>
    <p>The source contains ${r.spike_count.toLocaleString('en-US')} spike times and ${r.tracking_samples.toLocaleString('en-US')} tracking samples. The decoder uses ${r.train_bins} training bins, skips one second and tests ${r.test_bins} later bins of ${r.bin_ms} ms each.</p>
    <p>The animal’s species is unspecified. Results are within this session. The macaque reach task uses a different recording and target.</p>
    <a href="${auditURL}extension/">Methods and source terms →</a> &nbsp; <a href="#decode">Compare the reach models →</a></div></section>
    <aside class="panel"><div class="bar"><h2>Detection challenge</h2><span class="tag">SIMULATED</span></div>
    <div class="pad"><small>${q.generator}</small><div class="big">${q.matches} / ${q.truth} recovered</div>
    <p>Single simulated unit per seed. The strongest channel was chosen with template knowledge. Matching tolerance ±${q.tolerance_ms} ms.</p>
    <div class="pairs">${q.runs.map(o=>`<div><span>Seed ${o.seed}</span><b class="${o.matches===o.truth?'mint':'amber'}">${o.matches} / ${o.truth}</b></div>`).join('')}</div>
    <p>Seed 883 had zero detections. Its most negative residual was −22 ADC codes, short of the −35 threshold. The pooled recall of ${pct(q.recall)} hides this failure. The original negative-threshold detector is unchanged.</p></div>
    <div class="pad"><h3>Current limit</h3><p>We still need a second day from the same subject with a stable task and known unit mapping before evaluating cross-day transfer.</p></div></aside>`
}
visit()
