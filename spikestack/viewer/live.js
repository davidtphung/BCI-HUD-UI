// Interactive experiments are local to this document. No remote benchmark calls.
const lab = JSON.parse($('packet').textContent).lab
const sections = {live:'Wireless',review:'Blind review',stress:'Adaptation',datasets:'Recordings',runs:'Run log'}
const modes = {events:'Event features',counts:'Unit counts',latent:'2D projection',auto:'Adaptive'}
const auditURL='https://github.com/davidtphung/BCI-HUD-UI/tree/claw/spikestack/'
const linkColors = {ok:mint,full:'#9a9fff',lost:'#ff8096',late:orange}
const stateNames = {ok:'On time',full:'Queue full',lost:'Erased',late:'Late'}
const linkConfig = {rate:32, loss:5, slots:3}
let selected='auto', comparison, crcReport=null
function downloadJSON(name,data){
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url;a.download=name+'.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),1500)
}
function labHeader(title,sub,details,type){
  heading(title,sub,details,'Local research demo · No implant or wireless device attached')
  $('scope').textContent=type
}
function meter(key,title,min,max,step){
  return `<label class="meter"><span>${title}</span><b id="${key}Value"></b>
  <input type="range" id="${key}" min="${min}" max="${max}" step="${step}" value="${linkConfig[key]}"></label>`
}
function live(){
  labHeader('Live benchmarks','Change the link budget and see which movement signals reach the decoder in time.',[],
    'Simulated link  /  8 channels  /  Seed 11')
  $('view').innerHTML=`<section class="panel"><div class="bar"><h2>Packet timeline</h2><span class="mono sub">384 frames · 15 ms each</span></div>
    <div class="linkPlot"><canvas id="linkPlot" aria-label="Frame latency with a 45 millisecond deadline and a status ribbon for each policy"></canvas></div>
    <div class="legend" id="frameStatus"></div>
    <div class="pad compare"><div class="policy sub"><span>Format</span><span>kbit/s</span><span>On time</span><span>p95 ms</span><span>R²</span></div>
    <div id="policyRows">${Object.keys(modes).map(k=>`<button class="policy" data-mode="${k}"></button>`).join('')}</div>
    <p id="policyNote"></p></div></section>
    <aside class="panel"><div class="bar"><h2>Link conditions</h2><span class="tag">SIMULATED</span></div>
    <div class="pad">${meter('rate','Capacity',8,80,1)}${meter('loss','Burst probability',0,30,1)}${meter('slots','Queue capacity',1,8,1)}
    <div class="flex"><button id="stressRadio">Constrain</button><button id="resetRadio">Reset</button><button id="saveRadio">Export run ↓</button></div></div>
    <div class="pad"><div class="flex"><h3>Browser speed</h3><span class="tag" id="speedType">LOCAL</span></div>
    <div id="crcRate" class="big mint"></div><p id="crcDetails" aria-live="polite"></p>
    <button id="runCrc" class="primary">Run local benchmark</button></div>
    <div class="pad"><h3>Across five simulations</h3><p id="reference"></p>
    <a href="${auditURL}wireless/">Protocol and source →</a></div></aside>`
  document.querySelectorAll('[data-mode]').forEach(button=>button.onclick=()=>{
    selected=button.dataset.mode
    updateRadio()
  })
  for(const id of Object.keys(linkConfig)) $(id).oninput=()=>{linkConfig[id]=Number($(id).value);updateRadio()}
  $('resetRadio').onclick=()=>{Object.assign(linkConfig,{rate:32,loss:5,slots:3});selected='auto';at=.26;updateRadio()}
  $('stressRadio').onclick=()=>{Object.assign(linkConfig,{rate:12,loss:10,slots:2});updateRadio()}
  $('saveRadio').onclick=()=>downloadJSON('SpikeStack-link',{
    profile:'spikestack.local/1',utc:new Date().toISOString(),source:'SIMULATED',seed:lab.input.seed,
    config:linkConfig,deadline_ms:lab.input.deadline,policy:selected,scores:comparison.scores,
    frames:comparison.streams[selected],measured_browser:crcReport
  })
  $('linkPlot').onclick=e=>{
    pause()
    const r=e.currentTarget.getBoundingClientRect()
    at=clamp((e.clientX-r.left-48)/(r.width-64),0,1)
    render()
  }
  $('runCrc').onclick=browserSpeed
  const baseline=lab.radio.sweep['32']
  $('reference').textContent=`At 32 kbit/s, three slots and 5% burst probability, event features reached mean R² ${fmt(baseline.events.r2)} and unit counts ${fmt(baseline.counts.r2)}. The interactive replay uses one seed.`
  speedText()
  updateRadio()
}
function updateRadio(){
  comparison=radio.compare(lab.input,linkConfig)
  const units={rate:' kbit/s',loss:'%',slots:' slots'}
  for (const k of Object.keys(linkConfig)){
    $(k).value=linkConfig[k]
    $(k+'Value').textContent=linkConfig[k]+units[k]
    $(k).setAttribute('aria-valuetext',linkConfig[k]+units[k])
  }
  const q=comparison.scores[selected]
  $('facts').innerHTML=facts([['Delivered',q.ok+'/384'],['p95 latency',q.p95_ms.toFixed(1)+' ms'],['Direction R²',fmt(q.r2)]])
  document.querySelectorAll('[data-mode]').forEach(b=>{
    const key=b.dataset.mode,v=comparison.scores[key]
    b.setAttribute('aria-pressed',key===selected)
    b.innerHTML=[modes[key],v.rate.toFixed(1),pct(v.delivered),v.p95_ms.toFixed(1),fmt(v.r2)].map(x=>`<span>${x}</span>`).join('')
  })
  $('frameStatus').innerHTML=keys(Object.keys(linkColors).map(k=>[linkColors[k],stateNames[k]+' '+q[k]]))
  const notes={
    auto:'Every 48 frames, choose the richest format with at least 41 of 45 recent frames on time in parallel simulations. If none qualify, try the projection.',
    events:'SSK2 carries three amplitudes, three relative times and a screening bit per detection. Delivery preserves the most detail.',
    counts:'Each frame carries 16 one-byte sorted counts. Within-bin timing and waveform features are lost.',
    latent:'Each frame carries two signed bytes fitted to this decoder. The original counts cannot be recovered.'
  }
  $('policyNote').textContent=notes[selected]+' R² scores 24 held trials. Missing frames contribute zero. Latency includes late frames and excludes queue rejections.'
  drawLink()
}
function drawLink(){
  const a=setup('linkPlot'), left=48,right=a.w-16,top=38,bottom=a.h-112
  const items=comparison.streams[selected],n=items.length,idx=Math.round(at*(n-1)),current=items[idx]
  const X=i=>left+(i+.5)*(right-left)/n
  const ceiling=Math.max(60,Math.ceil(Math.max(...items.map(x=>x.ms||0))/30)*30)
  const Y=ms=>bottom-(bottom-top)*ms/ceiling
  time(((idx+1)*.015).toFixed(2)+' s','5.76 s')
  a.label(modes[current.mode]+'  /  '+(idx+1),left,16,white,'left',11)
  a.label(current.ms===null?'Queue full':current.ms.toFixed(1)+' ms',right,16,linkColors[current.state],'right',11)
  for(const ms of [0,ceiling/2,ceiling]){
    a.path([[left,Y(ms)],[right,Y(ms)]],line)
    a.label(ms,39,Y(ms),gray,'right',10)
  }
  const ctx=a.c
  const points=items.map((f,i)=>[X(i),Y(f.ms||0)])
  const grad=ctx.createLinearGradient(0,top,0,bottom)
  grad.addColorStop(0,'#45cfb866');grad.addColorStop(1,'#48d5b70a')
  ctx.beginPath();ctx.moveTo(left,bottom)
  for(const [x,y] of points)ctx.lineTo(x,y)
  ctx.lineTo(right,bottom);ctx.closePath();ctx.fillStyle=grad;ctx.fill()
  for(let i=0;i<n;i++){
    const point=points[i],item=items[i]
    if(i && item.ms!==null && items[i-1].ms!==null)
      a.path([points[i-1],point],item.state==='late'?orange:mint,1.5)
    if(item.state!=='ok')a.dot(...point,1.85,linkColors[item.state])
  }
  ctx.setLineDash([4,5]);a.path([[left,Y(45)],[right,Y(45)]],orange);ctx.setLineDash([])
  a.label('45 ms',right,Y(45)-9,orange,'right',10)
  Object.keys(modes).forEach((k,i)=>{
    const y=bottom+16+i*17
    a.label(['EVT','CNT','2D','AUTO'][i],39,y+5,k===selected?white:gray,'right',10)
    ctx.globalAlpha=k===selected?1:.61
    comparison.streams[k].forEach((p,j)=>{
      ctx.fillStyle=linkColors[p.state];ctx.fillRect(left+j*(right-left)/n,y,Math.max(1,(right-left)/n-.12),10)
    })
    ctx.globalAlpha=1
  })
  for(let i=0;i<=4;i++)a.label((i*1.44).toFixed(2)+'s',left+(right-left)*i/4,a.h-13,gray,i===0?'left':i===4?'right':'center',10)
  a.path([[X(idx),top],[X(idx),a.h-29]],white,1)
  a.dot(...points[idx],3.8,white)
}
function speedText(){
  $('speedType').textContent=crcReport?'MEASURED':'LOCAL'
  $('crcRate').textContent=crcReport?Math.round(crcReport.frames_s).toLocaleString('en-US')+' frames/s':'Ready to test'
  $('crcDetails').textContent=crcReport?`CRC32 over ${crcReport.checked.toLocaleString('en-US')} frames in ${crcReport.ms.toFixed(1)} ms of timed batches. Median batch rate. This tab only.`:
     'Time CRC32 validation on the 16 sample packets. Measures this browser’s JavaScript performance.'
}
async function browserSpeed(){
  pause()
  const button=$('runCrc'),raw=frames.map(x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0)))
  const data=raw.map(b=>[b.subarray(0,b.length-4),new DataView(b.buffer).getUint32(b.length-4,true)])
  button.disabled=true
  crcReport=null
  $('speedType').textContent='TIMING'
  try {
    let checked=0,ms=0
    const rates=[]
    for(let batch=0;batch<17;batch++){
      if(!button.isConnected)return
      const start=performance.now()
      let now,n=0
      do {
        for(const [payload,crc] of data)if(checksum(payload)!==crc)throw Error('Sample checksum failure')
        n+=data.length
        now=performance.now()
      } while(now-start<7 && n<262144)
      if(!(now>start))throw Error('Clock resolution is insufficient')
      if(batch>=2){
        rates.push(1000*n/(now-start))
        checked+=n
        ms+=now-start
      }
      $('crcRate').textContent=Math.round(1000*n/(now-start)).toLocaleString('en-US')+' frames/s'
      $('crcDetails').textContent='Timing packet checks · Batch '+(batch+1)+' of 17'
      await new Promise(resolve=>setTimeout(resolve,25))
    }
    if(button.isConnected){
      crcReport={flag:'MEASURED',method:'CRC32 in this browser',utc:new Date().toISOString(),
        frames_s:[...rates].sort((a,b)=>a-b)[7],checked,ms,batch_rates:rates}
      speedText()
    }
  } catch(e) {
    if(button.isConnected){$('crcRate').textContent='Test stopped';$('crcDetails').textContent=e.message}
  } finally {button.disabled=false;if(button.isConnected&&!crcReport)$('speedType').textContent='STOPPED'}
}
