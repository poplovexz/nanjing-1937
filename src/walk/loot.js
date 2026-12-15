import {incidentConfig as c,scenes} from './incidents.js'
import * as T from 'three'
import {loadAt,flameFront} from './actions.js'
import {ramp} from '../film/score.js'
import {buildTruck} from './lorry.js'
import {city} from './terrain.js'

const timber=0x69533c
const half=Math.PI/2
const truck=c.lorry
function lorry(k){
  const {deck,width}=truck
  k.panel('wood',[0,deck-.085,.98],[width,.141,2.738])
  for(const d of [-1,1]){
    for(let i=0;i<4;i++){
      k.panel('wood',[d*(width/2-.061),deck+.105+.195*i,1],[.096,.176,2.72],0xd4c3a9)
      k.panel('wood',[d*.45,deck+.104+.195*i,-.28],[.89,.174,.084])
    }
    for(const z of [.23,.97])k.panel('wood',[d*.38,deck+.29,z],[.72,.58,.69])
  }
  for(let i=0;i<5;i++){
    const y=deck+(i<3?.18:.48)
    const x=(i<3?i-1:i-3.5)*.53
    cloth(k,x,y,1.44,i)
  }
}
function cloth(k,x,y,z,i){
  const color=[0xc4a885,0x565867,0x95705a,0xb18d64,0xa5977c][i]
  const binding=0x534133
  for(let j=0;j<4;j++){
    const center=y+(j-1.5)*.065,half=.233+.004*Math.cos(i+j)
    k.box(color,[x,center,z],[2*half,.061,.339])
    for(const d of [-1,1]){
      const end=z+d*.169
      k.beam(color,[x-half,center,end],[x+half,center,end],.032)
      k.beam(j%2?0x938470:0xb19878,[x+d*half,center-.017,z-.16],[x+d*half,center-.017,z+.16],.004)
    }
  }
  for(const d of [-1,1]){
    const strap=x+.143*d
    for(const side of [-1,1]){
      k.box(binding,[strap,y+.133*side,z],[.019,.009,.403])
      k.box(binding,[strap,y,z+.202*side],[.019,.269,.009])
    }
    k.ball(binding,[strap,y+.144,z+.065],[.024,.014,.026])
  }
}
export function plunder(blocks,solid){
  const base=blocks.kit(city.seed)
  const positions=[],fleet=[]
  const vehicle=buildTruck()
  const fronts=scorchedShops(blocks)
  for(const s of scenes.filter(s=>s.kind==='sack')){
    const center=s.z-truck.offset
    base.pivot([s.x,0,center],0,()=>lorry(base))
    solid(s.x,center,truck.width,truck.length)
    const model=vehicle.clone()
    model.position.set(s.x,0,center)
    fleet.push(model)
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
  const street=blocks.store(base,'货车与被劫掠的商铺')
  street.add(...fleet)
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
