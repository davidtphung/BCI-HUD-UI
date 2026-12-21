let context:AudioContext|undefined
export function enableAudio(){
  if(!window.AudioContext)return
  context??=new AudioContext()
  if(context.state==='suspended')void context.resume()
  return context
}
export function tone(freq:number,length:number,type:OscillatorType='sine',volume=.1,delay=0){
  const ctx=enableAudio()
  if(!ctx)return
  const o=ctx.createOscillator(),g=ctx.createGain(),start=ctx.currentTime+delay
  o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.0001,start)
  g.gain.exponentialRampToValueAtTime(volume,start+Math.min(.01,length*.15))
  g.gain.exponentialRampToValueAtTime(.0001,start+length)
  o.connect(g);g.connect(ctx.destination);o.start(start);o.stop(start+length)
}
export function detent(id:number,ok:boolean){tone(ok?[700,310,420,520,610,840][id]:165,.012,'triangle',.26)}
export const notes=['C','D','E','G','A','C′','D′','E′']
export function playNote(i:number,voice:number){
  const base=261.626*2**([0,2,4,7,9,12,14,16][i]/12)
  if(voice===2){tone(base/2,.9);tone(base*.75,.9);tone(base,.9)}
  else{tone(base,voice?.36:1,voice?'triangle':'sine',.15);tone(base*2.01,.45,'sine',.03)}
}
