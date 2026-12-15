import * as T from 'three'
import {studio} from './studio.js'
import {alley,room} from './places.js'
import {diary,bottle,recording} from './objects.js'
import {settings} from '../config.js'
const {clamp,lerp,smoothstep}=T.MathUtils
const warm={sky:0xb1af9d,sun:0xffdfb2,fill:1.61,power:2.15,at:[3,9,4],span:11,fog:.025}
const interior={...warm,fill:1.26,power:3.3,at:[-3,4,-9],span:5,fog:.022}
// Camera keyframes are in metres. Each row contains progress, eye, target and vertical FOV.
const shots={
  diary:{make:diary,rig:{...interior,fill:.58,sky:0x34414c,sun:0x9cb5ea,power:1.58},
    limits:[-1.08,1.05,.66,2.86],keys:[
      [0,.57,1.346,1.81,-.06,.947,.025,42],[.47,.013,1.24,1.48,.02,.951,-.126,41],
      [1,-.191,1.341,1.13,.111,.956,-.162,43]]},
  lijixiang:{make:alley,rig:warm,limits:[-1.16,1.16,-3.71,7.25],keys:[
    [0,-.35,1.63,6.91,.134,2.49,-.86,55],[.55,-.18,1.58,4.92,.43,2.5,-1.9,58],
    [.79,.023,1.621,3.894,.724,2.14,.33,56],[1,.028,1.626,.82,0,2.62,-5,59]]},
  room19:{make:room,rig:{...interior,sky:0xe4dfcc,sun:0xffefd8,fill:1.23,fog:.027},limits:[-4.94,4.94,-3.39,1.27],
    door:{span:.284,hall:.335,inside:-.43,roomLeft:-.91,roomRight:1.45},
    portraitPan:[.173,.39],keys:[
    [0,-.13,1.55,1.27,.344,1.42,-.6,60],[.28,-.087,1.58,1.131,.129,1.42,-.4,58],
    [.51,.002,1.59,.639,.01,1.27,-2.6,62],[.74,.008,1.55,-.5,-.041,1.29,-3.19,63],
    [.86,.063,1.53,-1.991,-.08,1.41,-3.71,58],
    [1,.11,1.562,-3.18,.026,1.31,-4.19,43]]},
  tangshan:{make:bottle,rig:{...interior,fill:.78,power:.42},limits:[-.77,.77,.644,2.61],keys:[
    [0,.384,1.351,1.623,.007,1.19,0,35],[.4,.089,1.258,1.241,.008,1.17,0,36],
    [.74,-.138,1.245,1.029,-.021,1.166,0,37],[1,-.214,1.243,.96,-.049,1.17,0,36]]},
  recording:{make:recording,rig:{...interior,fill:1.61,power:1.12},limits:[-1,1,.76,2.87],keys:[
    [0,-.31,1.32,1.46,.023,1.019,-.08,42],[.55,.093,1.23,1.328,-.022,1.016,0,40],
    [1,.45,1.42,1.96,.03,1.06,-.134,39]]}
}
export function exhibit(town,canvas){
  const {renderer,library,finish}=town.studio
  const camera=new T.PerspectiveCamera(50,1,.021,95)
  const pressed=new Set()
  const input={yaw:0,pitch:0,zoom:1}
  let set,shot,manual=false,drag,progress=0,dirty=true
  const reset=()=>{manual=false;drag=null;pressed.clear();Object.assign(input,{yaw:0,pitch:0,zoom:1});dirty=true}
  function choose(id){
    if(shot===shots[id])return
    reset()
    set?.dispose()
    shot=shots[id]
    const g=studio(library,shot.rig)
    shot.make(g)
    set=g.seal()
    renderer.shadowMap.enabled=true
    renderer.shadowMap.needsUpdate=true
  }
  function pose(at){
    const keys=shot.keys
    const i=Math.max(0,keys.findIndex(k=>k[0]>at)-1)
    const a=at>=1?keys.at(-2):keys[i],b=at>=1?keys.at(-1):keys[i+1]
    const u=(at-a[0])/(b[0]-a[0])
    const [x,y,z,tx,ty,tz,f]=a.slice(1).map((v,j)=>lerp(v,b[j+1],.47*u+.53*smoothstep(u,0,1)))
    camera.position.set(x,y,z)
    camera.rotation.order='YXZ'
    camera.lookAt(tx,ty,tz)
    input.pitch=camera.rotation.x
    input.yaw=camera.rotation.y
    if(shot.portraitPan){
      const [angle,end]=shot.portraitPan
      input.yaw-=angle*(1-smoothstep(at,0,end))*(1-smoothstep(camera.aspect,.42,.93))
    }
    input.fov=f
  }
  function paint(t,p,dt,capture=false){
    if(!set)return
    progress=p
    camera.aspect=capture?settings.frame.width/settings.frame.height:canvas.clientWidth/canvas.clientHeight
    if(!manual)pose(p)
    if(pressed.size){
      const axis=(a,b)=>Number(pressed.has(a))-Number(pressed.has(b))
      const [left,right,near,far]=shot.limits
      const x=axis('KeyD','KeyA'),z=axis('KeyS','KeyW')
      const stride=dt*Math.min(1.9,(far-near)*.4)/Math.max(1,Math.hypot(x,z))
      const v=camera.position,a=input.yaw
      const d=shot.door
      const [minX,maxX]=!d||v.z>=d.hall?[left,right]:v.z<=d.inside?[d.roomLeft,d.roomRight]:[-d.span,d.span]
      v.x=clamp(v.x+(Math.cos(a)*x+Math.sin(a)*z)*stride,minX,maxX)
      const blocked=d&&Math.abs(v.x)>d.span
      const [minZ,maxZ]=!blocked?[near,far]:v.z>=d.hall?[d.hall,far]:[near,d.inside]
      v.z=clamp(v.z+(Math.cos(a)*z-Math.sin(a)*x)*stride,minZ,maxZ)
      input.yaw+=dt*axis('ArrowLeft','ArrowRight')
      input.pitch+=dt*axis('ArrowUp','ArrowDown')
    }
    camera.rotation.set(clamp(input.pitch,-1.35,1.18),input.yaw,0,'YXZ')
    camera.fov=clamp(input.zoom*input.fov/Math.min(1,Math.sqrt(camera.aspect)),20,89)
    camera.updateProjectionMatrix()
    set.update(t)
    finish(set.scene,camera,1,capture)
    dirty=false
  }
  function bind(zone){
    zone.onpointerdown=e=>{
      if(!set)return
      zone.setPointerCapture(e.pointerId)
      manual=true
      drag=[e.clientX,e.clientY]
    }
    zone.onpointermove=e=>{
      if(!drag)return
      const factor=1.8/Math.min(zone.clientWidth,zone.clientHeight)
      input.yaw-=(e.clientX-drag[0])*factor
      input.pitch=clamp(input.pitch-(e.clientY-drag[1])*factor,-1.35,1.18)
      drag=[e.clientX,e.clientY];dirty=true
    }
    zone.onlostpointercapture=()=>drag=null
    zone.onwheel=e=>{manual=true;input.zoom=clamp(input.zoom+e.deltaY*.00065,.54,1.3);dirty=true}
    zone.ondblclick=reset
  }
  function photo(t,title){
    const prev=renderer.getSize(new T.Vector2())
    const {width,height}=settings.frame
    try{
      renderer.setSize(width,height,false)
      paint(t,progress,0,true)
      const result=document.createElement('canvas')
      result.width=width;result.height=height
      const c=result.getContext('2d')
      c.drawImage(canvas,0,0)
      c.font='500 '+Math.round(height*.019)+'px "Noto Serif CJK SC",serif'
      c.fillStyle='#fff4df';c.shadowColor='black';c.shadowBlur=12
      c.fillText('南京 · 1937　｜　'+title+'　·　三维示意，非实拍',width*.036,height*.94)
      result.toBlob(blob=>{
        if(!blob)return
        const a=document.createElement('a')
        a.download=title+'-4K.png';a.href=URL.createObjectURL(blob)
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)
      })
    }finally{renderer.setSize(prev.x,prev.y,false);dirty=true}
  }
  return {choose,paint,bind,photo,reset,pressed,key(code){pressed.add(code);manual=true;dirty=true},
    resize(){dirty=true},get dirty(){return dirty||pressed.size>0}, get manual(){return manual},
    dispose(){reset();set?.dispose();shot=set=undefined}}
}
