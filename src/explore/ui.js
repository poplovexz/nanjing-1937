import {site} from './moments.js'
import {idsFor} from '../chapters.js'
import {records} from '../sources.js'
import {createElement,SlidersHorizontal,Store,House,Ship,School,Hospital,Trees,Orbit,Route,BookOpen,CircleHelp,Camera,Maximize,Minimize,Eye,EyeOff,Plus,Minus,Scan,MapPin,
  RotateCcw,ArrowUpRight,X,Move,Mouse,Focus,Play,Pause,VolumeX,Volume2,SkipForward,ChevronRight} from 'lucide'
import {references} from '../film/score.js'
import {prefs,anchor} from './moments.js'

export const $=sel=>document.querySelector(sel)
const icons={mix:SlidersHorizontal,street:Store,homeSite:House,river:Ship,college:School,hospital:Hospital,burial:Trees,orbit:Orbit,route:Route,book:BookOpen,help:CircleHelp,camera:Camera,full:Maximize,exit:Minimize,
  eye:Eye,show:EyeOff,plus:Plus,minus:Minus,home:Scan,pin:MapPin,restart:RotateCcw,external:ArrowUpRight,
  close:X,drag:Move,wheel:Mouse,focus:Focus,play:Play,pause:Pause,muted:VolumeX,sound:Volume2,skip:SkipForward,right:ChevronRight}
export const icon=key=>createElement(icons[key],{'aria-hidden':'true','stroke-width':1.65})
document.querySelectorAll('[data-ico]').forEach(el=>el.replaceWith(icon(el.dataset.ico)))
const note=$('#note'),space=$('#space'),pins=$('#pins'),reader=$('#reader')
let noticeTimer
export function state(id,label,key){
  const button=$(id)
  if(key)button.querySelector('svg').replaceWith(icon(key))
  button.title=label
  button.setAttribute('aria-label',label)
}
export function notify(text,persistent=false){
  const toast=$('#toast')
  clearTimeout(noticeTimer)
  toast.hidden=!text
  toast.textContent=text
  if(!persistent)noticeTimer=setTimeout(()=>toast.hidden=true,prefs.noticeTime)
}
export function hideNote(){
  note.hidden=true
  $('#story').hidden=false
}
export function markers(moment,select){
  hideNote()
  pins.replaceChildren()
  for(const [i,[name,,description,ref=0]] of moment.points.entries()){
    const button=document.createElement('button')
    button.className='marker'
    const text=document.createElement('span')
    text.append(name,icon('right'))
    button.append(text,document.createElement('i'))
    button.onclick=()=>{
      select(i)
      $('#note h2').textContent=name
      $('#note p').textContent=description
      $('#note a').href=records[ref]?.url??references[ref][2]
      note.hidden=false
      $('#story').hidden=true
      note.scrollTop=0
    }
    pins.append(button)
  }
}
export function positionMarkers(moment,frame,eye){
  if(pins.hidden||space.classList.contains('clean'))return
  const {width,height}=pins.getBoundingClientRect()
  const {margin,offset}=prefs.pin
  const used=['header','#locations','.tools',note.hidden?'#story':'#note','footer','.hint']
    .map(s=>$(s).getBoundingClientRect()).filter(r=>r.width)
  for(const [i,button] of [...pins.children].entries()){
    const pos=eye.project(anchor(moment.points[i][1],frame),width,height)
    if(!pos){button.hidden=true;continue}
    button.hidden=false
    const [x,y]=pos
    const w=button.offsetWidth*.5+margin,h=button.offsetHeight+margin
    const rect={left:x-w,right:x+w,top:y-h,bottom:y+offset}
    if(x<w||x>width-w||y<h||y>height||used.some(b=>
      b.left<rect.right&&b.right>rect.left&&b.top<rect.bottom&&b.bottom>rect.top)){
      button.hidden=true
      continue
    }
    used.push(rect)
    button.style.left=x+'px'
    button.style.top=y+'px'
  }
}
export function evidence(){
  $('#evidenceTitle').textContent=site.title+' · '+site.place
  $('#summary').textContent=site.intro
  $('#context').textContent=site.id==='river'?site.context.replace('，停在被押者坐下之后',''):site.context
  $('#limits').textContent=site.limit
  $('#references').replaceChildren()
  const links=idsFor(site).map(id=>records[id]).map(r=>[r.owner,r.title,r.url])
  if(site.id==='river')links.push(references[1])
  for(const [org,description,href] of links){
    const link=document.createElement('a')
    const small=document.createElement('span')
    small.textContent=org
    link.href=href
    link.target='_blank'
    link.rel='noopener noreferrer'
    link.append(small,description+' ↗')
    $('#references').append(link)
  }
}
export function panels(pause,invalidate){
  if(location.protocol==='file:')$('#archive').href='./Nanjing-1937.html'
  function read(help){
    pause()
    $('#heading').textContent=help?'操作帮助':site.title+' · 史料与说明'
    $('#directions').hidden=!help
    $('#evidence').hidden=help
    reader.showModal()
    reader.scrollTop=0
  }
  $('#help').onclick=()=>read(true)
  $('#sources').onclick=()=>read(false)
  $('#close').onclick=()=>reader.close()
  $('#dismiss').onclick=()=>{hideNote();invalidate()}
  $('#labels').onclick=()=>{
    pins.hidden=!pins.hidden
    $('#labels').setAttribute('aria-pressed',String(!pins.hidden))
    state('#labels',pins.hidden?'显示史料标注':'隐藏史料标注')
    hideNote()
    invalidate()
  }
  $('#quiet').onclick=()=>{
    const hidden=space.classList.toggle('clean')
    $('#quiet').setAttribute('aria-pressed',String(hidden))
    state('#quiet',hidden?'显示界面（H）':'隐藏界面（H）',hidden?'show':'eye')
    invalidate()
  }
  const expanded=()=>document.fullscreenElement||space.classList.contains('expanded')
  function sync(){state('#full',expanded()?'退出全屏':'全屏',expanded()?'exit':'full')}
  $('#full').onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen()
    else if(expanded())space.classList.remove('expanded')
    else try{await document.documentElement.requestFullscreen()}catch{space.classList.add('expanded')}
    sync()
  }
  document.onfullscreenchange=sync
  window.addEventListener('keydown',e=>{
    if(reader.open||e.key!=='Escape')return
    space.classList.remove('expanded')
    sync()
    if(space.classList.contains('clean'))$('#quiet').click()
    else $('#dismiss').click()
  })
}
