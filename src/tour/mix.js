import book from './voicebook.json' with {type:'json'}
import lengths from './lengths.json' with {type:'json'}
import {config} from '../film/score.js'
import {footLevel} from '../film/sound.js'
import {pathFor} from '../config.js'

const defaults={voice:1,air:.27,feet:footLevel}
const stems=Object.keys(defaults)
export function lineAt(id,second){
  const lines=book.sites[id].lines
  const n=lines.findLastIndex(([start])=>start<=second)
  if(n<0)return null
  const [start,role,words,actor]=lines[n]
  const elapsed=second-start
  if(elapsed>lengths[id][n])return null
  return {role,words,actor,elapsed}
}
export function mixer(onError){
  const channels=Object.fromEntries(stems.map(k=>[k,new Audio()]))
  for(const [stem,media] of Object.entries(channels)){
    media.hidden=true
    media.dataset.stem=stem
    document.body.append(media)
  }
  const volumes={...defaults}
  const key='nanjing.audio.v2'
  let silent=false,run=0
  try{
    const snapshot=JSON.parse(localStorage.getItem(key))
    for(const k of stems)if(snapshot?.[k]>=0&&snapshot?.[k]<=1)volumes[k]=snapshot[k]
  }catch{}
  function apply(){
    for(const k of stems){
      channels[k].muted=silent
      channels[k].volume=volumes[k]*(k==='feet'?config.level:1)
    }
  }
  function setLevel(k,value){
    volumes[k]=value
    apply()
    try{localStorage.setItem(key,JSON.stringify(volumes))}catch{}
  }
  function stop(){
    run++
    for(const a of Object.values(channels))a.pause()
  }
  function load(id,base='audio/'){
    stop()
    for(const k of stems){
      const media=channels[k]
      media.preload='auto'
      media.src=pathFor(base+id+'-'+k+'.mp3')
      media.load()
    }
    apply()
  }
  function start(t,rate){
    const token=++run
    for(const a of Object.values(channels)){
      a.playbackRate=rate
      a.preservesPitch=true
      if(Math.abs(t-a.currentTime)>.024)a.currentTime=t
      a.play().catch(error=>{
        if(token===run&&error.name!=='AbortError')onError('声音未能播放，请再点一次播放按钮。')
      })
    }
  }
  function align(t){
    for(const media of Object.values(channels)){
      if(media.readyState>=2&&!media.paused&&Math.abs(media.currentTime-t)>.24)media.currentTime=t
    }
  }
  function mute(value){silent=value;apply()}
  return {channels,load,start,stop,align,mute,volumes,setLevel}
}
export function audioPanel(bus){
  const $=selector=>document.querySelector(selector)
  const panel=$('#mix')
  const control=$('#balance')
  const close=()=>{panel.hidden=true;control.setAttribute('aria-expanded','false')}
  control.onclick=()=>{
    if(!panel.hidden)return close()
    panel.hidden=false
    control.setAttribute('aria-expanded','true')
  }
  window.addEventListener('pointerdown',e=>{if(!panel.contains(e.target)&&!control.contains(e.target))close()})
  window.addEventListener('keydown',e=>{if(e.key==='Escape')close()})
  const draw=()=>{
    for(const k of stems){
      const el=$('#level-'+k)
      el.value=Math.round(bus.volumes[k]*100)
      el.nextElementSibling.textContent=el.value+'%'
    }
  }
  for(const k of stems){
    $('#level-'+k).oninput=e=>{
      bus.setLevel(k,Number(e.target.value)/100)
      if($('#sound').dataset.muted==='true')$('#sound').click()
      draw()
    }
  }
  $('#resetLevels').onclick=()=>{for(const k of stems)bus.setLevel(k,defaults[k]);draw()}
  draw()
}
