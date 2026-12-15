import './style.css'
import {gallery} from '../witness/gallery.js'
import {createElement,Map,BookOpen,Camera,Maximize,CircleHelp,EyeOff,Footprints,Navigation2,Mouse,Volume2,VolumeX,
  SlidersHorizontal,Play,Pause,SkipBack,SkipForward,Route,X,Layers3,NotebookText,PersonStanding,RotateCcw} from 'lucide'
import {inTemple,onCampus} from './districts.js'
import {viewpoints,placeEye} from './viewpoints.js'
import {createCity} from './world.js'
import {indexLabel} from '../config.js'
import {mixer,audioPanel} from '../tour/mix.js'
import {city} from './terrain.js'
import {clock,stops,speech,duration,storyAt,onFoot} from './route.js'
import {pocketMix} from './pocketMix.js'
import {incidentConfig,sideStreet,vantage,scenes,visibleFrom} from './incidents.js'
import {showPanel} from './reader.js'

const icons={testimony:NotebookText,map:Map,book:BookOpen,camera:Camera,full:Maximize,help:CircleHelp,hide:EyeOff,feet:Footprints,direction:Navigation2,
  drag:Mouse,sound:Volume2,mute:VolumeX,mix:SlidersHorizontal,play:Play,pause:Pause,prev:SkipBack,next:SkipForward,
  route:Route,close:X,sky:Layers3,walk:PersonStanding,restart:RotateCcw}
const $=s=>document.querySelector(s)
const svg=key=>createElement(icons[key],{'stroke-width':1.68,'aria-hidden':true}).outerHTML
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=svg(el.dataset.icon))
const bar=$('#timebar'),stage=$('#walk'),screen=$('#world'),panel=$('#panel')
const startT=stops.find(s=>s.id===location.hash.slice(1))?.start??0
const bus=mixer(notify)
const branches=pocketMix(bus,notify)
let t=startT,at=0,running=false,manual=false,started=false,muted=false,waiting=false
let witness,town,lastTick=0,toastTimer,needs=true,grab=false,dragging=false,resume=false,previous='',lastUI='',priorLine
const pressed=new Set()
let viewIndex=-1
let nearby,branchRunning=false,returnRunning=false,branchTime=0,idle=false
const active=()=>running||branchRunning||idle
let stickX=0,stickY=0,dx=0,dy=0
const put=(s,txt)=>{const el=$(s);if(el.textContent!==txt)el.textContent=txt}
const label=(id,tip)=>{$(id).title=tip;$(id).setAttribute('aria-label',tip)}
function notify(text){
  const el=$('#notice')
  el.textContent=text
  el.hidden=false
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>el.hidden=true,3400)
}
function update(){
  const stop=nearby??storyAt(t)
  const n=stops.indexOf(stop)
  const next=stops[n+1]
  const line=nearby?branches.caption(nearby,branchTime):speech(t)
  const ui=[nearby?.id,branchRunning,idle,manual,running,started,muted,town.above,waiting,t>=duration].join()
  if(ui!==lastUI){
    stage.classList.toggle('played',started)
    const end=t>=duration&&!nearby
    const playing=active()
    $('#play').innerHTML=svg(end?'restart':playing?'pause':'play')
    label('#play',end?'从头回看':playing?'暂停':'播放')
    $('#mode').innerHTML=svg(manual?'route':'feet')+'<span>'+(manual?'回到路线':'自由步行')+'</span>'
    $('#above').innerHTML=svg(town.above?'walk':'sky')+'<span>'+(town.above?'落地':'俯瞰')+'</span>'
    $('#above').setAttribute('aria-pressed',town.above)
    label('#above',town.above?'回到地面':'俯瞰全城')
    $('#sound').dataset.muted=String(muted)
    $('#sound').innerHTML=svg(muted?'mute':'sound')
    label('#sound',muted?'恢复声音':'静音')
    $('#direction').hidden=!(manual||town.above)
    $('#revisit').hidden=!manual
    lastUI=ui
  }
  if(manual||town.above){
    const {x,z,yaw}=town.pos
    const selected=viewpoints[viewIndex]
    const here=inTemple(x,z)?'夫子庙 · 秦淮河':onCampus(x,z)?'金陵女子文理学院':''
    const goal=nearby?storyAt(t):waiting&&next?next:stop
    const target=goal.id==='river'&&z>city.gate?[0,city.gate]:goal.point
    const bearing=Math.atan2(target[0]-x,z-target[1])
    $('#direction svg').style.transform='rotate('+(bearing-(town.above?-.21:yaw))+'rad)'
    put('#direction span',selected?.landmark&&here?selected.title:here||(town.above?'街区示意 · ':waiting?'走向':'')+goal.title)
  }
  if(previous!==stop){
    put('#number',nearby?(nearby.main?'街头':'支巷'):indexLabel(n)+' / '+stops.length)
    put('#date',stop.date)
    $('#prev').disabled=!n&&t<=0
    $('#next').disabled=!stops[stops.indexOf(storyAt(t))+1]
    previous=stop
    priorLine=undefined
  }
  const templeView=stop.id==='street'&&inTemple(town.pos.x,town.pos.z)
  const key=String(line?.time)+ui+templeView
  if(priorLine!==key){
    const intro=!started&&t===0
    put('#name',intro?'走过沦陷的南京城':t===duration&&!nearby?'悼念遇难同胞':templeView?'城南街市 · 夫子庙':stop.title)
    put('#role',line&&started?line.role:'')
    put('#words',intro?'城南街市，日军正在拦截逃难的市民。沿街前行，或自行走入两旁的支巷。':nearby?(line?.words??nearby.stage):t===duration?
      '这段行程到此结束。可打开步行地图回看，或查阅遇难者收殓记录。':started&&line?line.words:waiting&&next?'沿箭头走向'+next.title+'，或点击“回到路线”继续。':stop.stage)
    priorLine=key
  }
  put('#clock',clock(t)+' / '+clock(duration))
  if(!grab)bar.value=t
  $('.track').style.setProperty('--progress',100*t/duration+'%')
}
function pause(){
  idle=false
  branchRunning=false
  running=false
  bus.stop()
  branches.stop()
  needs=true
}
function play(){
  if(nearby){
    branchRunning=true
    branches.play(nearby,branchTime)
    needs=true
    return
  }
  if(waiting&&manual){idle=true;branches.ambient(at);needs=true;return}
  if(t>=duration){t=0;manual=false;town.guided(t)}
  started=true;waiting=false;running=true
  bus.start(t,1)
  lastTick=performance.now()
  needs=true
}
function jump(time,run=true){
  leaveView()
  nearby=null;town.elapsed.clear()
  pause()
  t=Math.min(duration,Math.max(time,0))
  manual=false;waiting=false;started=true
  at=t
  town.guided(t)
  if(run&&t<duration)play()
  update()
}
function leaveView(){
  if(viewIndex<0)return
  viewIndex=-1
  town.pos.orbit=undefined
  town.zoom(0)
  $('#notice').hidden=true
}
function closeup(view){
  jump(view.time,false)
  if(town.above)town.toggle()
  manual=true
  viewIndex=viewpoints.indexOf(view)
  placeEye(town,view)
  town.draw(t,at,true)
  notify(view.orbit?view.title+' · 拖动环看 · 滚轮缩放 · 行走返回床边':view.title+' · 已暂停，按空格或点播放继续')
  update()
}
function free(){
  manual=true
  if(!started){at=t;play()}
  needs=true
}
function switchMode(){
  if(manual){
    leaveView()
    nearby=null;branchRunning=false;branches.stop()
    manual=false
    if(waiting)t=storyAt(t).end
    waiting=false;idle=false
    town.follow(t,0)
    if(!running)play()
  }else{
    free()
    if(!running)play()
  }
  needs=true
  update()
}
function onMove(dt){
  const key=k=>Number(pressed.has(k))
  const forward=key('KeyW')-key('KeyS')-stickY
  const side=key('KeyD')-key('KeyA')+stickX
  const turn=key('ArrowRight')-key('ArrowLeft')
  const vertical=key('ArrowUp')-key('ArrowDown')
  if(!forward&&!side&&!turn&&!vertical&&!dx&&!dy)return
  free()
  const p=town.pos
  const amount=dt*(key('ShiftLeft')||key('ShiftRight')?city.run:city.step)/Math.max(1,Math.hypot(forward,side))
  p.yaw+=turn*dt*1.44-dx
  p.pitch=Math.max(p.orbit?.pitchMin??-1.37,Math.min(p.orbit?.pitchMax??1.23,p.pitch+vertical*dt+dy))
  dx=dy=0
  if(!side&&!forward)return
  if(p.orbit){
    leaveView()
    p.pitch=Math.max(p.pitch,-.49)
  }
  const before=onFoot(p.x,p.z)
  town.move(forward*amount,side*amount,t)
  const pocket=sideStreet(p.x,p.z,nearby)
  if(pocket!==nearby){
    if(pocket){
      if(!nearby)returnRunning=active()
      branchTime=0
      pause()
      nearby=pocket
      play()
    }else{
      nearby=null
      branchRunning=false
      branches.stop()
      if(returnRunning)play()
    }
  }
  if(nearby)return
  const dest=onCampus(p.x,p.z)?stops.find(s=>s.id==='college'):inTemple(p.x,p.z)?stops[0]:onFoot(p.x,p.z)
  if(dest&&dest!==before&&dest!==storyAt(t)&&dest.start>t){
    t=dest.start
    waiting=false;idle=false
    branches.stop()
    play()
  }
}
function visit(s){
  leaveView()
  if(town.above)town.toggle()
  town.zoom(0)
  pause()
  returnRunning=true;manual=true;started=true
  Object.assign(town.pos,vantage(s))
  nearby=s
  branchTime=0
  for(const other of scenes)if(visibleFrom(other,town.pos))town.elapsed.delete(other)
  town.advance(0)
  play()
  update()
}
function replayStreet(){
  if(!manual){jump(storyAt(t).start);return}
  const affected=scenes.filter(s=>s===nearby||visibleFrom(s,town.pos))
  if(!affected.length){notify('此处没有街巷推演。可在地图选择一处查看。');return}
  for(const s of affected)town.elapsed.delete(s)
  if(nearby){pause();branchTime=0}
  town.advance(0)
  if(!active())play()
  needs=true
  notify('已从头播放身边的街巷情境。')
}
function input(){
  bar.max=duration
  for(const s of stops.slice(1))$('#ticks').insertAdjacentHTML('beforeend','<i style="left:'+100*s.start/duration+'%"></i>')
  $('#begin').onclick=()=>{manual=false;play()}
  $('#manual').onclick=free
  $('#mode').onclick=switchMode
  $('#revisit').onclick=replayStreet
  window.addEventListener('hashchange',()=>{
    const dest=stops.find(s=>s.id===location.hash.slice(1))
    if(dest)jump(dest.start)
  })
  $('#play').onclick=()=>{
    active()?pause():play()
  }
  $('#next').onclick=()=>jump(storyAt(t).end)
  $('#prev').onclick=()=>jump(stops[Math.max(0,stops.indexOf(storyAt(t))-1)].start)
  $('#sound').onclick=()=>{muted=!muted;bus.mute(muted);needs=true}
  $('#above').onclick=()=>{if(town.pos.orbit)leaveView();town.toggle();town.zoom(0);needs=true}
  $('#quiet').onclick=()=>{stage.classList.toggle('hide');needs=true}
  $('#full').onclick=async()=>{
    try{document.fullscreenElement?await document.exitFullscreen():await stage.requestFullscreen()}
    catch{notify('当前浏览器不支持全屏，可使用 H 隐藏界面。')}
  }
  $('#capture').onclick=()=>{
    const image=town.capture(t,at,nearby??storyAt(t))
    image.toBlob(blob=>{
      if(!blob){notify('图片保存失败');return}
      const a=document.createElement('a')
      a.download='南京1937-'+(nearby??storyAt(t)).title+'-'+Math.floor(t)+'-4K.png'
      a.href=URL.createObjectURL(blob)
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),2500)
    })
  }
  for(const item of ['map','sources','help'])$('#'+item).onclick=()=>{
    const was=active()
    pause()
    pressed.clear()
    let selected=false
    showPanel(item,item==='map'?storyAt(t):nearby??storyAt(t),town.pos,time=>{selected=true;jump(time)},
      s=>{selected=true;visit(s)},view=>{selected=true;closeup(view)},id=>{selected=true;witness.show(id,was)})
    panel.onclose=()=>{if(was&&!selected)play()}
  }
  bar.onpointerdown=()=>{resume=running;grab=true;pause()}
  bar.oninput=()=>jump(Number(bar.value),false)
  const settle=()=>{if(grab){grab=false;if(resume&&t<duration)play()}}
  bar.onchange=settle
  window.addEventListener('pointerup',settle)
  window.addEventListener('pointercancel',settle)
  const keys={Space:'play',KeyV:'above',KeyH:'quiet',KeyM:'sound',KeyG:'map'}
  window.addEventListener('keydown',e=>{
    if(witness.open||panel.open||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.code.startsWith('Arrow')&&e.target.type==='range')return
    if(e.code==='Escape'){stage.classList.remove('hide');return}
    if(e.code==='KeyC'){
      if(!e.repeat)closeup(viewpoints[(viewIndex+1)%viewpoints.length])
      return
    }
    if(e.code==='KeyR'){if(!e.repeat)replayStreet();return}
    if(keys[e.code]){
      e.preventDefault()
      if(!e.repeat)$('#'+keys[e.code]).click()
      return
    }
    if(!['KeyW','KeyS','KeyA','KeyD','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))return
    e.preventDefault()
    pressed.add(e.code)
    if(!started)free()
  })
  window.addEventListener('keyup',e=>pressed.delete(e.code))
  window.addEventListener('blur',()=>{pressed.clear();resetStick()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  screen.onpointerdown=e=>{
    screen.focus();screen.setPointerCapture(e.pointerId)
    dragging={x:e.clientX,y:e.clientY}
  }
  screen.onpointermove=e=>{
    if(!dragging)return
    const scale=2.59/Math.min(screen.clientHeight,screen.clientWidth)
    dx+=(e.clientX-dragging.x)*scale
    dy+=(e.clientY-dragging.y)*scale
    dragging={x:e.clientX,y:e.clientY}
  }
  screen.onlostpointercapture=()=>dragging=false
  screen.ondblclick=()=>stage.classList.remove('hide')
  screen.onwheel=e=>{town.zoom(e.deltaY*.00057);needs=true}
  screen.oncontextmenu=e=>e.preventDefault()
  const stick=$('#joystick')
  function resetStick(){stickX=stickY=0;stick.firstElementChild.style.transform=''}
  function adjust(e){
    if(!stick.hasPointerCapture(e.pointerId))return
    const b=stick.getBoundingClientRect()
    const x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2
    const r=b.width*.34
    const max=Math.max(r,Math.hypot(x,y))
    stickX=x/max;stickY=y/max
    stick.firstElementChild.style.transform='translate('+r*stickX+'px,'+r*stickY+'px)'
  }
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);if(!started)play();free();adjust(e)}
  stick.onpointermove=adjust
  stick.onlostpointercapture=resetStick
  window.addEventListener('resize',()=>{town.resize();needs=true})
}
let slow=0,lastPaint=-Infinity
function frame(now){
  if(witness.open){requestAnimationFrame(frame);return}
  const dt=Math.max(0,Math.min(.16,(now-lastTick)/1000))
  lastTick=now
  if(!panel.open)onMove(dt)
  const animate=manual&&active()&&!panel.open
  if(animate){
    town.advance(dt)
    if(branchRunning){
      branchTime=branches.time(branchTime+dt)
      if(nearby)town.elapsed.set(nearby,Math.min(incidentConfig.duration,branchTime))
    }
    at+=dt
    needs=true
  }
  if(running){
    const oldTime=t
    const section=storyAt(t)
    const master=bus.channels.voice
    const next=master.ended?duration:master.readyState>=2&&!master.paused?master.currentTime:t+dt
    t=Math.min(duration,Math.max(t,next))
    if(manual&&t>=section.end&&t<duration){
      t=section.end-.02
      pause();waiting=true;idle=true;branches.ambient(at)
    }
    if(!manual){town.follow(t,t-oldTime);at=t}
    if(t>=duration)pause()
    else bus.align(t)
    needs=true
  }
  if(!started&&now-lastPaint>60){
    at=t+now/1000;needs=true
  }
  if(needs){
    const mark=performance.now()
    town.draw(t,at,manual)
    update()
    if(active()){
      slow=performance.now()-mark>49?slow+1:Math.max(0,slow-1)
      if(slow>5)town.reduce()
    }
    lastPaint=now;needs=false
  }
  requestAnimationFrame(frame)
}
async function boot(){
  audioPanel(bus)
  bus.load('walk','walk/')
  town=await createCity(screen)
  town.guided(t)
  witness=gallery({town,screen,stage,bus,svg,enter(){
    const was=active()
    pause();pressed.clear();stickX=stickY=dx=dy=0
    return was
  },leave(was){
    town.resize()
    town.draw(t,at,true)
    needs=true
    if(was&&!document.hidden)play()
  }})
  $('#witness-open').onclick=()=>witness.show()
  input()
  const id=new URLSearchParams(location.search).get('view')
  const view=viewpoints.find(v=>v.id===id)
  if(view)closeup(view)
  else town.draw(t,0,true)
  update()
  $('#loader').hidden=true
  const topic=new URLSearchParams(location.search).get('witness')
  if(topic!==null)witness.show(topic)
  requestAnimationFrame(frame)
}
boot().catch(err=>{
  console.error(err)
  $('#loader').textContent='三维场景未能载入，请检查 WebGL 2 支持及本地资源后刷新。'
})
