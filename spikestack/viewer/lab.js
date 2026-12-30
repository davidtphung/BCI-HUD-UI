const blindEntries=new Map()
let blindIndex=0, referenceAngle=lab.blind[0].cue
const degreeOptions=Array.from({length:8},(_,i)=>`<option value="${i}">${i*45}°</option>`).join('')
function review(){
  labHeader('Blind cue review','Compare the observed activity with independent reference patterns. Record a decision before seeing any scores.',[],
    'Simulated  /  80 trials  /  Predictions withheld')
  $('view').innerHTML=`<section class="panel"><div class="bar"><h2 id="cueTitle"></h2><div class="flex">
    <button id="beforeCue" aria-label="Previous trial">←</button><button id="afterCue" aria-label="Next trial">Next →</button></div></div>
    <div class="studyPlot"><canvas id="cuePlot" aria-label="Observed spike counts and reference mean for each of the 16 sorted units"></canvas></div>
    <div class="legend">${keys([[mint,'Observed counts'],[blue,'Reference mean']])}<label>Reference <select id="refAngle">${degreeOptions}</select></label></div>
    <details class="pad" id="navigator"><summary>Trial navigator</summary><div id="blindGrid" class="heat"></div>
    <p>A line under a trial marks a saved decision. The answer key and per-trial model scores are excluded from this reader.</p></details></section>
    <aside class="panel"><div class="bar"><h2>Review decision</h2></div>
    <div class="pad"><label class="stacked">Interpretation<select id="blindChoice"><option value="">No decision</option>
    <option value="keep">Keep recorded cue</option><option value="uncertain">Uncertain</option><optgroup label="Propose direction">${degreeOptions}</optgroup></select></label>
    <button id="blindExport" class="primary">Export decisions</button>
    <p>Changing the reference only affects the blue bars. Export before reloading. Original cues and benchmarks stay unchanged.</p></div>
    <div class="pad"><h3>How to read this</h3><p>Each channel has two estimated units, A and B. The last channel failed screening. Each reference averages 100 trials in separate calibration sessions. Unit identities can shift between sessions.</p>
    <p>Choose “Uncertain” if there is no defensible match. Score the exported JSON separately with the offline reviewer.</p>
    <a href="${auditURL}studies/">Offline scoring guide →</a></div></aside>`
  $('navigator').open=innerWidth>800
  $('blindGrid').innerHTML=lab.blind.map((r,i)=>`<button data-index="${i}" aria-label="Review ${r.id}">${i+1}</button>`).join('')
  function go(i){blindIndex=i;referenceAngle=lab.blind[i].cue;drawReview()}
  for(const btn of $('blindGrid').children)btn.onclick=()=>go(+btn.dataset.index)
  $('beforeCue').onclick=()=>go((blindIndex+79)%80)
  $('afterCue').onclick=()=>go((blindIndex+1)%80)
  $('refAngle').onchange=e=>{referenceAngle=Number(e.target.value);drawReview()}
  $('blindChoice').onchange=e=>{
    const item=lab.blind[blindIndex], decision=e.target.value
    if(decision)blindEntries.set(item.id,{trial_id:item.id,decision,truth_ever_shown:false,assisted:false,original_cue:item.cue})
    else blindEntries.delete(item.id)
    drawReview()
  }
  $('blindExport').onclick=()=>downloadJSON('SpikeStack-blind-review',{
    profile:'spikestack.blind-review/1',flag:'SIMULATED',entries:[...blindEntries.values()]
  })
}
function drawReview(){
  const item=lab.blind[blindIndex]
  $('facts').innerHTML=facts([['Recorded cue',item.cue*45+'°'],['Trial length','240 ms'],['Reviewed',blindEntries.size+'/80']])
  $('cueTitle').textContent=item.id+' · '+item.cue*45+'° cue'
  $('blindChoice').value=blindEntries.get(item.id)?.decision||''
  $('refAngle').value=referenceAngle
  $('blindExport').disabled=!blindEntries.size
  Array.from($('blindGrid').children).forEach((b,i)=>{
    b.setAttribute('aria-pressed',i===blindIndex)
    b.classList.toggle('reviewed',blindEntries.has(lab.blind[i].id))
  })
  const obs=lab.profiles.trial_counts[item.id],ref=lab.profiles.references[referenceAngle]
  const a=setup('cuePlot'),bottom=a.h-36,max=Math.ceil(Math.max(...obs,...ref,12)/4)*4
  const unit=(a.w-48)/16,Y=v=>bottom-(bottom-24)*v/max
  for(let i=0;i<=4;i++){
    const v=max*i/4
    a.path([[32,Y(v)],[a.w-16,Y(v)]],line)
    a.label(v,24,Y(v),gray,'right',10)
  }
  obs.forEach((v,i)=>{
    const x=32+(i+.5)*unit
    a.c.fillStyle=mint;a.c.fillRect(x-unit*.32,Y(v),unit*.29,bottom-Y(v))
    a.c.fillStyle=blue;a.c.fillRect(x+unit*.03,Y(ref[i]),unit*.29,bottom-Y(ref[i]))
    if(v)a.label(v,x,Y(v)-10,white,'center',10)
    a.label((i%2?'B':'A'),x,bottom+10,gray,'center',10)
    if(i%2)a.label((i+1)/2,x-unit/2,bottom+25,white,'center',10)
  })
  $('cuePlot').setAttribute('aria-label',`Counts in channel order A then B. Observed ${obs.join(', ')}. Reference ${ref.join(', ')}.`)
}

let trialCondition='stress'
const stressConditions={baseline:'Baseline',dropout:'4 units lost',delay:'90 ms lag',stress:'Both'}
function stress(){
  const q=lab.study.cue
  labHeader('Feedback under stress','Toggle unit loss and feedback delay. Compare controllers on the same targets and disturbances.',[],
    'Simulated  /  10 seeds  /  320 attempts per arm')
  $('view').innerHTML=`<section class="panel"><div class="bar"><h2>Cursor throughput</h2>
    <select id="condition" aria-label="Stress condition">${Object.entries(stressConditions).map(([id,n])=>`<option value="${id}">${n}</option>`).join('')}</select></div>
    <div id="armRows" class="pad"></div>
    <div class="pad"><h3>What changes?</h3><p id="stressDescription"></p><p>Task bits/s includes timeouts. Whiskers show 95% intervals resampled by seed. The four controllers differ in who adapts after each reach.</p>
    <p>With both stressors, joint adaptation beat frozen control. The additional benefit over decoder-only control remains uncertain. In this model, losing units sometimes helped a delayed controller. A physical system could behave differently.</p>
    <a href="#cursor">Replay the original cursor task →</a></div></section>
    <aside class="panel"><div class="bar"><h2>Subtle cue errors</h2></div><div class="pad"><small>Held-out simulations</small>
    <div class="big mint">${q.tp} / ${q.wrong} found</div>
    <p>The original rule missed every 45° error. The calibrated screen flagged ${q.flagged} of ${q.n} cues, including ${q.flagged-q.tp} false alarms.</p>
    <div class="pairs">${[['Precision',pct(q.precision)],['Recall',pct(q.recall)],['Brier score',fmt(q.brier)],['Prevalence baseline',fmt(q.prior_brier)]].map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
    <p>Lower Brier scores indicate better probability estimates. The comparison uses injected errors and separate calibration sessions. Human reviewer results are pending.</p>
    <a href="#review">Try the blind review →</a></div></aside>`
  $('condition').value=trialCondition
  $('condition').onchange=e=>{trialCondition=e.target.value;drawStress()}
}
function drawStress(){
  const arms=lab.study.cursor[trialCondition]
  const types={frozen:'Frozen',user:'User only',decoder:'Decoder only',both:'Joint adaptation'}
  $('facts').innerHTML=facts([['Frozen bits/s',arms.frozen.bits_s.toFixed(2)],['Joint bits/s',arms.both.bits_s.toFixed(2)],['Joint hits',arms.both.hits+'/320']])
  $('armRows').innerHTML=Object.entries(types).map(([k,title])=>{
    const arm=arms[k], [lo,hi]=arm.ci95
    return `<div class="arm"><div class="flex"><b>${title}</b><span>${arm.bits_s.toFixed(2)} bits/s</span></div>
    <div class="track" style="--fill:${arm.bits_s/7*100}%;--lo:${lo/7*100}%;--hi:${hi/7*100}%;--color:${k==='both'?mint:blue}"><i></i></div>
    <div class="flex sub"><span>${arm.hits} / ${arm.attempts} hits</span><span>95% interval  ${lo.toFixed(2)} – ${hi.toFixed(2)}</span></div></div>`
  }).join('')
  $('stressDescription').textContent=({
    baseline:'No additional unit loss or visual delay after the tuning shift.',
    dropout:'Four active sorted units are silenced after the tuning shift.',
    delay:'The controller uses cursor positions six bins behind the current state.',
    stress:'Four active sorted units disappear and visual feedback arrives six bins late.'
  })[trialCondition]
}

function runs(){
  const h=lab.instrument.host,stamp=lab.instrument.utc
  labHeader('Run log','Check where each number came from and which tests are still missing.',[
    ['Median',fmt(h.p50_us/1000)+' ms'],['p95',fmt(h.p95_us/1000)+' ms'],['Over 15 ms',h.misses+'/'+h.bins]
  ],'Measured host  /  Simulated input  /  '+stamp.slice(0,10))
  $('view').innerHTML=`<section class="panel"><div class="bar"><h2>Host processing time</h2><span class="tag">x86-64 · 1,024 channels</span></div>
    <div class="studyPlot"><canvas id="hostChart" aria-label="48 host timings, each for one 15 millisecond frame"></canvas></div>
    <div class="legend">${keys([[mint,'Within 15 ms'],[orange,'Over 15 ms']])} <span>${stamp.slice(11,19)} UTC</span></div>
    <div class="pad"><h3>Hardware boundary</h3><p>Each bin has 300 scans and 512 events. The slowest bin took ${fmt(h.max_us/1000)} ms on a shared computer. Scheduling and system load can change these times.</p>
    <p>Board cycles, energy and power remain unmeasured. A paired counter and calibrated power trace are required.</p>
    <a href="${auditURL}instrument/">Probe and trace validator →</a></div>
    <div class="pad"><h3>Threshold comparison · simulated</h3>
    <p>After seed 883 failed, we tested 16 new recordings and separate noise controls. The fixed threshold uses 35 ADC codes. Alternatives scale with estimated noise.</p>
    <div class="pairs">${Object.entries(lab.thresholds).map(([k,v])=>`<div><span>${({fixed35:'Fixed',robust5:'5× noise',robust3:'3× noise'})[k]}</span><b>${pct(v.precision)} precision · ${pct(v.recall)} recall</b></div>`).join('')}</div>
    <p>Neither candidate passed all three gates. Firmware was unchanged.</p><a href="${auditURL}calibration/">Threshold study →</a></div></section>
    <aside class="panel"><div class="bar"><h2>Research loop</h2><span class="tag">Snapshot</span></div>
    <div class="pad"><small>01 / Source check</small><p>${lab.source.finished.slice(0,19).replace('T',' ')} UTC · ${lab.source.requests} repository checks. ${lab.source.review.length} changes flagged.</p></div>
    <div class="pad"><small>02 / Regression</small><p>${lab.cycle.finished.slice(0,19).replace('T',' ')} UTC · ${lab.cycle.status}. Five fixed seeds matched. The loop proposed testing a shorter calibration window.</p></div>
    <div class="pad"><small>03 / Comparison</small><p>Ten new simulated sessions. Mean direction R² was ${fmt(lab.rotation.summary.frozen.mean)} frozen, ${fmt(lab.rotation.summary.four.mean)} with four labels and ${fmt(lab.rotation.summary.eight.mean)} with eight. Pure rotation only.</p></div>
    <div class="pad"><small>04 / Daily check</small><p>${lab.pulse.finished.slice(0,19).replace('T',' ')} UTC · ${lab.pulse.status}. ${lab.pulse.host.misses} of 48 frames exceeded 15 ms in this separate replay. Timings vary with host load.</p>
    <p>${lab.pulse.proposal.candidate} The workspace schedules require an awake host. No automatic promotion.</p>
    <a href="${auditURL}results/">Inspect receipts →</a></div></aside>`
}
function drawRuns(){
  const a=setup('hostChart'),times=lab.instrument.host.elapsed_us
  const step=(a.w-58)/times.length,top=Math.max(50,Math.ceil(Math.max(...times)/10000)*10)
  const Y=v=>a.h-32-(a.h-55)*v/top
  for(let i=0;i<=top;i+=10){
    a.path([[40,Y(i)],[a.w-18,Y(i)]],line)
    a.label(i,30,Y(i),gray,'right',10)
  }
  times.forEach((v,i)=>{
    a.c.fillStyle=v>15000?orange:mint
    a.c.fillRect(40+step*i,Y(v/1000),step*.73,Y(0)-Y(v/1000))
    if(i%8===0)a.label(i+1,40+step*(i+.5),a.h-16,gray,'center',10)
  })
  a.c.setLineDash([3,4]);a.path([[40,Y(15)],[a.w-18,Y(15)]],orange)
  a.label('15 ms',a.w-18,Y(15)-10,white,'right')
}
