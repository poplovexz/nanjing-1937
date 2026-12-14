import './style.css'
import './mobile.css'
import '../tour/locations.css'
import {world} from './world.js'
import {moments,first,last,at,momentAt,captionAt,prefs,limitTime,anchor,sensitive,site,choose,resumeTime} from './moments.js'
import {config} from '../film/score.js'
import {lineAt,mixer,audioPanel} from '../tour/mix.js'
import {locations} from '../tour/chapters.js'
import {$,state,panels,notify,markers,positionMarkers,hideNote,icon,evidence} from './ui.js'
import {indexLabel} from '../config.js'

const canvas=$('#world'),bar=$('#timebar'),strip=$('#moments')
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const audio=mixer(message=>notify(message))
let t=first,scene,frame,stage,raf,ambientTimer,wallTime=0,clock=0,ambient=0
let following=false,playing=false,muted=false,skip=false,rateIndex=0,dragging=false
let flowing=false,shownCaption='',lost=false,lastSpeech=''
const locator=$('#locations')
const rate=()=>prefs.speeds[rateIndex]
const now=()=>performance.now()*.001
const digits=n=>String(Math.floor(n)).padStart(2,'0')
const label=t=>digits(t/60)+':'+digits(t%60)
const jump=m=>seek(m.time+m.still,true)
const progress=v=>(v-first)/(last-first)*100+'%'
const motion=()=>stage?.eye
function paint(){
  clearTimeout(ambientTimer)
  if(!raf&&!lost&&!document.hidden)raf=requestAnimationFrame(draw)
}
function draw(ms){
  raf=0
  if(!stage||lost)return
  if(playing){
    const time=clock+(now()-wallTime)*rate()
    if(time>=last){t=last;pause();show()}
    else if(skip&&sensitive(time)){t=resumeTime();show();resync()}
    else if(time-t>=.95/config.rate){
      t=Math.floor(time*config.rate)/config.rate
      show()
    }
  }
  if(flowing&&!playing)ambient=now()
  const result=stage.render(ms,ambient)
  frame=result.frame
  positionMarkers(scene,frame,stage.eye)
  if(result.moving)paint()
  else if(playing&&!raf)ambientTimer=setTimeout(paint,1000/config.rate*.55)
  else if(flowing)ambientTimer=setTimeout(paint,1000/prefs.view.stationaryHz)
}
function show(){
  const m=momentAt(t)
  if(m!==scene){
    scene=m
    $('#place').textContent=site.place+' · '+m.name
    $('#date').textContent=site.date
    $('h1').textContent=site.title
    const active=strip.children[moments.indexOf(m)]
    for(const el of strip.children)el.removeAttribute('aria-current')
    active.setAttribute('aria-current','true')
    strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.clientWidth)*.5
    markers(m,i=>{
      pause()
      if(frame){
        const point=anchor(m.points[i][1],frame).slice()
        if(m.points[i][1].person!==undefined)point[1]-=.7
        motion().aim(point)
      }
    })
  }
  const speech=lineAt(site.id,t-first)
  const words=speech?.words??''
  if(lastSpeech!==words){
    lastSpeech=words
    $('#speaker').textContent=!speech?'':speech.role==='旁白'?'旁白':speech.role+' · 情境对白'
    $('#words').textContent=words
  }
  $('.readout').hidden=!speech
  const caption=captionAt(t)
  if(caption!==shownCaption){$('#caption').textContent=caption;shownCaption=caption}
  $('#time').textContent=label(t-first)+' / '+label(last-first)
  bar.value=t
  bar.setAttribute('aria-valuetext',scene.name+' '+label(t-first))
  bar.style.setProperty('--pct',progress(t))
  const skipButton=$('#skip')
  skipButton.querySelector('span').textContent=skip?'取消跳过':sensitive(t)?'跳过这一段':'跳过暴力画面'
  skipButton.hidden=!['river','home'].includes(site.id)
  const tip=skip?'取消跳过暴力画面':'跳过本场暴力画面'
  state('#skip',tip)
  skipButton.setAttribute('aria-pressed',skip)
  if(playing)audio.align(t-first)
  if(!lost)stage?.advance(t,following,playing)
}
function pause(){
  flowing=false
  playing=false
  audio.stop()
  state('#play',t>=last?'重新播放':'播放','play')
  paint()
}
function resync(){
  wallTime=now()
  clock=t
  if(playing)audio.start(t-first,rate())
}
function play(){
  if(!stage||lost)return
  flowing=false
  ambient=0
  hideNote()
  if(t>=last)t=first
  if(skip&&sensitive(t))t=resumeTime()
  playing=true
  state('#play','暂停','pause')
  show()
  resync()
  paint()
}
function seek(value,manual=false){
  flowing=false
  ambient=0
  hideNote()
  t=limitTime(value)
  if(manual&&sensitive(t))skip=false
  if(skip&&sensitive(t))t=resumeTime()
  if(t===last)pause()
  if(!playing)state('#play',t===last?'重新播放':'播放','play')
  show()
  resync()
}
function mode(value){
  following=value
  $('#guide').setAttribute('aria-pressed',value)
  $('#explore').setAttribute('aria-pressed',!value)
}
function initial(){
  mode(false)
  hideNote()
  show()
  motion()?.reset()
}
function sound(){
  muted=!muted
  audio.mute(muted)
  $('#sound').dataset.muted=String(muted)
  state('#sound',muted?'开启声音':'静音',muted?'muted':'sound')
}
function save(){
  if(!stage||lost)return
  pause()
  try{
    const shot=stage.snapshot()
    shot.toBlob(blob=>{
      if(!blob){notify('导出失败，请稍后重试');return}
      const link=document.createElement('a')
      link.download='南京1937-'+site.title+'-'+scene.name+'-'+Math.round(t-first)+'s-4K.png'
      link.href=URL.createObjectURL(blob)
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),prefs.noticeTime)
      notify('已导出当前视角的 4K 图片')
    })
  }catch{notify('当前设备无法导出 4K 图片')}
}
function timeline(){
  strip.replaceChildren()
  document.querySelectorAll('.rail span').forEach(e=>e.remove())
  strip.style.setProperty('--count',moments.length)
  for(const [i,m] of moments.entries()){
    const button=document.createElement('button')
    const number=document.createElement('small')
    number.textContent=indexLabel(i)
    button.append(number,m.name)
    button.dataset.id=m.id
    button.onclick=()=>{jump(m);if(!following)motion()?.reset()}
    strip.append(button)
    if(i){
      const tick=document.createElement('span')
      tick.style.left=progress(m.time)
      $('.rail').append(tick)
    }
  }
  bar.min=first
  bar.max=last
}
function openSite(id,remember=true){
  pause()
  choose(id)
  timeline()
  scene=null
  frame=null
  skip=false
  flowing=!reduced&&['street','college','river'].includes(site.id)
  ambient=0
  mode(false)
  const index=locations.indexOf(site)
  const next=locations[(index+1)%locations.length]
  const tab=locator.children[index]
  for(const button of locator.children)button.removeAttribute('aria-current')
  tab.setAttribute('aria-current','true')
  if(remember&&['home','river'].includes(site.id))notify(site.id==='home'?'含遇害场景，可使用下方跳过按钮':'含集体杀害场景和模拟枪声，可跳过或静音')
  else notify('')
  locator.scrollLeft=tab.offsetLeft-(locator.clientWidth-tab.clientWidth)*.5
  $('#nextSite span').textContent='下一处 · '+next.title
  $('#nextSite').onclick=()=>openSite(next.id)
  $('#begin').lastChild.nodeValue=site.id==='river'?'从民宅开始回看':'从头播放本场'
  if(remember&&location.protocol!=='file:')history.replaceState(null,'','#'+site.id)
  audio.load(site.id)
  evidence()
  const opening=site.id==='river'?at('quay'):moments[0]
  t=opening.time+opening.still
  show()
  motion()?.reset()
  document.title=site.title+' · 南京大屠杀六处三维交互场景'
}
for(const item of locations){
  const button=document.createElement('button')
  button.dataset.site=item.id
  button.append(icon(item.id==='home'?'homeSite':item.id),item.title)
  button.onclick=()=>openSite(item.id)
  locator.append(button)
}
audioPanel(audio)
window.addEventListener('hashchange',()=>openSite(location.hash.slice(1),false))
bar.onpointerdown=()=>{dragging=playing;pause()}
bar.oninput=()=>seek(Number(bar.value))
function resume(){if(dragging){dragging=false;play()}}
window.addEventListener('pointerup',resume)
window.addEventListener('pointercancel',resume)
$('#explore').onclick=()=>{mode(false);show()}
$('#guide').onclick=()=>{mode(true);hideNote();show()}
$('#begin').onclick=()=>{mode(true);seek(first);play()}
$('#play').onclick=()=>playing?pause():play()
$('#sound').onclick=sound
$('#speed').onclick=()=>{
  rateIndex=(rateIndex+1)%prefs.speeds.length
  $('#speed').textContent=rate()+'×'
  resync()
}
$('#skip').onclick=()=>{
  skip=!skip
  if(skip&&sensitive(t))seek(resumeTime())
  else show()
  notify(skip?'将跳过本场暴力画面':'已恢复全部阶段')
}
$('#near').onclick=()=>motion()?.zoom(true)
$('#far').onclick=()=>motion()?.zoom(false)
$('#home').onclick=initial
$('#capture').onclick=save
canvas.ondblclick=event=>motion()?.pick(event.clientX,event.clientY)
let lastTouch
canvas.addEventListener('pointerdown',event=>{
  if(event.pointerType!=='touch'||!event.isPrimary)return
  if(lastTouch&&event.timeStamp-lastTouch.timeStamp<320&&Math.hypot(event.clientX-lastTouch.clientX,event.clientY-lastTouch.clientY)<18){
    motion()?.pick(event.clientX,event.clientY)
    lastTouch=null
  }else lastTouch=event
})
window.addEventListener('keydown',e=>{
  if($('#reader').open||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('#mix'))return
  const key=e.key.toLowerCase()
  const step=canvas.clientHeight*.056
  const directions={a:[step,0],d:[-step,0],w:[0,step],s:[0,-step]}
  if(directions[key])motion()?.pan(...directions[key])
  if(key==='0')initial()
  if(key==='m')sound()
  if(key==='h')$('#quiet').click()
  if(key===' '&&!e.target.closest('button')){e.preventDefault();$('#play').click()}
  if(['arrowleft','arrowright'].includes(key)){
    e.preventDefault()
    seek(t+(key==='arrowleft'?-1:1)*(e.target===bar?1/config.rate:prefs.seek))
  }
})
panels(pause,paint)
document.addEventListener('visibilitychange',()=>document.hidden?pause():paint())
window.addEventListener('resize',()=>{stage?.resize();show()})
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  lost=true
  pause()
  notify('三维显示已中断，正在等待显卡恢复。',true)
})
canvas.addEventListener('webglcontextrestored',()=>location.reload())
try{
  stage=world(canvas,paint,()=>mode(false))
  openSite(location.hash.slice(1)||prefs.open,false)
  notify('')
}catch(error){
  console.error(error)
  $('#space').classList.add('unavailable')
  stage=null
  openSite(prefs.open,false)
  notify('当前浏览器未能启动 WebGL 2，请开启硬件加速或用 Chrome 打开。',true)
}
