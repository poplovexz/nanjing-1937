import {temple,qinhuai} from '../landmarks/qinhuai.js'
import {signMaker} from '../walk/fabric.js'
import * as T from 'three'
import {makeModel} from '../models.js'
import {ink as c,workshop,pi} from '../workshop.js'
import {furnish} from '../parts.js'
import {weather} from '../film/surface.js'
import {atmosphere} from '../film/air.js'
import {config,ramp,randomSeries} from '../film/score.js'
import {homeDoor,transfer,procession} from './actors.js'
import {patients} from './patients.js'

export function part(scene,name,build){
  const kit=workshop(config.seed)
  build({...kit,...furnish(kit)})
  const object=kit.finish(name)
  scene.add(object)
  return object
}
function decoration(scene,place){
  const interior=['hospital','home'].includes(place)
  if(place==='market'){
    const k=workshop(config.seed),sign=signMaker()
    k.signs={}
    k.sign=(...args)=>sign(k,...args)
    k.pivot([-qinhuai.axis,0,-16-qinhuai.arch],0,()=>temple(k,undefined,false))
    scene.add(k.finish('夫子庙前的木坊与庙门',k.signs))
  }
  part(scene,'周边环境',({box,pivot,house,beam,tree,between,ball})=>{
    box(c.ground,[0,-.28,0],[270,.52,270])
    if(place==='market'){
      pivot([0,0,27],pi,()=>house(16,5,5.71))
      for(const s of [-1,1]){
        for(let i=0;i<5;i++){
          pivot([6.74*s,0,15+6*i],-s*pi/2,()=>house(5.89,5,between(4.5,6.33),i%3===0))
        }
        box(c.paving,[0,.005,24*s],[8,.035,24])
        for(let j=0;j<8;j++)box(j%2?c.rail:c.wood,[s*3.45,.24+(j%2)*.34,-9.43+j*2.47],[.65,.5,.74],[0,between(-.3,.3),0])
      }
      return
    }
    if(place==='hospital'){
      box(c.wall,[0,2.23,9.14],[12,4.46,.31])
      box(c.water,[0,.61,8.94],[12,1.22,.12])
      box(c.wall,[0,4.62,0],[12,.21,18.2])
      for(const s of [-1,1]){
        for(let i=0;i<6;i++){
          const z=i*3-7.5
          box(c.wall,[s*5.88,2.44,z+1.45],[.21,4.05,1.12])
          box(c.wall,[s*5.88,4.1,z],[.23,.77,1.91])
          if(s===-1){
            box(c.rail,[-5.72,2.51,z],[.032,2.65,1.99])
            for(let j=0;j<3;j++)for(let k=0;k<4;k++)
              box(0x9cabb1,[-5.69,1.58+j*.89,z+(k-1.5)*.48],[.03,.83,.434])
            box(c.wall,[-5.87,.67,z],[.18,1.3,2.14])
          }
        }
      }
      for(const z of [-7,-3,1,5,8])box(c.wood,[0,4.38,z],[11.8,.22,.16])
      box(c.paper,[0,3.82,-8.61],[1.41,.98,.04])
      for(const s of [-1,1])box(0x973f36,[0,3.82,-8.56],[s>0?.74:.23,s>0?.23:.74,.043])
      return
    }
    if(place==='home'){
      box(c.wall,[0,1.69,5.98],[12.66,3.38,.2])
      for(let j=-5;j<6;j+=2)box(c.rail,[j,1.55,5.76],[.125,3.1,.16])
      for(let i=0;i<2;i++){
        ball(c.soot,[.35+i*.31,.255,2.57+i*.16],[.072,.058,.13])
        box(c.wood,[-2.51+.05*i,.22,2.81+i*.23],[.19,.067,.084],[.04,i*.48,.07])
      }
      for(const x of [-6,0,6])pivot([x,0,-12.4],0,()=>house(5.9,4,5.1))
      return
    }
    if(place!=='college')for(let i=0;i<38;i++){
      const a=i*.85,rad=between(16,30)
      tree(Math.sin(a)*rad,Math.cos(a)*rad,between(5,11))
    }
    if(place==='college'){
      for(let i=0;i<16;i++)tree(between(-28,28),between(-50,-42),between(6,12))
      for(let j=0;j<8;j++){
        const x=-6.8+j*1.52
        box(j%2?c.bag:c.pine,[x,.034,-2.31],[1.26,.063,2.18])
        ball(c.linen,[x,.17,-3.09],[.39,.123,.22])
      }
    }
    if(place==='burial'){
      box(c.wood,[4.55,.846,4.28],[1.69,.08,1.11])
      for(const s of [-1,1])for(const d of [-1,1])box(c.rail,[4.55+s*.7,.42,4.28+d*.42],[.08,.84,.08])
      box(c.paper,[4.52,.92,4.13],[.73,.066,.55])
      for(let i=0;i<14;i++)beam(c.pine,[4.23+i*.045,.956,3.89],[4.23+i*.045,.956,4.36],.004)
      for(let i=0;i<5;i++)beam(c.rail,[4.19,.955,3.91+i*.1],[4.85,.955,3.91+i*.1],.004)
      for(let i=0;i<4;i++)box(c.linen,[5.24,.95+i*.08,4.16],[.28,.067,.46])
    }
  })
  if(!interior)scene.fog=new T.FogExp2(0x9fa6a8,place==='college'?.015:place==='market'?.026:.034)
}
export function courtyard(scene){
  const hinges=[-1,1].map(s=>{
    const door=part(scene,'院门',({box,add})=>{
      box(c.wood,[-s*.48,1.24,0],[.969,2.5,.13])
      for(const y of [.29,1.72,2.27])box(c.rail,[-s*.48,y,.069],[.954,.093,.069])
      add('ring',c.iron,[-s*.78,1.21,.12],[.087,.087,.087])
    })
    door.position.set(-2.62+s*.975,0,-5.54)
    return door
  })
  return t=>hinges.forEach((hinge,i)=>hinge.rotation.y=(i?1:-1)*1.38*homeDoor(t))
}
export function wrapped(scene){
  const bier=part(scene,'收殓担架',({box,beam,ball})=>{
    for(const s of [-1,1])beam(c.wood,[-1.33,0,.314*s],[1.33,0,.314*s],.033)
    box(c.bag,[0,0,0],[2.11,.048,.597])
    ball(c.pine,[0,.164,0],[.984,.17,.256])
    for(let j=-16;j<=16;j++){
      const f=Math.sqrt(1-(j/17)**2)
      box(c.bag,[j*.058,.158,0],[.056,.327*f,.517*f])
    }
    for(const x of [-.66,.61])box(c.rail,[x,.176,0],[.045,.29,.454])
  })
  const soil=part(scene,'掩埋处',({stone,between})=>{
    for(let i=0;i<25;i++)stone(c.earth,[between(-1.15,1.15),.19,between(-.27,.27)],[.49,between(.25,.49),.343])
  })
  return t=>{
    const {x,y,z}=procession(t)
    bier.position.set(x,y,z)
    const cover=ramp(21.75,27.51,t)
    soil.position.set(x,-.73*(1-cover),z)
    bier.position.y-=cover*.49
  }
}
export function ward(scene){
  const board=part(scene,'送医门板',({box})=>{
    box(c.wood,[0,0,0],[.8,.063,2.16])
    for(const s of [-1,1])box(c.rail,[s*.384,.046,0],[.04,.075,2.22])
    for(const d of [-1,1])box(c.rail,[0,-.045,d*.686],[.794,.036,.096])
  })
  const update=patients(scene,board)
  const stand=part(scene,'临时床架',({box})=>{
    for(const s of [-1,1])for(const d of [-1,1])box(c.iron,[s*.314,.337,.78*d],[.043,.65,.043])
    box(c.iron,[0,.644,0],[.711,.059,1.77])
  })
  stand.position.z=transfer(Infinity).z
  return t=>{const {y,z}=transfer(t);board.position.set(0,y,z);update(t)}
}

function smoke(scene,site){
  const rng=randomSeries()
  const kitchen=site==='college'
  const locations=kitchen?[[4.5,1.27,1.26],[4.5,1.27,4.69]]:[[-4.35,.36,-3],[4.25,.25,3],[-4.33,.45,-9],[4.36,.38,-8.6]]
  const puffs=[]
  const map=document.createElement('canvas')
  map.height=map.width=96
  const ctx=map.getContext('2d')
  const g=ctx.createRadialGradient(48,48,0,48,48,48)
  g.addColorStop(0,'white');g.addColorStop(.48,'#ffffffa8');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
  const texture=new T.CanvasTexture(map)
  const lights=[]
  for(const [x,y,z] of locations){
    if(!kitchen){
      const glow=new T.PointLight(0xff792b,1,7.78,1.55)
      glow.position.set(x*.79,1.63,z)
      lights.push(glow);scene.add(glow)
    }
    for(let i=0;i<(kitchen?12:45);i++){
      const flame=!kitchen&&i%3!==0
      const material=new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false,
        color:kitchen?0xfff8eb:flame?(i%2?0xf57723:0xf6b044):0x302f30,
        blending:flame?T.AdditiveBlending:T.NormalBlending})
      const p=new T.Sprite(material)
      const a=rng(),b=rng(),c=rng()
      scene.add(p)
      puffs.push((t,intensity)=>{
        const k=(a+t*(flame?.72+.55*b:kitchen?.53:.137))%1
        const r=kitchen?.12+k*.35:flame?.78*(1-k*.62):1.49+k*3.7
        p.scale.set(r,flame?r*2.35:r,1)
        p.position.set(x+(kitchen?.12:.71)*(c-.5)+k*Math.cos(t+b*27)*.22,
          y+k*(kitchen?.81:flame?1.21+1.55*c:8.28),z+(kitchen?.2:2.58)*(b-.5))
        material.opacity=Math.sin(pi*k)*(kitchen?.195:flame?.54:.68)*(kitchen?1:intensity)
      })
    }
  }
  return (t,clock)=>{
    const intensity=.36+.64*ramp(5,12,t)
    lights.forEach((l,i)=>l.intensity=intensity*(14+2*Math.sin(clock*12+i)))
    puffs.forEach(update=>update(clock,intensity))
  }
}
export function locationSet(site,moment,options){
  const scene=new T.Scene()
  const {place}=moment
  const {model}=makeModel(site,true)
  const air=atmosphere(scene)
  scene.add(model)
  decoration(scene,place)
  const light=new T.DirectionalLight(0xffddb4,place==='hospital'?1.13:2.35)
  light.position.set(-8,14,8.6)
  const edge=place==='market'?17:15
  Object.assign(light.shadow.camera,{left:-edge,right:edge,top:edge,bottom:-edge,near:.6,far:58})
  light.shadow.mapSize.setScalar(options.shadow)
  light.shadow.normalBias=.019
  light.shadow.bias=-.00025
  light.castShadow=true
  const sky=new T.HemisphereLight(0xdce6ed,0xb09a84,place==='hospital'?1.86:1.27)
  const fill=new T.DirectionalLight(0xdae4f0,.64)
  fill.position.set(2,4,-5)
  scene.add(sky,light,fill)
  const effects={market:()=>smoke(scene,place),college:()=>smoke(scene,place),home:()=>courtyard(scene),
    hospital:()=>ward(scene),burial:()=>wrapped(scene)}
  const effect=effects[place]()
  scene.traverse(m=>{if(m.isInstancedMesh&&!m.geometry.hasAttribute('expression'))weather(m.material)})
  return {scene,update(t,clock=t){air(t,clock);effect(t,clock)}}
}
