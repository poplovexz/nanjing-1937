import {incidentConfig as c,scenes} from './incidents.js'
import * as T from 'three'
import {loadAt,flameFront} from './actions.js'
import {ramp} from '../film/score.js'
import {city} from './terrain.js'

const iron=0x393938,rubber=0x251f1f,paint=0x4e5141,timber=0x69533c
const half=Math.PI/2
const truck=c.lorry
function lorry(k){
  const {box,beam,add,panel}=k
  const {deck,width,length}=truck
  const front=-length/2
  box(iron,[0,.64,0],[width-.24,.26,length-.3])
  panel('wood',[0,deck-.13,.98],[width,.21,2.73])
  box(paint,[0,1.06,-1.79],[1.13,.74,1.21])
  box(paint,[0,1.24,-.83],[1.75,1.14,1.16])
  for(const z of [-1.41,-.24])box(0x343334,[0,1.94,z],[1.61,.54,.066])
  box(paint,[0,2.22,-.82],[1.9,.124,1.44])
  box(iron,[0,.56,front-.06],[2.05,.15,.15])
  box(iron,[0,1.07,front-.038],[1.03,.69,.05])
  for(let j=-8;j<=8;j++)box(0x706f63,[j*.055,1.07,front-.07],[.025,.632,.02])
  for(const d of [-1,1]){
    const x=d*(width/2-.06)
    box(paint,[d*.84,1.93,-.83],[.064,.58,1.19])
    box(0x373936,[d*.88,1.93,-.83],[.044,.42,.89])
    box(iron,[d*.91,1.51,-.49],[.044,.046,.175])
    box(iron,[d*.91,.63,-.74],[.3,.064,1.39])
    add('rod',0xd0b886,[d*.73,1.2,front+.12],[.127,.146,.127],[half,0,0])
    for(const z of [-1.75,1.58]){
      beam(rubber,[d*.66,.47,z],[d*1.036,.47,z],.47)
      for(const [r,mat,offset] of [[.317,iron,.003],[.219,paint,.038],[.103,iron,.06]]){
        add('rod',mat,[d*(1.033+offset),.47,z],[r,.062,r],[0,0,half])
      }
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8
        box(rubber,[d*.85,.47+.447*Math.cos(a),z+.447*Math.sin(a)],[.317,.057,.113],[a,0,0])
      }
    }
    for(let i=0;i<4;i++){
      box(timber,[x,deck+.105+.195*i,1],[.112,.158,2.72])
      box(timber,[d*.45,deck+.104+.195*i,-.28],[.89,.158,.094])
    }
    for(const z of [-.24,.62,1.45,2.22]){
      box(iron,[x+d*.062,deck+.32,z],[.079,.944,.104])
      for(const y of [.09,.48,.69])box(0x958b77,[x+d*.105,deck+y,z],[.018,.034,.04])
    }
    box(0x813932,[d*.79,.8,2.36],[.144,.105,.066])
    for(const z of [.23,.97]){
      panel('wood',[d*.38,deck+.29,z],[.72,.58,.69])
      for(const side of [-1,1])box(iron,[d*.38+side*.267,deck+.29,z],[.045,.61,.71])
    }
    k.ball(d>0?0x847053:0x88795c,[d*.34,deck+.77,.76],[.41,.237,.56])
  }
  for(let i=0;i<5;i++){
    const y=deck+(i<3?.18:.48)
    const x=(i<3?i-1:i-3.5)*.53
    cloth(k,x,y,1.44,i)
  }
}
function cloth(k,x,y,z,i){
  const color=[0xc4a885,0x565867,0x95705a,0xb18d64,0xa5977c][i]
  for(const h of [-1,1]){
    k.box(color,[x,y+h*.066,z],[.474,.124,.354])
    k.beam(color,[x-.228,y+h*.067,z+.17],[x+.228,y+h*.067,z+.17],.061)
  }
  for(const d of [-1,1])k.box(0x4c3c33,[x+.14*d,y,z],[.027,.283,.437])
}
export function plunder(blocks,solid){
  const base=blocks.kit(city.seed)
  const positions=[]
  const fronts=scorchedShops(blocks)
  for(const s of scenes.filter(s=>s.kind==='sack')){
    const center=s.z-truck.offset
    base.pivot([s.x,0,center],0,()=>lorry(base))
    solid(s.x,center,truck.width,truck.length)
    base.pivot([s.x,0,s.z],0,()=>{
      const x=1.14*s.sign
      base.panel('wood',[x,.648,.92],[.56,.093,1.72])
      for(const d of [-1,1])for(const z of [.17,1.64]){
        base.box(timber,[x+d*.211,.33,z],[.063,.66,.063])
      }
    })
    for(const i of [0,1]){
      const goods=blocks.kit(s.index+i)
      cloth(goods,0,0,0,i)
      positions.push({s,i,mesh:blocks.store(goods,'被掠走的布匹')})
    }
  }
  blocks.store(base,'货车与被劫掠的商铺')
  return (elapsed,eye,above)=>{
    fronts(elapsed,eye,above)
    for(const {s,i,mesh} of positions){
      mesh.visible=!above&&Math.hypot(s.x-eye.x,s.z-eye.z)<city.limit
      if(!mesh.visible)continue
      const {load}=loadAt(elapsed.get(s)??0,s.sign,i)
      mesh.position.set(load.x+s.x,load.y,load.z+s.z)
      mesh.rotation.y=load.yaw
    }
  }
}
export function arsonSites(){
  const fires=[]
  for(const s of scenes.filter(s=>s.kind==='arson')){
    const x=s.x+s.sign*1.26
    fires.push({origin:[s.x,1.23,s.z,.21],moving:t=>{
      const [dx,y,dz]=flameFront(t,s.sign)
      return [s.x+dx,y,s.z+dz]
    },time:elapsed=>elapsed.get(s)??0,strength:elapsed=>{
      const t=elapsed.get(s)??0
      return ramp(.24,.92,t)*ramp(c.ignition+.71,c.ignition,t)
    }})
    for(const [y,d,size,start] of [[.38,0,1.04,c.ignition],[1.12,-1.16,.93,c.ignition+1.27],
      [1.6,1.28,.88,c.ignition+2.66],[3.18,-.18,1.24,c.spread]]){
      fires.push({origin:[x,y,s.z+d,size],strength:elapsed=>ramp(start,start+2.64,elapsed.get(s)??0)})
    }
  }
  return fires
}

function scorchedShops(blocks){
  const fronts=[]
  for(const s of scenes.filter(s=>s.kind==='arson')){
    const wood=blocks.kit(s.index)
    wood.panel('wood',[0,0,0],[1.28,2.14,.078],0xb09c7d)
    for(const y of [-.92,0,.92])wood.box(0x45352c,[0,y,.055],[1.32,.103,.085])
    const shutter=blocks.store(wood,'燃烧的门板')
    const char=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,
      uniforms:{amount:{value:0}},
      vertexShader:`varying vec2 p;
        void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 p;
        uniform float amount;
        void main(){
          float n=sin(26.*p.x+3.*p.y)+sin(32.*p.y+cos(p.x*81.));
          float r=length((p-vec2(.54,.17))*vec2(1.5,.92));
          float v=smoothstep(.0,.27,amount*1.02-r+.045*n);
          gl_FragColor=vec4(.014,.009,.006,v*amount*.64);
          #include <colorspace_fragment>
        }`
    })
    const soot=new T.Mesh(new T.PlaneGeometry(5.17,5.31),char)
    shutter.parent.add(soot)
    soot.position.set(s.x+s.sign*1.62,2.74,s.z)
    soot.rotation.y=-s.sign*half
    fronts.push({s,shutter,soot})
  }
  return (elapsed,eye,above)=>{
    for(const {s,shutter,soot} of fronts){
      const t=elapsed.get(s)??0
      const visible=!above&&Math.hypot(s.x-eye.x,s.z-eye.z)<city.limit
      shutter.visible=visible
      soot.visible=visible&&t>c.ignition
      if(!visible)continue
      const level=ramp(c.ignition,c.spread+5,t)
      soot.material.uniforms.amount.value=level
      const drop=ramp(c.spread+1.55,c.spread+2.28,t)
      const tilt=half*drop
      shutter.rotation.order='YXZ'
      shutter.rotation.set(tilt,-s.sign*half,drop*.084)
      shutter.position.set(s.x+s.sign*(1.58-1.07*Math.sin(tilt)),.185+1.07*Math.cos(tilt),s.z-.24)
    }
  }
}
