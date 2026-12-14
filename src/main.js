import './style.css'
import './reader.css'
import './responsive.css'
import {settings,indexLabel,asset} from './config.js'
import {chapters} from './chapters.js'
import {createStage} from './stage.js'
import {archive,readChapter,about} from './archive.js'
import {$,fill,svg} from './icons.js'
fill()

const root=$('#exhibit'),strip=$('#strip'),pins=$('#pins')
let index=Math.max(0,chapters.findIndex(c=>c.id===location.hash.slice(1)))
let isModel=false,ready=false,timer,stage,ticket=0
const chapter=()=>chapters[index]
function notify(message,hold=false){
  const output=$('output')
  output.hidden=false
  output.textContent=message
  clearTimeout(timer)
  if(!hold)timer=setTimeout(()=>output.hidden=true,settings.idleMessage)
}

function positionPins(positions){
  const box=pins.getBoundingClientRect()
  if(!box.width)return
  const reserved=['header','.modes','.tools','#copy','#chapters'].map(selector=>$(selector).getBoundingClientRect())
  const compact=box.width<740
  const halfWidth=compact?46:63
  const rise=compact?56:74
  for(const [i,[x,y]] of positions.entries()){
    const dot=pins.children[i]
    if(!dot)continue
    dot.style.left=(x/box.width*100)+'%'
    dot.style.top=(y/box.height*100)+'%'
    dot.hidden=x<halfWidth||y<rise||x>box.width-halfWidth||y>box.height||
      reserved.some(b=>x+halfWidth>b.left&&x-halfWidth<b.right&&y+15>b.top&&y-rise<b.bottom)
  }
}
try{stage=createStage($('#scene'),positionPins)}
catch(error){
  console.warn(error)
  root.classList.add('flat')
  notify('浏览器未启用 WebGL 2，当前仅可查看静态场景和史料。',true)
  for(const id of ['capture','in','out','reset','model'])$('#'+id).disabled=true
}
chapters.forEach((c,i)=>{
  const thumb=document.createElement('button')
  thumb.className='thumb'
  thumb.innerHTML='<img src="'+asset(c.id+'-small')+'" alt=""><span>'+indexLabel(i)+'</span><strong>'+c.title+'</strong>'
  thumb.onclick=()=>select(i)
  strip.append(thumb)
})
function drawPins(c){
  pins.replaceChildren()
  if(isModel)return
  for(const p of c.points){
    const dot=document.createElement('button')
    dot.className='pin'
    dot.innerHTML='<i></i><span>'+p.label+svg('right')+'</span>'
    dot.onclick=()=>readChapter(c,p)
    pins.append(dot)
  }
}

async function select(i=index,mode=isModel){
  const token=++ticket
  index=(i+chapters.length)%chapters.length
  isModel=mode
  ready=false
  const c=chapter()
  root.classList.toggle('model',mode)
  root.classList.add('busy')
  $('#loading').hidden=false
  $('#photo').setAttribute('aria-pressed',String(!mode))
  $('#model').setAttribute('aria-pressed',String(mode))
  $('#drag').textContent=mode?'拖动旋转':'拖动视角'
  $('#backdrop').style.backgroundImage=mode?'none':'url("'+asset(c.id)+'")'
  $('#backdrop').style.backgroundPosition=(c.focus*100)+'% center'
  $('h1').textContent=c.title
  $('time').textContent=c.date
  $('#copy p').textContent=mode?'空间关系示意 · 非实测比例':c.intro
  $('#scene').setAttribute('aria-label',c.title+(mode?'三维沙盘':'场景复原')+'，可拖动或缩放')
  for(const [n,b] of [...strip.children].entries())b.setAttribute('aria-current',String(n===index))
  const active=strip.children[index]
  strip.scrollTo({left:active.offsetLeft-strip.clientWidth/2+active.offsetWidth/2,behavior:'smooth'})
  drawPins(c)
  history.replaceState(null,'','#'+c.id)
  try{
    if(stage){
      const loaded=await stage.load(c,mode)
      if(ticket===token)ready=loaded
    }
    else{
      const aspect=16/9
      const h=Math.max(innerHeight,innerWidth/aspect)
      positionPins(c.points.map(p=>[p.u*h*aspect+(innerWidth-h*aspect)*c.focus,p.v*h+(innerHeight-h)/2]))
    }
  }catch(e){
    if(token===ticket){
      console.error(e)
      notify('场景载入失败，请重新选择场景。')
    }
  }finally{
    if(token===ticket){
      root.classList.remove('busy')
      root.classList.toggle('not-ready',!ready)
      $('#loading').hidden=true
    }
  }
}
const zoom=inward=>stage?.move(0,0,settings.steps.control**(inward?1:-1))
function quiet(){
  const state=root.classList.toggle('quiet')
  const button=$('#quiet')
  button.innerHTML=svg(state?'off':'eye')
  if(!state)stage?.move(0,0,1)
  button.title=state?'恢复界面':'隐藏标注与文字'
  button.setAttribute('aria-label',button.title)
}
async function save(model){
  if(!ready)return
  const c=chapter()
  const name=c.title+(isModel?'·空间示意':'·场景复原')
  try{
    notify(model?'正在打包三维模型…':'正在导出 4K 图片…',true)
    const blob=await (model?stage.glb():stage.snapshot(name))
    if(!blob?.size)throw Error('empty file')
    const a=document.createElement('a')
    a.href=URL.createObjectURL(blob)
    a.download=name+(model?'.glb':'-4K.png')
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),60000)
    notify(model?'已导出 GLB 模型':'已导出 3840 × 2160 图片')
  }catch(error){console.error(error);notify('导出未完成，请重新载入场景后再试。')}
}
$('#photo').onclick=()=>select(index,false)
$('#model').onclick=()=>select(index,true)
$('#saveModel').onclick=()=>save(true)
$('#prev').onclick=()=>select(index-1)
$('#next').onclick=()=>select(index+1)
$('#in').onclick=()=>zoom(true)
$('#out').onclick=()=>zoom(false)
$('#reset').onclick=()=>stage?.reset()
$('#quiet').onclick=quiet
$('#read').onclick=()=>readChapter(chapter())
$('#archives').onclick=()=>archive()
$('#about').onclick=()=>about(ready&&!isModel?()=>save(true):null)
$('#capture').onclick=()=>save(false)
$('#fullscreen').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{notify('此浏览器未开放全屏功能')}
}
document.onfullscreenchange=()=>{
  const button=$('#fullscreen')
  const active=!!document.fullscreenElement
  button.innerHTML=svg(active?'minimize':'maximize')
  button.title=active?'退出全屏':'全屏查看'
  button.setAttribute('aria-label',button.title)
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||$('dialog[open]'))return
  if(e.key==='ArrowLeft')select(index-1)
  if(e.key==='ArrowRight')select(index+1)
  if(['+','='].includes(e.key))zoom(true)
  if(e.key==='-')zoom(false)
  if(e.key==='0')stage?.reset()
  if(e.key.toLowerCase()==='h'||(e.key==='Escape'&&root.classList.contains('quiet')))quiet()
})
select()
