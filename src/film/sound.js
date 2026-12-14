import {events,randomSeries,config,length,ramp,tau,soundCues,shots} from './score.js'

// The same sample clock is used for real-time playback and the exported film.
export const footLevel=.12
export function soundscape(stem='mix'){
  const hz=config.audioRate
  const samples=new Float32Array(hz*length)
  const rnd=randomSeries()
  const noise=()=>rnd()*2-1
  const at=id=>shots.find(s=>s.id===id).time
  const home=at('room'),road=at('road'),quay=at('quay'),water=at('water'),end=at('end')
  let wind=0,sea=0,high=0,slow=0
  const lap=t=>Math.sin(t*1.42+.85*Math.cos(t*.88))
  for(let i=0;i<samples.length;i++){
    const t=i/hz
    wind+=.026*(noise()-wind)
    slow+=.019*(wind-slow)
    high+=.39*(noise()-high)
    sea+=.087*(high-sea)
    const outdoors=1-ramp(home-.6,home+.83,t)+ramp(road-1,road+.76,t)
    const river=1-ramp(home-.63,home+.57,t)+ramp(quay-1,quay+.44,t)
    const waves=.38+.19*lap(t)+.15*Math.sin(.74*t)
    const breeze=.34+.12*lap(.5*t)+.12*Math.cos(.31*t)
    const rush=river*(sea*.24+high*.049)*waves*(1+.58*ramp(water,water+1,t))
    const deep=(wind-slow)*breeze*(.29+.42*outdoors)
    if(stem!=='feet')samples[i]=deep+rush+slow*.32
  }

  function impact(t,volume,tail,frequency,brightness,foot=false){
    if(foot)volume*=stem==='mix'?footLevel:stem==='feet'?1:0
    else if(stem==='feet')volume=0
    const begin=Math.floor(hz*t)
    const size=Math.ceil(tail*hz)
    let low=0,mid=0
    for(let j=0;j<size&&j+begin<samples.length;j++){
      const s=j/hz
      const f=j/size
      const n=noise()
      mid+=brightness*(n-mid)
      low+=.04*(mid-low)
      const resonant=Math.sin(tau*frequency*s*(1-.21*f))
      const transient=(mid-low)*Math.exp(-21*f)
      const wave=(low*2.6+.27*resonant)*Math.exp(-6.4*f)
      samples[j+begin]+=volume*(wave+transient)*ramp(0,.002,s)
    }
  }
  const steps=(a,b,volume,shift)=>{
    for(let t=a;t<b;t+=events.step+shift){
      const start=t+.034*noise()
      impact(start,volume*(.68+rnd()*.3),.31,68+27*rnd(),.24,true)
      impact(start+.074,volume*.38,.265,103+rnd()*41,.35,true)
    }
  }
  steps(home+.39,home+3.17,.35,0)
  steps(home+5.58,road,.31,0)
  steps(home+6.4,road,.18,.031)
  for(let row=0;row<6;row++)steps(road+.097*row,quay-.08,.25/(1+row*.29),.019*noise())
  steps(quay+.06,events.sit+2,.18,.01)
  steps(at('bound')+3.64,at('bank'),.154,.017)
  for(let i=0;i<42;i++)impact(events.sit+.68+3.06*rnd(),.035,.44,56+rnd()*30,.12)
  for(const t of soundCues){
    const vol=.73+.18*noise()
    impact(t,vol,.49,73+rnd()*30,.58)
    impact(t+.033,vol*.55,.66,58+rnd()*18,.24)
    impact(t+.21,vol*.24,1.05,43+rnd()*19,.084)
    impact(t+.43,vol*.12,1.35,57+rnd()*17,.076)
  }
  for(let i=0;i<85;i++)impact(events.fire+.66+(water-events.fire-.78)*rnd(),rnd()*.084,.14,128+rnd()*84,.6)
  for(let i=0;i<samples.length;i++){
    const t=i/hz
    const fade=ramp(0,1.05,t)*ramp(end+2.7,end-.55,t)
    samples[i]=.83*fade*Math.tanh(samples[i]*1.43)
  }
  return samples
}

export function soundtrack(worker,onReady){
  let audio,source,buffer,gain,pcm,muted=false
  function prepare(){
    if(audio&&pcm&&!buffer){
      buffer=audio.createBuffer(1,pcm.length,config.audioRate)
      buffer.copyToChannel(pcm,0)
      pcm=null
    }
  }
  worker.onmessage=({data})=>{
    pcm=data
    worker.terminate()
    prepare()
    onReady()
  }
  function stop(){
    if(source){source.stop();source.disconnect();source=null}
  }
  function unlock(){
    if(!window.AudioContext)return
    if(!audio){
      audio=new AudioContext()
      gain=audio.createGain()
      gain.gain.value=muted?0:config.level
      gain.connect(audio.destination)
      prepare()
    }
    if(audio.state!=='running')audio.resume().catch(()=>{})
  }
  function start(t,speed){
    stop()
    if(!audio||muted||!buffer)return
    source=audio.createBufferSource()
    source.buffer=buffer
    source.playbackRate.value=speed
    source.connect(gain)
    source.start(0,t)
  }
  function mute(value){
    muted=value
    if(gain)gain.gain.value=value?0:config.level
    if(muted)stop()
  }
  return {start,stop,mute,unlock}
}
