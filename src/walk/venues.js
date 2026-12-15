import * as T from 'three'
import {beds,layout} from '../bedding.js'
import {makeModel} from '../models.js'
import {courtyard,ward,wrapped} from '../tour/sets.js'
import {weather} from '../film/surface.js'
import {ink as c,pi} from '../workshop.js'
import {stops,local} from './route.js'
import {homeDoor} from '../tour/actors.js'
const sides=[-1,1]
const rotate=(a,x,z)=>[x*Math.cos(a)+z*Math.sin(a),z*Math.cos(a)-x*Math.sin(a)]
const warm=0x5b4738

function home(k,barrier){
  const {box,panel,sign,pivot}=k
  panel('plaster',[0,1.73,5.94],[12.5,3.46,.26])
  for(const s of sides){
    box(c.tile,[0,4.02,3.12+s*1.61],[13.6,.16,3.68],[s*.41,0,0])
    for(let i=0;i<62;i++)k.beam(c.tile,[i*.213-6.51,4.85,3.12],[i*.213-6.51,3.46,3.12+s*3.31],.076)
    panel('plaster',[s*6.36,1.63,0],[.32,3.26,12])
    barrier(s*6.36,0,.32,12)
    barrier(s*3.86,.65,4.88,.34)
  }
  for(const i of [-5,-3,-1,1,3,5])box(warm,[i,1.76,5.73],[.132,3.52,.152])
  for(const [x,w] of [[2.42,8.11],[-5.04,2.9]]){
    panel('rubble',[x,1.54,-5.55],[w,3.09,.54])
    barrier(x,-5.55,w,.55)
  }
  pivot([0,0,-5.87],pi,()=>sign('五號',[1.21,1.71,.04],.22,.4,true,true))
  barrier(-2.62,-5.55,2,.27,t=>homeDoor(local('home',t))<.61)
  barrier(0,5.94,12.7,.32)
  barrier(-3.51,3.35,1.99,1.39)
  barrier(3.74,3.27,2.73,1.63)
  for(let i=0;i<2;i++)k.ball(c.soot,[.35+i*.31,.255,2.57+i*.16],[.072,.058,.13])
  for(const p of [1,2])k.beam(c.wood,[-2.59,.222,2.42+p*.21],[-2.27,.228,2.46+p*.21],.019)
}
function school(k,barrier){
  const {box,ball,panel}=k
  panel('brick',[0,3.16,-4.104],[17.39,6.34,.082])
  for(let n=-4;n<=4;n++){
    const x=n*1.88
    for(const y of [1.6,4.81])k.windowGrid(x,y,-4.03,1.4,2.12,4,5)
    if(n%2===0)box(c.rail,[x,.98,-3.51],[.162,1.96,.166])
  }
  box(c.wood,[0,2.97,-3.88],[17.48,.152,1.27])
  k.sign('金陵女子文理學院',[0,3.12,-3.11],5.84,.74,false,true)
  for(let j=0;j<8;j++){
    const x=-6.8+j*1.52
    box(j%2?c.bag:c.pine,[x,.034,-2.31],[1.26,.063,2.18])
    ball(c.linen,[x,.17,-3.09],[.39,.123,.22])
  }
  barrier(0,-6.84,17.37,5.52)
  barrier(9.43,3,.12,12.33)
  barrier(4.5,3,.963,4.31)
}
function hospital(k,barrier,group){
  const {box,panel}=k
  panel('plaster',[0,2.25,-8.87],[12,4.5,.35])
  panel('wood',[0,4.49,0],[12.7,.19,18.6])
  for(const s of sides){
    panel('brick',[s*3.83,2.2,9],[4.35,4.4,.44])
    panel('brick',[s*6.11,2.19,0],[.19,4.38,18.1])
    k.windowGrid(s*3.75,2.22,9.25,2.59,2.16,5,4)
    box(c.wall,[s*5.83,2.44,0],[.153,4.04,18])
    for(let j=0;j<6;j++){
      k.pivot([s*5.68,0,j*3-7.5],-s*pi/2,()=>k.windowGrid(0,2.45,.03,1.93,2.38,3,4))
      box(warm,[s*5.72,4.04,j*3-7.5],[.19,.78,1.94])
    }
    barrier(s*3.83,9,4.35,.44)
    barrier(s*5.88,0,.42,18)
  }
  for(const {x,z} of beds)barrier(x,z,layout.length,layout.width)
  barrier(0,-8.87,12,.35)
  box(c.wood,[0,3.89,9],[3.42,1.02,.33])
  k.sign('金陵大學醫院',[0,3.89,9.27],4.88,.82,false,true)
  for(const y of [0,1])box(0x982923,[0,2.7,-8.65],[y?.89:.259,y?.259:.89,.09])
  for(const z of [-7,-3,1,5,8])box(c.wood,[0,4.38,z],[11.8,.22,.16])
  const glow=new T.PointLight(0xffe0b2,18,13,1.34)
  glow.position.set(.02,3.54,1.6)
  group.add(glow)
}
function burial(k,barrier,group,library){
  const material=library.earth.clone()
  material.color.set(0xd0bc9f)
  material.map=material.map.clone()
  material.map.repeat.set(3.2,.6)
  material.normalMap=material.normalMap.clone()
  material.normalMap.repeat.copy(material.map.repeat)
  for(let row=0;row<3;row++){
    const g=new T.PlaneGeometry(12.54,2.16,113,22)
    g.rotateX(-pi*.5)
    const v=g.attributes.position
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),z=v.getZ(i)
      const r=Math.min(1,Math.max(0,Math.min(6.14-Math.abs(x),1.01-Math.abs(z+.074*Math.sin(x*2)))))
      v.setY(i,Math.sin(r*1.57)*(.527+.093*Math.sin(x*1.8)+k.between(-.091,.092))-.035)
    }
    g.computeVertexNormals()
    const mound=new T.Mesh(g,material)
    mound.castShadow=mound.receiveShadow=true
    mound.position.set(-4.42,0,row*4-3.69)
    group.add(mound)
  }
  const {box,beam,tree}=k
  box(c.wood,[4.55,.846,4.28],[1.69,.08,1.11])
  for(const s of sides)for(const d of sides)box(c.rail,[4.55+s*.7,.42,4.28+d*.42],[.08,.84,.08])
  box(c.paper,[4.52,.92,4.13],[.73,.066,.55])
  for(let i=0;i<14;i++)beam(c.pine,[4.23+i*.045,.956,3.89],[4.23+i*.045,.956,4.36],.004)
  for(let i=0;i<5;i++)beam(c.rail,[4.19,.955,3.91+i*.1],[4.85,.955,3.91+i*.1],.004)
  for(const s of sides)tree(8.73*s,6.14,6.1)
  barrier(4.55,4.28,1.69,1.11)
}
function stall(k,barrier){
  const {box,add,beam}=k
  for(const d of [-1,1]){
    box(warm,[-4.3,.79,d*1.53],[1.63,.114,1.46])
    for(const s of sides)for(const end of sides)box(warm,[-4.3+s*.63,.39,d*1.53+end*.56],[.08,.79,.08])
    for(let j=0;j<2;j++){
      add('rim',c.paper,[-4.3,.91,d*1.53+.35*j],[.12,.155,.12])
      for(const s of sides)beam(c.wood,[-4.11,.867,d*1.53+s*.017],[-3.9,.867,d*1.53+s*.016],.008)
    }
    barrier(-4.3,d*1.53,1.63,1.46)
    beam(c.rail,[-3.25,0,d*2.56],[-3.25,2.53,d*2.56],.052)
  }
  box(0x98846a,[-4.67,2.72,0],[3.43,.087,5.41],[0,0,.176])
}
const decorations={home,stall,college:school,hospital,burial}
const animation={home:courtyard,hospital:ward,burial:wrapped}
export function venues(scene,blocks,solid){
  const ticks=[]
  for(const s of stops){
    const {id,point:[x,z],axis}=s
    if(!decorations[id])continue
    const angle=pi/2*axis
    const group=new T.Group()
    group.position.set(x,0,z)
    group.rotation.y=angle
    scene.add(group)
    if(id!=='stall'){
      const {model}=makeModel(s,true,true)
      group.add(model)
    }
    if(animation[id])ticks.push([id,animation[id](group)])
    group.traverse(m=>{if(m.isInstancedMesh&&!m.geometry.hasAttribute('expression'))weather(m.material)})
    const barrier=(u,v,w,d,enabled)=>{
      const [dx,dz]=rotate(angle,u,v)
      solid(x+dx,z+dz,axis?d:w,axis?w:d,enabled)
    }
    const kit=blocks.kit(s.start)
    decorations[id](kit,barrier,group,blocks.library)
    blocks.store(kit,s.title,group)
  }
  return t=>ticks.forEach(([key,step])=>step(local(key,t)))
}
