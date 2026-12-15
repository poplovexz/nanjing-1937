import {eventAir} from './beats.js'
import {pathFor} from '../config.js'
import tracks from './side.json' with {type:'json'}
import timing from './timing.json' with {type:'json'}

export function pocketMix(bus,onError){
  const layers={}
  for(const [key,base] of Object.entries(bus.channels)){
    const sound=layers[key]=new Audio()
    sound.loop=key==='air'
    const sync=()=>{
      sound.muted=base.muted
      sound.volume=base.volume
    }
    sync()
    base.addEventListener('volumechange',sync)
    if(key!=='voice')sound.src=pathFor('walk/side-'+key+'.mp3')
  }
  let last,token=0
  function stop(){
    token++
    for(const player of Object.values(layers))player.pause()
  }
  function play({kind},time){
    if(last!==kind){
      layers.voice.src=pathFor('walk/'+kind+'-voice.mp3')
      if(eventAir(last)!==eventAir(kind))layers.air.src=pathFor('walk/'+eventAir(kind))
    }
    last=kind
    const id=++token
    for(const player of Object.values(layers)){
      if(!player.loop&&time>=player.duration)continue
      player.currentTime=player.loop&&player.duration?time%player.duration:time
      player.play().catch(error=>{
        if(token===id&&error.name!=='AbortError')onError('请点击播放开启支巷声音。')
      })
    }
  }
  function caption({kind},time){
    const rows=tracks[kind]
    const idx=rows.findLastIndex(([start])=>start<=time)
    if(idx<0)return null
    const [start,role,words]=rows[idx]
    return time<start+timing[kind][idx]?{time:start,role,words}:null
  }
  const time=fallback=>layers.voice.paused?fallback:layers.voice.currentTime
  function ambient(at){
    const sound=layers.air
    if(eventAir(last)!==eventAir())sound.src=pathFor('walk/'+eventAir())
    last=undefined
    sound.currentTime=sound.duration?at%sound.duration:0
    sound.play().catch(()=>{})
  }
  return {play,stop,caption,time,ambient}
}
