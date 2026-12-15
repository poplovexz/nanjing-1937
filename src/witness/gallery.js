import './style.css'
import chapters from './chapters.json' with {type:'json'}
import timing from './timing.json' with {type:'json'}
import {exhibit} from './view.js'
import {clock} from '../walk/route.js'
import {indexLabel,pathFor} from '../config.js'
import {record} from './archive.js'

const chaptersByTime=chapters.map(c=>({...c,...timing.find(t=>t.id===c.id)}))
const length=timing.at(-1).end
const clamp=t=>Math.min(length,Math.max(t,0))
const shortcuts=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'])
export function gallery({town,screen,stage,bus,svg,enter,leave}){
  const box=document.createElement('dialog')
  box.id='witness'
  box.setAttribute('aria-label','女性的证言 · 日军“慰安妇”制度与战后追索')
  const button=(name,title,icon,label='')=>'<button data-action="'+name+'" title="'+title+'" aria-label="'+title+'">'+svg(icon)+label+'</button>'
  box.innerHTML=`<div class="inspect" aria-label="拖动观察，WASD 移动"></div>
    <div class="w-top">
      ${button('close','返回南京街区','prev','返回街区')}
      <strong>女性的证言</strong>
      <div class="w-tools">${button('photo','保存 4K 图片','camera','4K')}${button('sources','查阅本节史料','book','查阅史料')}</div>
    </div>
    <div class="w-index">${chapters.map((c,i)=>'<button data-part="'+c.id+'"><small>'+indexLabel(i)+'</small>'+c.label+'</button>').join('')}</div>
    <div class="w-steps">${button('forward','按住前进','direction')}${button('reverse','按住后退','direction')}</div>
    <section class="w-copy"><div class="w-date"></div><h2></h2><p></p></section>
    <div class="w-control">
      <input type="range" class="w-time" min="0" max="${length}" step="any" aria-label="女性证言时间轴">
      <div>${button('play','播放专题','play')}<output></output>
        ${button('back','上一节','prev')}${button('next','下一节','next')}
        <span class="w-hint">WASD 移动　·　拖动环顾　·　滚轮缩放</span>
        ${button('reset','回到讲述视角','restart','回到镜头')}${button('mute','静音','sound')}
      </div>
    </div>
    <div class="w-label">三维示意　·　合成旁白</div>
    <dialog class="w-read"><div>${button('dismiss','关闭史料','close')}</div><section></section></dialog>`
  stage.append(box)
  const $=s=>box.querySelector(s)
  const control=k=>$('[data-action="'+k+'"]')
  const read=$('.w-read'),slider=$('.w-time'),display=$('.w-control output')
  const lens=exhibit(town,screen)
  lens.bind($('.inspect'))
  for(const [action,code] of [['forward','KeyW'],['reverse','KeyS']]){
    const el=control(action)
    el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);lens.key(code)}
    el.onlostpointercapture=()=>lens.pressed.delete(code)
    el.oncontextmenu=e=>e.preventDefault()
  }
  const voice=new Audio()
  voice.preload='metadata'
  let current,position=0,previous=0,seek=false,playing=false,was=false,problem='',resume=false
  const audio=bus.channels.voice
  const repaint=()=>{
    const ended=position>=length
    const tip=playing?'暂停专题':ended?'重播专题':'播放专题'
    control('play').innerHTML=svg(playing?'pause':ended?'restart':'play')+'<span>'+tip+'</span>'
    control('play').setAttribute('aria-label',tip)
    control('play').title=tip
    control('mute').innerHTML=svg(voice.muted?'mute':'sound')
    control('mute').setAttribute('aria-label',voice.muted?'开启声音':'静音')
    control('mute').title=voice.muted?'开启声音':'静音'
  }
  const text=(node,value)=>{if(node.textContent!==value)node.textContent=value}
  function sync(){
    const c=chaptersByTime.findLast(s=>s.start<=position)
    if(c!==current){
      current=c
      lens.choose(c.id)
      text($('.w-date'),c.where+'　·　'+c.date)
      text($('.w-copy h2'),c.title)
      for(const el of box.querySelectorAll('[data-part]'))el.setAttribute('aria-current',String(el.dataset.part===c.id))
      control('back').disabled=c===chaptersByTime[0]
      control('next').disabled=c===chaptersByTime.at(-1)
    }
    const index=c.cues.findLastIndex(at=>position>=at)
    text($('.w-copy p'),problem||(position>=length?'专题放映结束。可按章节回看，或返回街区继续行走。':index<0?c.intro:c.lines[index]))
    text(display,clock(position)+' / '+clock(length))
    slider.value=position
    slider.style.setProperty('--elapsed',position/length*100+'%')
    box.classList.toggle('free-look',lens.manual)
  }
  function pause(){playing=false;voice.pause();repaint()}
  function play(){
    if(position>=length)go(0)
    problem=''
    playing=true
    repaint()
    voice.play().catch(err=>{
      if(err.name==='AbortError'||!box.open)return
      pause();problem='未能播放语音。可以重新点击播放，或打开史料阅读本节文字。';sync()
    })
  }
  function go(t){
    position=clamp(t)
    voice.currentTime=position
    if(position>=length)pause()
    lens.reset()
    sync()
    repaint()
  }
  const step=offset=>go((chaptersByTime[chaptersByTime.indexOf(current)+offset]??current).start)
  function animate(ms){
    if(!box.open)return
    if(!read.open&&(playing||lens.dirty)){
      if(playing&&!seek)position=clamp(voice.currentTime)
      sync()
      lens.paint(position,(position-current.start)/(current.end-current.start),Math.min(.08,(ms-previous)/1000))
    }
    previous=ms
    requestAnimationFrame(animate)
  }
  function show(id,fromPlayback=false){
    if(box.open)return
    was=enter()||fromPlayback
    if(!voice.src)voice.src=pathFor('walk/witness-voice.mp3')
    voice.volume=audio.volume
    voice.muted=audio.muted
    stage.classList.add('witnessing')
    box.showModal()
    problem=''
    const requested=chaptersByTime.find(c=>c.id===id)
    go(requested?.start??0)
    control('play').focus()
    requestAnimationFrame(animate)
  }
  box.onclose=()=>{
    pause()
    seek=false
    current=undefined
    lens.dispose()
    stage.classList.remove('witnessing')
    leave(was)
  }
  voice.onended=()=>{position=length;sync();pause();lens.resize()}
  slider.oninput=()=>go(Number(slider.value))
  slider.onpointerdown=()=>{seek=true;resume=playing;pause()}
  slider.onlostpointercapture=()=>{if(seek&&resume&&position<length)play();seek=false}
  slider.onpointerup=slider.onlostpointercapture
  slider.onpointercancel=slider.onlostpointercapture
  control('close').onclick=()=>box.close()
  control('play').onclick=()=>playing?pause():play()
  control('mute').onclick=()=>{voice.muted=!voice.muted;repaint()}
  control('photo').onclick=()=>lens.photo(position,current.title)
  control('back').onclick=()=>step(-1)
  control('next').onclick=()=>step(1)
  control('reset').onclick=lens.reset
  control('sources').onclick=()=>{
    const keep=playing
    pause()
    lens.pressed.clear()
    $('.w-read section').innerHTML=record(current)
    read.showModal()
    read.scrollTop=0
    read.onclose=()=>{if(keep&&box.open)play()}
  }
  control('dismiss').onclick=()=>read.close()
  for(const el of box.querySelectorAll('[data-part]'))el.onclick=()=>go(chaptersByTime.find(c=>c.id===el.dataset.part).start)
  box.onkeydown=e=>{
    if(read.open||e.ctrlKey||e.metaKey||e.altKey)return
    if(e.code==='Space'&&e.target.tagName!=='BUTTON'){
      e.preventDefault()
      if(!e.repeat)control('play').click()
    }
    if(shortcuts.has(e.code)&&!(e.target===slider&&e.code.startsWith('Arrow'))){
      e.preventDefault();lens.key(e.code)
    }
  }
  window.addEventListener('keyup',e=>lens.pressed.delete(e.code))
  window.addEventListener('blur',()=>lens.pressed.clear())
  window.addEventListener('resize',()=>lens.resize())
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&box.open)pause()})
  return {get open(){return box.open},show}
}
