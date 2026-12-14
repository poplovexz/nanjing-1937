import './player.css'
import {createElement,Play,Pause,RotateCcw,Volume2,VolumeX,Minimize,Maximize,BookOpen,X,SkipForward} from 'lucide'
import {cinema} from './lens.js'
import {frameAt,shots,config,length,labels,references} from './score.js'
import {settings} from '../config.js'
import {soundtrack} from './sound.js'
import AudioWorker from './audio-worker.js?worker&inline'

const $=sel=>document.querySelector(sel)
const icons={play:Play,pause:Pause,again:RotateCcw,sound:Volume2,mute:VolumeX,full:Maximize,exit:Minimize,
  book:BookOpen,close:X,skip:SkipForward}
const icon=name=>createElement(icons[name],{'stroke-width':1.7,'aria-hidden':'true'})
document.querySelectorAll('i[data-icon]').forEach(el=>el.replaceWith(icon(el.dataset.icon)))
const pad=i=>Math.floor(i).toString().padStart(2,'0')
const clock=t=>pad(t/60)+':'+pad(t%60)
const cap=(t,a,b)=>Math.max(a,Math.min(t,b))
const speeds=[1,.75,.5]
const seconds=id=>shots.find(shot=>shot.id===id).time
const startSensitive=seconds('bound')
const afterSensitive=seconds('water')
const previewTime=s=>s.time+config.fade*1.9
const progress=$('#progress')
const canvas=$('canvas')
const player=$('#player')
const playButton=$('#play')
const soundButton=$('#sound')
const fullscreen=$('#full')
const reader=$('#reader')
const chapters=$('#chapters')
const skip=$('#skip')
const speedButton=$('#speed')
const status=$('#message')
const timer=$('#timer')
const intro='根据幸存者刘永兴的证言复原。'
const ending='悼念南京大屠杀遇难同胞'
const timeStep=1/config.rate
const aspect=settings.frame.width/settings.frame.height
const maxWidth=Math.sqrt(config.previewPixels*aspect)
const width=16*Math.floor(Math.min(maxWidth,Math.max(960,innerWidth*devicePixelRatio))/16)
let studio,t=0,origin=0,rateIndex=0,playing=false,muted=false,omit=false,raf,lastShot=-1,dragging=false
const speed=()=>speeds[rateIndex]
const now=()=>performance.now()*.001
const audio=soundtrack(new AudioWorker(),()=>{if(playing)audio.start(t,speed())})
const skipLabel=skip.firstChild
function buttonState(button,name,label){
  button.querySelector('svg').replaceWith(icon(name))
  button.setAttribute('aria-label',label)
  button.title=label
  const text=button.querySelector('span')
  if(text)text.textContent=label
}
function show(){
  const index=frameAt(t)
  const shot=shots[index]
  const caption=labels.find(([start,end])=>t>=start&&t<end)?.[2]??(index===0?intro:ending)
  if(index!==lastShot){
    if(lastShot>=0)chapters.children[lastShot].removeAttribute('aria-current')
    chapters.children[index].setAttribute('aria-current','true')
    $('#chapter').textContent=shot.name
    lastShot=index
  }
  if($('#caption').textContent!==caption)$('#caption').textContent=caption
  timer.textContent=clock(t)+' / '+clock(length)
  progress.value=t
  progress.setAttribute('aria-valuetext',clock(t))
  progress.style.setProperty('--pct',100*t/length+'%')
  skip.hidden=t>=afterSensitive
  skipLabel.nodeValue=omit?'取消跳过':t>=startSensitive?'跳至片尾回忆':'跳过暴力画面'
  skip.setAttribute('aria-pressed',omit)
  const display=t===0?previewTime(shots[0]):t===length?length-config.fade*2:t
  studio?.render(display)
}
function pause(){
  playing=false
  cancelAnimationFrame(raf)
  audio.stop()
  buttonState(playButton,'play',t>=length?'重播':'播放')
}
function restartClock(){
  origin=now()-t/speed()
  if(playing)audio.start(t,speed())
}
function tick(){
  if(!playing)return
  const current=(now()-origin)*speed()
  if(current>=length){
    t=length
    pause()
    show()
    return
  }
  if(omit&&current>=startSensitive&&current<afterSensitive){
    t=afterSensitive
    restartClock()
    show()
  }else if(current>=t+timeStep*.98){
    t=Math.floor((current+timeStep*.02)*config.rate)/config.rate
    show()
  }
  raf=requestAnimationFrame(tick)
}
function play(){
  if(!studio||playing)return
  if(t>=length)t=0
  if(!muted)audio.unlock()
  playing=true
  buttonState(playButton,'pause','暂停')
  restartClock()
  raf=requestAnimationFrame(tick)
}
function toggle(){playing?pause():play()}
function seek(time,override=false){
  t=cap(time,0,length)
  if(override&&t>=startSensitive&&t<afterSensitive)omit=false
  if(omit&&t>=startSensitive&&t<afterSensitive)t=afterSensitive
  if(t===length)pause()
  else if(!playing)buttonState(playButton,'play','播放')
  show()
  restartClock()
}
function mute(){
  muted=!muted
  if(!muted)audio.unlock()
  audio.mute(muted)
  if(playing&&!muted)audio.start(t,speed())
  buttonState(soundButton,muted?'mute':'sound',muted?'开启声音':'静音')
}
function syncScreen(){
  const big=document.fullscreenElement||player.classList.contains('expand')
  buttonState(fullscreen,big?'exit':'full',big?'退出全屏':'全屏')
}
async function expand(){
  if(document.fullscreenElement)await document.exitFullscreen()
  else if(player.classList.contains('expand'))player.classList.remove('expand')
  else try{await player.requestFullscreen()}catch{player.classList.add('expand')}
  syncScreen()
}

progress.max=length
progress.step='any'
progress.onpointerdown=()=>{
  dragging=playing
  if(playing)pause()
}
progress.oninput=()=>seek(Number(progress.value))
function resume(){
  if(dragging){dragging=false;play()}
}
window.addEventListener('pointerup',resume)
window.addEventListener('pointercancel',resume)
progress.onkeydown=event=>{
  if(['ArrowRight','ArrowLeft'].includes(event.key)){
    event.preventDefault()
    seek(t+(event.key==='ArrowRight'?1:-1)*timeStep)
  }
}
speedButton.onclick=()=>{
  rateIndex=(rateIndex+1)%speeds.length
  speedButton.textContent=speed()+'×'
  restartClock()
}
playButton.onclick=canvas.onclick=toggle
soundButton.onclick=mute
fullscreen.onclick=expand
document.onfullscreenchange=syncScreen
$('#again').onclick=()=>{seek(0);play()}
skip.onclick=()=>{
  if(t<startSensitive){omit=!omit;show()}
  else seek(previewTime(shots.find(s=>s.id==='water')))
}
for(const shot of shots){
  const button=document.createElement('button')
  const stamp=document.createElement('time')
  stamp.textContent=clock(shot.time)
  button.append(stamp,shot.name)
  button.onclick=()=>seek(previewTime(shot),true)
  chapters.append(button)
}
for(const [org,description,href] of references){
  const link=document.createElement('a')
  const label=document.createElement('span')
  link.href=href
  link.target='_blank'
  link.rel='noopener noreferrer'
  label.textContent=org
  link.append(label,description+' ↗')
  $('#links').append(link)
}
$('#sources').onclick=()=>{pause();reader.showModal()}
$('#close').onclick=()=>reader.close()
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('keydown',event=>{
  if(reader.open||event.metaKey||event.ctrlKey||event.altKey)return
  if(event.key==='Escape'&&player.classList.contains('expand'))expand()
  if(event.key===' '&&!event.target.closest('button')){event.preventDefault();toggle()}
  if(event.target!==progress&&['ArrowRight','ArrowLeft'].includes(event.key)){
    event.preventDefault()
    seek(t+(event.key==='ArrowRight'?2:-2))
  }
  if(event.key.toLowerCase()==='m')mute()
})
canvas.addEventListener('webglcontextlost',()=>{
  pause()
  status.hidden=false
  status.textContent='浏览器暂停了三维渲染，请刷新页面或观看 MP4 版。'
})
try{
  studio=cinema(canvas,width,Math.round(width/aspect))
  show()
  status.hidden=true
}catch(e){
  console.error(e)
  status.textContent='此浏览器无法创建 WebGL 2 画面。可在支持硬件加速的浏览器中打开，或观看 MP4 版。'
}
