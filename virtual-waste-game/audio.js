let ctx,master,noise,wind,rustle,hum,water,enabled=true
function layer(type,hz){
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
 source.buffer=noise;source.loop=true;filter.type=type;filter.frequency.value=hz
 gain.gain.value=0;source.connect(filter).connect(gain).connect(master);source.start()
 return {gain:gain.gain,hz:filter.frequency}
}
export function unlock(){
 if(!ctx){
  ctx=new AudioContext()
  master=ctx.createGain();master.connect(ctx.destination)
  noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
  const b=noise.getChannelData(0)
  for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1
  wind=layer('lowpass',360);rustle=layer('bandpass',2800);hum=layer('lowpass',130);water=layer('bandpass',3200)
 }
 if(ctx.state==='suspended')ctx.resume()
}
export function toggle(){
 unlock();enabled=!enabled;master.gain.value=+enabled;return enabled
}
export function snap(freq=2800,length=.08){
 if(!ctx)return
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
 source.buffer=noise;filter.type='bandpass';filter.frequency.value=freq
 gain.gain.value=.52;gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+length)
 source.connect(filter).connect(gain).connect(master);source.start(0,Math.random());source.stop(ctx.currentTime+length)
}
export function chime(freq,length,delay=0){
 if(!ctx)return
 const osc=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+delay
 osc.frequency.value=freq
 gain.gain.setValueAtTime(.035,start)
 gain.gain.exponentialRampToValueAtTime(.0001,start+length)
 osc.connect(gain).connect(master);osc.start(start);osc.stop(start+length)
}
export function updateSound(fan,pull,flow=0){
 if(!ctx)return
 const t=ctx.currentTime
 water.gain.setTargetAtTime(flow*(.069+.007*Math.sin(t*21)),t,.07)
 water.hz.setTargetAtTime(2600+Math.sin(t*4)*320,t,.08)
 wind.gain.setTargetAtTime(fan*.055,t,.1)
 wind.hz.setTargetAtTime(240+fan*105,t,.1)
 hum.gain.setTargetAtTime(pull*.13,t,.03)
 rustle.hz.setTargetAtTime(1250+pull*590,t,.025)
 rustle.gain.setTargetAtTime(pull*(.024+.01*Math.sin(t*75)),t,.025)
}
