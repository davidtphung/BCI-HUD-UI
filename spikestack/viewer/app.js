'use strict';
const $=id=>document.getElementById(id)
const {sim:s,summary:z,maze:m,notice,frames,host}=JSON.parse($('packet').textContent)
const mint='#62e6c6', orange='#ffb675', blue='#9cbcff', gray='#9fadb9', line='#27323c', white='#eef5fa'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const pct=x=>(100*x).toFixed(1)+'%'
const fmt=n=>n.toFixed(3)
const mean=k=>z[k].mean
const pages=['signals','labels','decode','cursor','bench']
let page, at=.25, playing=false, duration=12, last=0
const reviews=new Map()
let truthShown=false
let animation
let eventID=s.events.findIndex(e=>e[1]===2), raster=false, clean=false, trial=s.flagged.indexOf(true), reveal=false, reach=18
const facts=rows=>rows.map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')
const keys=rows=>rows.map(([c,t])=>`<span style="--key:${c}">${t}</span>`).join('')
function heading(title,description,nums,foot){
  const sensor=page==='decode'?'Measured counts · Macaque · n = 1':'Simulated · Seed 11'
  $('scope').textContent=sensor
  document.querySelector('h1').textContent=title
  $('description').textContent=description
  $('facts').innerHTML=facts(nums)
  $('foot').textContent=foot
  document.title=title+' · SpikeStack'
}
function setup(id){
  const canvas=$(id),d=Math.min(2,devicePixelRatio||1)
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
    canvas.width=Math.round(w*d); canvas.height=Math.round(h*d)
  }
  const c=canvas.getContext('2d')
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
  function path(points,color,width=1){
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.lineWidth=width;c.strokeStyle=color;c.lineJoin='round';c.lineCap='round';c.stroke()
  }
  function label(text,x,y,color=gray,align='left',size=11){
    c.fillStyle=color;c.font=size+'px ui-monospace,monospace';c.textAlign=align;c.textBaseline='middle'
    c.fillText(text,x,y)
  }
  function dot(x,y,r,color,outline=false){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2)
    if(outline){c.lineWidth=1.5;c.strokeStyle=color;c.stroke()}
    else{c.fillStyle=color;c.fill()}
  }
  function grid(nx,ny,a=0,b=0,width=w,height=h){
    for(let i=0;i<=nx;i++)path([[a+i*width/nx,b],[a+i*width/nx,b+height]],line,.75)
    for(let i=0;i<=ny;i++)path([[a,b+i*height/ny],[a+width,b+i*height/ny]],line,.75)
  }
  return {c,w,h,path,label,dot,grid}
}
function time(x,end){
  $('clock').textContent=x
  $('end').textContent=end
  $('scrub').value=Math.round(at*1000)
  $('scrub').setAttribute('aria-valuetext',x)
}
function signals(){
  heading('Signal explorer','Inspect a detected spike and its six firmware features.',
    [['Channels','08'],['Sample rate','20 kHz'],['Packet bin','15 ms']],
    'Synthetic extracellular waveforms · Trial 81 of 136 · ADC codes')
  $('view').innerHTML=`
   <section class="panel"><div class="bar"><h2>Neural stream</h2><div class="seg">
   <button id="waves">Waveform</button><button id="raster">Spike raster</button></div></div>
   <div class="chart"><canvas id="chart" role="img" aria-label="Eight channels, 240 milliseconds. Click near a marker or use previous and next spike."></canvas></div>
   <div class="legend">${keys([[mint,'Unit A'],[blue,'Unit B'],[orange,'Rejected']])}<button id="filter"></button></div></section>
   <aside class="panel"><div class="bar"><h2>Spike inspector</h2><div class="seg">
   <button id="prev" aria-label="Previous spike">←</button><button id="next" aria-label="Next spike">→</button></div></div>
   <div class="pad"><div class="flex"><b id="identity"></b><span class="mono" id="stamp"></span></div>
   <div class="wave"><canvas id="wave" role="img" aria-label="High-pass waveform with three feature points"></canvas></div>
   <div class="grid" id="features"></div></div>
   <div class="pad"><div class="flex"><h3>Channel quality</h3><small>Noise σ</small></div>
   <div class="short"><canvas id="noise" role="img" aria-label="Noise in ADC codes. Channel 8 exceeds the rejection limit."></canvas></div>
   <p id="quality"></p></div></aside>`
  $('chart').onclick=e=>{
    let box=$('chart').getBoundingClientRect(),ch=clamp(Math.floor((e.clientY-box.top-12)/((box.height-44)/8)),0,7)
    let point=(e.clientX-box.left-53)/(box.width-69)
    let ids=s.events.map((v,i)=>i).filter(i=>s.events[i][1]===ch&&(!clean||s.keep[i]))
    if(!ids.length)return
    let dist=i=>Math.abs(pos(i)-point)
    choose(ids.reduce((a,b)=>dist(a)<dist(b)?a:b))
  }
  $('prev').onclick=()=>move(-1); $('next').onclick=()=>move(1)
  $('waves').onclick=()=>{raster=false;render()}
  $('raster').onclick=()=>{raster=true;render()}
  $('filter').onclick=()=>{clean=!clean;if(clean&&!s.keep[eventID])move(1);render()}
}
const pos=i=>(s.events[i][0]-s.sample_start)/4800
function choose(i){pause();eventID=i;at=pos(i);render()}
function move(step){
  let i=eventID
  do {i=(i+step+s.events.length)%s.events.length} while(clean&&!s.keep[i]&&i!==eventID)
  choose(i)
}
function drawSignals(){
  time((at*240).toFixed(1)+' ms','240 ms')
  $('waves').setAttribute('aria-pressed',!raster);$('raster').setAttribute('aria-pressed',raster)
  $('filter').textContent=clean?'Show rejected':'Hide rejected'
  $('filter').setAttribute('aria-pressed',clean)
  const {w,h,path,label,dot,c,grid}=setup('chart'),L=53,W=w-L-16,H=h-44,Y=12,dy=H/8
  let [n,ch,...v]=s.events[eventID],unit=s.unit[eventID],color=unit<0?orange:unit?blue:mint
  c.fillStyle='#172933';c.fillRect(0,Y+ch*dy,w,dy)
  grid(w<500?4:8,8,L,Y,W,H)
  const ticks=w<500?4:8
  for(let i=0;i<=ticks;i++)label(i*240/ticks+(i===ticks?' ms':''),L+W*i/ticks,h-15,gray,i===ticks?'right':'center')
  for(let k=0;k<8;k++){
    const y=Y+(k+.5)*dy
    label('CH 0'+(k+1),10,y,k===ch?white:k===7?orange:gray,'left',10)
    const trace=s.raw[k]
    if(!raster&&!(clean&&k===7)){
      // Min/max per display column preserves narrow troughs at phone resolution.
      const width=Math.max(1,Math.round(W))
      c.beginPath()
      for(let i=0;i<width;i++){
        let lo=512,hi=-512
        for(let j=Math.floor(i*4800/width);j<Math.floor((i+1)*4800/width);j++){
          const a=trace[j];lo=Math.min(a,lo);hi=Math.max(a,hi)
        }
        const scale=a=>y-clamp(a/115,-1,1)*dy*.45
        c.lineTo(i+L,scale(hi));c.lineTo(i+L,scale(lo))
      }
      c.strokeStyle=k===ch?'#c5f1eb':k===7?'#ba8864':'#79a6b7';c.lineWidth=.93;c.stroke()
    } else if(clean&&k===7)label('Masked · high noise',L+8,y,gray)
  }
  s.events.forEach((e,i)=>{
    if(clean&&!s.keep[i])return
    const x=L+W*pos(i),y=Y+dy*e[1],t=s.keep[i]?(s.unit[i]?blue:mint):orange
    if(raster)path([[x,y+dy*.2],[x,y+dy*.8]],t,2.3)
    else dot(x,y+6,2.7,t)
    if(i===eventID)dot(x,y+(raster?dy*.5:6),6,t,true)
  })
  const bar=L+W*at;path([[bar,Y],[bar,Y+H]],white,1.1);dot(bar,Y,3,white)
  $('identity').textContent='CH 0'+(ch+1)+'   /   '+(unit<0?'Rejected':unit?'Unit B':'Unit A')
  $('identity').style.color=color
  $('stamp').textContent='Sample '+n.toLocaleString('en-US')
  const a=setup('wave'),x=t=>12+(t+12)*(a.w-24)/28,y=b=>a.h*.50-clamp(b,-130,130)*a.h*.0033
  a.grid(4,2,12,14,a.w-24,a.h-28)
  let q=n-s.sample_start
  a.c.setLineDash([4,4]);a.path([[12,y(-35)],[a.w-12,y(-35)]],orange);a.c.setLineDash([])
  a.label('−35',a.w-12,y(-35)+10,orange,'right',10)
  a.path(Array.from({length:29},(_,j)=>[x(j-12),y(s.residual[ch][q+j-12]||0)]),color,2.4)
  for(let i=0;i<3;i++)a.dot(x(v[i+3]),y(v[i]),4,white)
  $('features').innerHTML=['Pre-peak','Trough','Rebound'].map((name,i)=>`<div><span>${name}</span><b>${v[i]} ADC</b><span>${(v[i+3]/20).toFixed(2)} ms</span></div>`).join('')
  const b=setup('noise')
  s.channels.forEach((r,i)=>{
    const dx=b.w/8,t=r.sigma*4.2,x=(i+.5)*dx
    b.c.fillStyle=r.usable?(i===ch?mint:'#517988'):orange
    b.c.fillRect(x-dx*.30,83-t,dx*.6,t)
    b.label(r.sigma.toFixed(1),x,74-t,r.usable?white:orange,'center',10)
    b.label(i+1,x,97,gray,'center',10)
  })
  $('quality').textContent='CH 08 exceeds the 11-code noise limit. '+s.keep.filter(x=>x).length+' of '+s.events.length+' events retained in this trial.'
}
function labels(){
  heading('Label audit','Compare the recorded cue with a prediction made without that training fold.',
    [['Training trials','80'],['Injected errors','12'],['Flag precision',pct(mean('labels.precision'))]],
    'SIMULATED · Large cue errors · Five seeds for precision · No automatic relabeling')
  $('view').innerHTML=`<section class="panel"><div class="bar"><h2>Training trials</h2><button id="reveal"></button></div>
    <div class="pad"><div class="heat" id="matrix"></div>
    <p id="matrixText"></p><div class="audit flex"><label for="decision">Review decision</label>
    <select id="decision"><option value="">No decision</option><option value="keep">Keep original</option><option value="uncertain">Uncertain</option>
    ${s.tuning.map((v,i)=>`<option value="${i}">Propose ${45*i}°</option>`).join('')}</select><button id="download" disabled>Export review</button></div>
    <p>Decisions stay in this tab until you reload. Export a copy to keep them. The original cue and scores stay unchanged.</p></div><div class="legend">${keys([[mint,'No warning'],[orange,'Review'],[white,'Selected']])}</div></section>
    <aside class="panel"><div class="bar"><h2 id="trial"></h2><span id="labelStatus" class="mark"></span></div>
    <div class="pad"><div style="height:226px"><canvas id="compass" aria-label="Comparison of cue and forecast direction"></canvas></div>
    <div class="flex" id="angles"></div><p>Flag if the predicted vector is longer than 0.28 and disagrees with the cue by over 90°. This fixture injects offsets of 135° to 225°.</p>
    <p>Screening is a review prompt. A model can also be wrong.</p></div></aside>`
  $('matrix').innerHTML=s.flagged.slice(0,80).map((flag,i)=>`<button class="${flag?'unsafe':''}" aria-label="Trial ${i+1}${flag?', review':''}">${i+1}</button>`).join('')
  Array.from($('matrix').children).forEach((b,i)=>b.onclick=()=>{pause();at=i/79;render()})
  $('decision').onchange=e=>{
    pause()
    if(e.target.value==='')reviews.delete(trial)
    else reviews.set(trial,{trial_index:trial,session_seed:s.seed,original_cue:s.cue[trial],
      flagged:s.flagged[trial],truth_visible:reveal,truth_ever_shown:truthShown,decision:e.target.value,
      decided_utc:new Date().toISOString()})
    render()
  }
  $('download').onclick=()=>{
    const body={version:'spikestack.review/0.1',source:'SIMULATED',method:'manual',
      raw_sha256:s.raw_sha256,trial_index_base:0,angle_unit:'index × 45 degrees',entries:[...reviews.values()]}
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(body,null,2)],{type:'application/json'}))
    a.download='SpikeStack-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  $('reveal').onclick=()=>{reveal=!reveal;truthShown ||= reveal;render()}
}
function drawLabels(){
  trial=Math.round(at*79)
  time('Trial '+(trial+1),'80 trials')
  $('reveal').textContent=reveal?'Hide truth':'Reveal truth'
  $('trial').textContent='Trial '+(trial+1)
  $('decision').value=reviews.get(trial)?.decision??''
  $('download').disabled=!reviews.size
  $('download').textContent=reviews.size?'Export ('+reviews.size+')':'Export review'
  const wrong=s.cue[trial]!==s.target[trial]
  $('labelStatus').textContent=reveal?(wrong?'Injected error':'Original cue'):(s.flagged[trial]?'Review':'No warning')
  Array.from($('matrix').children).forEach((b,i)=>{
    b.setAttribute('aria-pressed',i===trial)
    b.classList.toggle('reviewed',reviews.has(i))
    b.textContent=(i+1)+(reveal&&s.cue[i]!==s.target[i]?' ×':'')
  })
  $('matrixText').textContent=reveal?'× marks each injected error. '+s.flagged.filter((f,i)=>f&&s.cue[i]!==s.target[i]).length+' of 12 were flagged in this session.':'Amber marks a disagreement in a held training fold. Select a trial to inspect its angle.'
  const a=setup('compass'),x=a.w/2,y=109
  for(const r of [42,84])a.dot(x,y,r,line,true)
  for(let i=0;i<8;i++){
    const [dx,dy]=s.tuning[i]
    a.path([[x,y],[x+dx*84,y-dy*84]],line)
    a.label(i*45+'°',x+dx*104,y-dy*99,gray,'center',10)
  }
  const vec=s.oof[trial],theta=Math.atan2(vec[1],vec[0])
  const angles=[['Cue',s.cue[trial]*45,orange,78],['Predicted',Math.round((360+theta*180/Math.PI)%360),blue,69]]
  if(reveal)angles.push(['Truth',s.target[trial]*45,mint,54])
  $('angles').innerHTML=angles.map(([t,angle,col,r])=>{
    let k=angle*Math.PI/180,xe=x+Math.cos(k)*r,ye=y-Math.sin(k)*r
    a.path([[x,y],[xe,ye]],col,3);a.dot(xe,ye,4,col)
    return `<span style="color:${col}">${t} ${angle}°</span>`
  }).join('')
}
const names={time:'Time only',ridge:'Ridge',kalman:'Kalman',gru:'GRU',selective:'Selective',selective_ssl:'Pretrained',transformer:'Transformer'}
function decode(){
  heading('Reach decoding','Recorded spike counts and predicted hand velocity during a single reach.',
    [['Spike columns','122'],['Training','250'],['Validation','249']],
    'MC_Maze_Large · Churchland & Kaufman via CATNIP · CC BY 4.0 · Internal validation')
  $('view').innerHTML=`<section class="panel"><div class="bar"><h2>Spike raster & horizontal velocity</h2><span class="mono">5 ms bins</span></div>
  <div class="chart"><canvas id="chart" aria-label="Measured count raster, recorded and predicted horizontal velocity against target time"></canvas></div>
  <div class="legend">${keys([[mint,'Measured, processed'],[orange,'Predicted'],[gray,'Unscored margins']])}</div>
  <div class="pad"><h3>How the clocks line up</h3><p id="clocks"></p></div></section>
  <aside class="panel"><div class="bar"><h2>Velocity R²</h2><span class="mark mint">249 reaches</span></div>
  <div class="pad"><small>Validation · both axes</small>
  <div class="models">${Object.entries(m.scores).map(([k,v])=>`<div class="model ${k==='selective'?'current':''}"><span>${names[k]}</span><div><i style="width:${clamp(v*100,0,100)}%"></i></div><b>${fmt(v)}</b></div>`).join('')}</div>
  <p>The replay uses the selective decoder, seed 11, on the first validation reach. Scores average fits on the same split. The pretrained variant adds a next-count task.</p></div>
  <div class="pad"><h3>What the score covers</h3><p>The transformer uses longer history and reach position. Its 95% bootstrap interval is ${m.metrics.transformer.r2_ci95.map(fmt).join('–')} across reaches from this animal. No hidden NLB evaluation.</p></div></aside>`
  $('chart').onclick=e=>{pause();at=clamp((e.offsetX-35)/(e.currentTarget.clientWidth-52),0,1);render()}
}
function drawDecode(){
  const a=setup('chart'),d=m.demo,j=Math.round(at*109)
  const x=i=>35+(a.w-52)*i/109,H=a.h*.42,Y=a.h*.757
  time((5*j-100)+' ms','+445 ms')
  a.grid(5,4,35,34,a.w-52,H)
  a.label('SPIKE COUNTS   /   122 COLUMNS',16,16)
  d.counts.forEach((row,i)=>row.forEach((v,k)=>{
    if(v)a.path([[x(i),34+H*k/122],[x(i),34+H*(k+1)/122]],v>1?white:mint,2)
  }))
  a.label('X VELOCITY   /   SOURCE UNITS',16,H+54)
  const A=H+69,B=a.h-32
  a.grid(5,2,35,A,a.w-52,B-A)
  a.c.fillStyle='#78849326'
  for(const [lo,hi] of [[0,16],[94,109]])a.c.fillRect(x(lo),A,x(hi)-x(lo),B-A)
  const peak=Math.max(...d.velocity.concat(d.prediction).map(row=>Math.abs(row[0])))
  const y=v=>(A+B)/2-v*(B-A)/2.2/peak
  for (const [v,col] of [[d.velocity,mint],[d.prediction,orange]]){
    a.path(v.map((p,i)=>[x(i),y(p[0])]),col,2.2)
    a.dot(x(j),y(v[j][0]),4,col)
  }
  a.path([[x(j),29],[x(j),B]],white)
  for(const i of [0,20,40,60,80,100])a.label(i*5-100,x(i),a.h-15,gray,'center',10)
  $('clocks').textContent=`Target ${j*5-100} ms relative to movement onset. The spike bin above it begins at ${j*5-180} ms. Predictions use history ending before that bin. Shaded margins are excluded from scoring.`
}
function cursor(){
  heading('Closed-loop cursor','Compare the same target sequence with frozen or adaptive feedback.',
    [['Targets','08'],['Attempts','32'],['Update','15 ms']],
    'SIMULATED · Target-conditioned replay · Throughput excludes radio and human reaction time')
  $('view').innerHTML=`<section class="panel"><div class="bar"><h2>Center-out replay</h2><select id="attempt" aria-label="Select reach">${s.cursor.frozen.map((p,i)=>`<option value="${i}">Reach ${i+1} of 32</option>`).join('')}</select></div>
  <div class="chart duo"><div><canvas id="frozen" aria-label="Frozen cursor"></canvas></div><div><canvas id="adaptive" aria-label="Adaptive cursor"></canvas></div></div>
  <div class="legend">${keys([[orange,'Frozen'],[mint,'Co-adaptive'],[white,'Target']])}</div><div class="pad"><h3>Inside the feedback loop</h3>
  <p>Goal direction selects a held-out spike-count bin from the shifted simulation. Each update moves the cursor. After a reach, early steering error adjusts two rotations, one for the simulated user and one for the decoder.</p></div></section>
  <aside class="panel"><div class="bar"><h2>Task throughput</h2><small>bits / s</small></div><div class="pad">
  <div class="flex">${['frozen','adaptive'].map((k,i)=>`<div><small>${i?'Adaptive':'Frozen'}</small><div class="stat ${i?'mint':'amber'}">${mean('cursor.'+k+'.bits_s').toFixed(2)}</div></div>`).join('')}</div>
  <p>Mean of five simulated seeds. Targets must be reached within 120 updates. Timeouts count toward total time.</p>
  <p id="rotation"></p></div><div class="pad"><h3>Latent trajectory</h3><div class="wave"><canvas id="latent" aria-label="First two principal components of trial 81"></canvas></div><p>Separate reference · two count components for trial 81. Projection fitted on training trials only.</p></div></aside>`
  $('attempt').value=reach
  $('attempt').onchange=e=>{reach=Number(e.target.value);pause();at=0;render()}
}
function drawCursor(){
  const n=Math.max(...['frozen','adaptive'].map(k=>s.cursor[k][reach].bins)),j=Math.round(at*n)
  time((15*j)+' ms',(15*n)+' ms')
  for(const key of ['frozen','adaptive']){
    const a=setup(key),p=s.cursor[key][reach],x=a.w/2,y=a.h/2
    const r=Math.min(a.w,a.h-32)*.36,c=key==='frozen'?orange:mint
    const xy=v=>[x+r*v[0],y-r*v[1]]
    a.label(key.toUpperCase(),x,22,c,'center',12)
    for(const radius of [.33,.66,1])a.dot(x,y,r*radius,line,true)
    s.tuning.forEach((v,i)=>{
      const [tx,ty]=xy(v)
      a.dot(tx,ty,r*.16,i===p.direction?white:'#465460',true)
      if(i===p.direction)a.dot(tx,ty,3,white)
    })
    const route=p.path.slice(0,j+1).map(xy)
    a.path(route,c,2.3)
    a.dot(...route[route.length-1],5,c)
    a.label(j>=p.bins?(p.hit?'Hit':'Timeout')+' · '+(p.bins*15)+' ms':j+' updates',x,a.h-18,gray,'center',11)
  }
  const f=s.cursor.adaptive[reach]
  $('rotation').textContent='At launch, decoder rotation '+Math.round(f.rotation*180/Math.PI)+'° and user correction '+Math.round(f.user*180/Math.PI)+'°.'
  const a=setup('latent'),pts=s.latent[s.trial]
  const coords=[0,1].map(k=>pts.map(v=>v[k]))
  const project=(k,i,L)=>12+(L-24)*(coords[k][i]-Math.min(...coords[k]))/Math.max(.001,Math.max(...coords[k])-Math.min(...coords[k]))
  const trace=pts.map((p,i)=>[project(0,i,a.w),a.h-project(1,i,a.h)])
  a.grid(5,3,9,9,a.w-18,a.h-18);a.path(trace,'#465a72',1.4)
  const idx=Math.round(at*(trace.length-1));a.path(trace.slice(0,idx+1),blue,2)
  a.dot(...trace[idx],4,mint)
}
let damaged=false,lanes=1024
function bench(){
  heading('Engineering bench','David T Phung  /  Embedded systems, neural data and interaction design.',[],
    'SSK2 · Simulation with measured host timing · No implant or radio attached')
  $('view').innerHTML=`<section class="panel"><div class="bar"><h2>From channel to cursor</h2><label>Channels &nbsp;
  <select id="lanes" aria-label="Channel budget"><option>8</option><option>64</option><option>256</option><option>1024</option></select></label></div>
  <div class="pad"><div class="pathway">${[['01','ADC','20 kHz'],['02','Filter','Q8'],['03','Extrema','6 values'],['04','Transport','15 ms'],['05','Decode','2 axes']].map(a=>`<div><small>${a[0]}</small><b>${a[1]}</b><span>${a[2]}</span></div>`).join('')}</div>
  <p id="budget"></p>
  <p id="linktest"></p></div>
  <div class="pad"><div class="flex"><h2>Packet integrity</h2><button id="flip">Flip one bit</button></div>
  <p>Scrub the 16 frames of the eight-channel excerpt. Inject a fault in the displayed copy to test rejection.</p>
  <div id="hex" class="mono"></div><div class="flex"><b id="crc"></b><span id="crcValue" class="mono"></span></div>
  <p id="wire"></p></div></section>
  <aside class="panel"><div class="bar"><h2>Engineering evidence</h2></div>
  <div class="pad"><small class="mint">01  /  Embedded C</small>
  <p>1,024-channel burst test · 65,536 randomized frames. Median host time ${(host.elapsed.fused_total.p50_us/1000).toFixed(2)} ms per 15 ms input bin. Stream and DMA buffers use ${(host.bytes.stream+host.bytes.dma).toLocaleString('en-US')} bytes. Target power remains unmeasured.</p><a href="#signals">Inspect features →</a></div>
  <div class="pad"><small class="mint">02  /  Data quality</small>
  <p>Correct identity across five seeds · ${(100*mean('sorting.online.matched_accuracy')).toFixed(2)}% of matched spikes, ${(100*mean('sorting.online.all_truth_accuracy')).toFixed(2)}% of all injected spikes.</p><a href="#labels">Review a label →</a></div>
  <div class="pad"><small class="mint">03  /  Software & interaction</small>
  <p>Seven decoder comparisons on a separate macaque recording. Paired simulations compare cursor paths and timeouts under feedback.</p><a href="#decode">Compare models →</a> &nbsp; <a href="#cursor">Replay task →</a></div></aside>`
  $('lanes').value=lanes
  $('lanes').onchange=e=>{lanes=Number(e.target.value);render()}
  $('flip').onclick=()=>{pause();damaged=!damaged;render()}
}
function checksum(data){
  let v=-1
  for(const byte of data){
    v^=byte
    for(let n=0;n<8;n++)v=(v>>>1)^((v&1)?0xedb88320:0)
  }
  return (v^-1)>>>0
}
function drawBench(){
  const frame=Math.min(15,Math.floor(at*16)),rawRate=lanes*.2
  time('Bin '+(frame+1),'16 bins')
  $('facts').innerHTML=facts([['Packed input',rawRate.toFixed(1)+' Mbit/s'],['Link budget','1 Mbit/s'],['Reduction',rawRate.toFixed(1)+'×']])
  $('budget').textContent=`${lanes} × 20,000 scans/s × 10 bits. Each raw bin needs ${(375*lanes).toLocaleString('en-US')} bytes. An assumed 1 Mbit/s link carries at most 1,875 bytes per bin before radio overhead.`
  const rate=mean('transport.bit_s')*lanes/8
  $('linktest').textContent=`If the measured simulation traffic per channel simply scaled, events would need ${(rate/1e6).toFixed(3)} Mbit/s. ${rate>1e6?'Over budget.':'Within that nominal budget.'} Linear estimate only. Cursor task bits/s measure a different quantity.`
  const bytes=Uint8Array.from(atob(frames[frame]), c=>c.charCodeAt(0)),view=new DataView(bytes.buffer)
  if(damaged)bytes[10]^=1
  const end=bytes.length-4,crc=checksum(bytes.subarray(0,end)),stored=view.getUint32(end,true)
  let valid=crc===stored&&view.getUint32(0,true)===s.sample_start/300+frame&&view.getUint32(6,true)===end-10
  $('hex').innerHTML=Array.from(bytes.slice(0,48),(n,i)=>`<span class="${damaged&&i===10?'error':i<10?'blue':i>=end?'amber':'mint'}">${n.toString(16).padStart(2,'0')}</span>`).join('')
  $('crc').className=valid?'mint':'amber'
  $('crc').textContent=valid?'Valid · '+view.getUint16(4,true)+' events':'Rejected · no events delivered'
  $('crcValue').textContent='CRC32  '+crc.toString(16).padStart(8,'0')
  $('flip').textContent=damaged?'Restore frame':'Flip one bit'
  $('wire').textContent=`${bytes.length} bytes · ${end>44?'First 48 bytes shown. ':''}Header in blue. Expected checksum ${stored.toString(16).padStart(8,'0')}.`
}

function render(){
  ;({signals:drawSignals,labels:drawLabels,decode:drawDecode,cursor:drawCursor,bench:drawBench,live:drawLink,review:drawReview,stress:drawStress,runs:drawRuns,datasets:()=>{}})[page]()
}
function pause(){
  playing=false;cancelAnimationFrame(animation);$('play').classList.remove('running');$('play').setAttribute('aria-label','Play replay')
}
function visit(){
  pause()
  const key=location.hash.slice(1)
  page=pages.includes(key)||Object.hasOwn(sections,key)?key:'live'
  const labView=Object.hasOwn(sections,page)
  $('subnav').hidden=!labView
  $('subnav').innerHTML=labView?Object.entries(sections).map(([id,label])=>
    `<a href="#${id}" ${id===page?'aria-current="page"':''}>${label}</a>`).join(''):''
  document.querySelector('.timeline').hidden=labView&&page!=='live'
  document.body.dataset.page=page
  document.querySelectorAll('nav a').forEach(a=>{
    const on=a.hash==='#'+(labView?'live':page)
    a.classList.toggle('active',on)
    if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
  })
  at={live:.26,review:0,stress:0,datasets:0,runs:0,signals:pos(eventID),labels:trial/79,decode:.42,cursor:1,bench:0}[page]
  ;({signals,labels,decode,cursor,bench,live,review,stress,datasets,runs})[page]()
  render()
}
function tick(t){
  if(!playing)return
  at=Math.min(1,at+Math.max(0,t-last)/1000/duration)
  last=t
  if(page==='signals'){
    let best=Infinity
    s.events.forEach((e,i)=>{if((s.keep[i]||!clean)&&Math.abs(pos(i)-at)<best){best=Math.abs(pos(i)-at);eventID=i}})
  }
  render()
  if(at>=1)pause();else animation=requestAnimationFrame(tick)
}
$('play').onclick=()=>{
  if(playing)return pause()
  if(at>=1)at=0
  playing=true;last=performance.now()
  $('play').classList.add('running');$('play').setAttribute('aria-label','Pause replay')
  animation=requestAnimationFrame(tick)
}
$('scrub').oninput=e=>{
  pause();at=Number(e.target.value)/1000
  if(page==='signals'){
    const ids=s.events.map((e,i)=>i).filter(i=>!clean||s.keep[i])
    eventID=ids.reduce((a,b)=>Math.abs(pos(a)-at)<Math.abs(pos(b)-at)?a:b)
  }
  render()
}
$('speed').textContent='12 s replay'
$('speed').onclick=()=>{
  duration=duration===12?6:duration===6?24:12
  $('speed').textContent=duration+' s replay'
}
$('credit').onclick=()=>{pause();$('notes').textContent=notice;$('info').showModal()}
$('close').onclick=()=>$('info').close()
addEventListener('hashchange',visit)
addEventListener('resize',render)
addEventListener('keydown',e=>{
  if(e.code==='Space'&&!document.querySelector('.timeline').hidden&&!$('info').open&&!e.target.matches('a,input,button,select')){
    e.preventDefault();$('play').click()
  }
})
