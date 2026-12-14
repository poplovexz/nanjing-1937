import {weather} from './surface.js'
import * as T from 'three'
import {ink as c,workshop,pi} from '../workshop.js'
import {furnish} from '../parts.js'
import {config,events,soundCues,ramp} from './score.js'
import {atmosphere} from './air.js'

const soot=0x282627
const lane=0x706c65
export const ground=z=>Math.max(0,Math.floor(-z+.5))*.115
const wood=0x483830

function houses(w,line=-10){
  const {pivot,house,pick,tree,box,beam,between}=w
  for(let i=-7;i<=7;i++){
    const x=i*5.4
    pivot([x,0,line],0,()=>{
      const height=between(4.8,6.43)
      house(5.34,4.4,height,i%5===3)
      box(c.tile,[0,height*.51,2.57],[5.4,.132,1.09],[.243,0,0])
      for(const s of [-1,1]){
        const p=s*2.28
        box(wood,[p,height*.25,2.83],[.113,height*.51,.115])
        box(c.stone,[p,.17,2.83],[.185,.34,.19])
      }
      if(i%2===0)box(soot,[1.9,2.46,2.99],[.158,1.43,.665])
    })
    if(i%3===-1||i%4===1)tree(x,line+3.66,between(5.5,8.9))
  }
  for(let i=-4;i<=4;i++){
    const x=i*9,z=line+4.2
    beam(wood,[x-.15,0,z],[x,7.9,z],.099)
    for(const y of [7.2,7.7]){
      box(c.wood,[x,y,z],[.12,.127,1.48])
      for(const s of [-.61,-.287,.287,.61])box(c.stone,[x,y+.104,z+s],[.058,.175,.064])
    }
    for(const dz of [-.61,.61]){
      let a=[x,7.81,z+dz]
      for(let j=1;j<=10;j++){
        const f=j/10
        const b=[x+9*f,7.81-3.1*f*(1-f),z+dz]
        beam(soot,a,b,.014);a=b
      }
    }
  }
}

function street(w){
  const {box,stone,between,pick,cart}=w
  box(soot,[0,-.128,0],[180,.2,50])
  houses(w,-9)
  for(let j=-6;j<8;j++)for(let i=-31;i<32;i++){
    box(pick([lane,0x75716a,0x69625b,0x787067]),[i*.82+.41*(j%2),-.046,j*.512],[.814,.088,.507])
  }
  for(let i=0;i<980;i++){
    const r=between(.04,.22),s=pick([-1,1])
    stone(pick([soot,c.stone,c.ochre,c.paving]),[between(-24,20),.03,s*between(2.5,4.94)],[r,r*.45,r*.59],[.12,between(-2,2),0])
  }
  for(let i=0;i<16;i++){
    const x=between(-18,13)
    box(wood,[x,.165,-3.44],[between(.7,2.4),.094,.143],[.15,between(-.81,.81),between(-.19,.19)])
  }
  cart(-3.25,-3.04,1.2,false)
  cart(8,-3.04,1.85,false)
}
function room(w){
  const {box,ball,add,beam,pick,between,pivot,house}=w
  box(c.ground,[0,-.14,-8],[60,.18,32])
  for(let i=-9;i<10;i++)box(pick([wood,0x584138,0x634939]),[.42*i,-.06,1],[.416,.12,8.2])
  for(const s of [-1,1]){
    box(c.wall,[s*3.76,1.86,1],[.15,3.72,8])
    box(c.rail,[s*2.325,.39,-2.9],[2.85,.78,.16])
    box(c.rail,[s*2.325,2.956,-2.9],[2.85,1.48,.16])
    box(wood,[s*.89,1.34,-2.86],[.14,2.68,.26])
    for(let j=0;j<14;j++)box(wood,[s*(1.01+j*.21),1.5,-2.9],[j%3?.032:.068,1.55,.14])
    for(let j=0;j<7;j++)box(wood,[s*2.33,.74+j*.25,-2.9],[2.85,.041,.104])
    pivot([s*.88,0,-2.958],s*1.26,()=>{
      box(wood,[-s*.421,1.34,0],[.851,2.68,.104])
      for(const y of [.24,1.09,2.38])box(c.rail,[-s*.42,y,.065],[.81,.103,.07])
      add('ring',c.iron,[-s*.67,1.14,.127],[.08,.08,.08])
    })
  }
  box(wood,[0,2.73,-2.865],[2.12,.19,.26])
  box(soot,[0,3.24,-2.9],[2.2,.92,.25])
  box(soot,[0,3.74,1],[7.7,.18,8.2])
  for(const x of [-6,.65,7.3])pivot([x,0,-16],0,()=>house(6.67,4.92,5.5))
  box(wood,[-2.02,.88,.465],[1.24,.09,1.63])
  for(const x of [-2.5,-1.54])for(const z of [-.18,1.11])
    box(wood,[x,.44,z],[.086,.88,.086])
  for(const z of [0,.63]){
    add('rim',c.paper,[-1.74,1,z],[.13,.14,.13])
    beam(c.pine,[-1.63,1.079,z-.078],[-1.87,1.079,z+.091],.009)
  }
  for(let i=0;i<3;i++)ball(c.rail,[2.5,.36,-1+i*.74],[.312,.425,.31])
  for(let i=0;i<72;i++)ball(c.paper,[between(-3,3),between(.2,2.8),between(-2.8,-1.9)],[.002,.002,.002])
}
function wharf(w){
  const {box,beam,stone,tree,between,pick,pivot,house,add}=w
  const step=ground(-1)
  for(let j=0;j<12;j++){
    const h=ground(-j)
    box(lane,[0,h-.34,-j],[100,.63,1.004])
    for(let i=-24;i<=24;i++){
      box(pick([0x81766a,0x756e63,0x736d67,0x777571]),[1.38*i+.69*(j%2),h-.053,-j],[1.372,.105,.993])
    }
  }
  for(let i=0;i<1500;i++){
    const z=between(-8.5,.52),r=z<-.3?between(.011,.043):between(.058,.213)
    stone(pick([lane,c.stone,c.soot,c.paving]),[between(-28,28),ground(z),z],[r,r*.64,r*.8])
  }
  for(let j=-5;j<=5;j++){
    const x=j*6.32
    pivot([x,step*11,-13.5],0,()=>house(6.28,4.61,between(4.95,6.22)))
    tree(x+between(-1,1),-9.75,between(6,9))
    if(j%2===0)tree(x+2.43,-9.15,between(4,7))
  }
  pivot([7.65,0,0],0,()=>{
    box(soot,[0,.117,9.32],[9.8,.62,3.61])
    for(let j=0;j<17;j++)box(wood,[0,.467,7.59+j*.212],[9.67,.113,.207])
    for(let j=0;j<40;j++)box(c.rail,[0,.082+.0111*j,.189*j],[2.25,.122,.182])
    for(const s of [-1,1]){
      const x=1.064*s
      for(let i=0;i<8;i++){
        for(const d of [-1,1])beam(soot,[x,.13+i*.054+(d>0?.93:0),.946*i],[x,.188+i*.054+(d>0?0:.93),.946*(i+1)],.035,true)
      }
      for(const y of [.11,1.076])beam(c.iron,[x,y,0],[x,y+.432,7.6],.074,true)
      for(const z of [7.83,10.76])beam(wood,[s*4.62,-.25,z],[s*4.62,1.4,z],.14)
    }
  })
  for(const x of [-14,-9,-4.7,4.8,11.95,16,21]){
    beam(wood,[x,-.27,.87],[x,1.61,.87],.145)
    for(let i=0;i<8;i++)add('ring',c.pine,[x,.83+i*.032,.87],[.159,.159,.159],[pi/2,0,0])
  }
  for(const x of [-11,21]){
    const z=34+x*.31
    ballBoat(w,x,z)
  }
}
function ballBoat({ball,box,beam},x,z){
  ball(soot,[x,.07,z],[5,.79,1.41])
  box(c.stone,[x,1.07,z],[6,.79,2.13])
  box(c.iron,[x,1.51,z],[6.38,.103,2.32])
  box(c.rail,[x,1.92,z],[3,.81,1.94])
  beam(soot,[x,2.24,z],[x,3.92,z],.317)
  for(let i=-3;i<=3;i++)box(soot,[x+i*.75,1.21,z-1.07],[.38,.3,.067])
}

export function place(id,options={}){
  const scene=new T.Scene()
  const w=workshop(config.seed)
  const quay=id==='wharf'
  const interior=id==='room'
  const atmosphereAt=atmosphere(scene,quay)
  const build={room,street,wharf}
  build[id]({...w,...furnish(w)})
  if(options.complete){
    if(interior){
      w.box(c.wall,[0,1.85,4.78],[7.6,3.7,.14])
      for(const y of [.2,2.68])w.box(wood,[0,y,4.65],[7.6,.18,.18])
    }else if(!quay){
      w.pivot([0,0,0],Math.PI,()=>houses({...w,...furnish(w)},-10))
    }
  }
  const environment=w.finish(id)
  environment.children.forEach(mesh=>weather(mesh.material))
  scene.add(environment)
  const fill=new T.HemisphereLight(0xd3dde5,0x978477,interior?.71:1.09)
  const main=new T.DirectionalLight(0xffd6aa,interior?3.54:2.83)
  main.position.set(9,12,interior?-23:17)
  main.castShadow=true
  const dist=quay?20:14
  Object.assign(main.shadow.camera,{left:-dist,right:dist,top:dist,bottom:-dist,near:.5,far:64})
  main.shadow.mapSize.setScalar(options.shadow??config.shadowSize)
  main.shadow.bias=-.00019
  main.shadow.normalBias=.013
  main.shadow.radius=2
  const rim=new T.DirectionalLight(0xc9dceb,interior?.42:.61)
  rim.position.set(-3,4,-6)
  const glow=new T.PointLight(0xe36528,0,17,1.5)
  glow.position.set(0,2.12,-2.71)
  scene.add(main,fill,glow,rim)
  let hat
  if(quay){
    const prop=workshop(config.seed)
    prop.ball(0x33383b,[0,.008,0],[.125,.106,.15])
    prop.add('rod',0x242a30,[0,-.032,0],[.133,.049,.158])
    prop.ball(0x373737,[0,.086,0],[.014,.036,.016])
    hat=prop.finish('象征性物件 · 布帽')
    scene.add(hat)
  }
  const update=(t,waterTime=t)=>{
    atmosphereAt(t,waterTime)
    if(!quay)return
    const echo=soundCues.reduce((m,at)=>t<at?m:Math.max(m,1-ramp(at,at+.129,t)),0)
    const fire=t>events.fire
    glow.position.z=fire?-2.71:-7.64
    glow.intensity=fire?36+5*Math.sin(t*17.4):echo*8.7
    hat.visible=t>=50
    hat.position.set((t-50)*.065,-.104+.017*Math.sin(t*2.5),5.7+.097*Math.cos(t*1.6))
    hat.rotation.set(.109*Math.sin(t*2.5),t*.19,-.187+.091*Math.cos(t*2))
  }
  return {scene,update,hat}
}
