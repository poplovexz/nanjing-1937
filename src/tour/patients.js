import * as T from 'three'
import {atelier,sphere,tailoring} from '../film/needle.js'
import {patientHead} from '../film/restFace.js'
import {patientSkin} from '../film/restSkin.js'
import visibility from '../film/ward-occlusion.json' with {type:'json'}
import {textile} from '../film/surface.js'
import {bedArms} from './bedArms.js'
import {fit,patientName,patientPhase,restingArms,settleQuilt} from './bedPose.js'
import {beds,layout,linen,pillow,quilt} from '../bedding.js'

const palette={
  blankets:[0x83837a,0xb7aa93,0x929a94,0x859193,0xc6b79b,0x9d9487],
  shirts:[0xe4ddcc,0xddd6be,0xaea595,0xd3ccbf,0xaaa99e],
  binding:0x737770,seam:0xaaa394
}
const portraits=['worker','woman','young','matron','worker','elder']
const cache=new Map()
const closeRange=4.8
const support=fit.head
const sides=[-1,1]

function fabric(){
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide})
  material.onBeforeCompile=p=>{
    p.uniforms.grain={value:textile()}
    p.vertexShader='varying vec3 textilePos;\n'+p.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ntextilePos=position;')
    p.fragmentShader='uniform sampler2D grain;varying vec3 textilePos;\n'+p.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 q=textilePos.xz+vec2(.34,.67)*textilePos.y;
      float d=texture2D(grain,q*1.4).r;
      float n=texture2D(grain,q*8.3).r;
      float thread=(sin(q.x*2200.+n*4.)+cos(q.y*1990.))*(1.-smoothstep(.001,.003,length(fwidth(q))));
      diffuseColor.rgb*=.99+.64*(d-.5)+.42*(n-.5)+.026*thread;
    `)
  }
  return material
}
function attach(parent,geometry,material){
  const obj=new T.Mesh(geometry,material)
  obj.castShadow=obj.receiveShadow=true
  parent.add(obj)
  return obj
}

function torso(id,spec){
  const k=atelier(),shirt=palette.shirts[id%palette.shirts.length]
  const {head}=spec
  const shift=head-linen.bed.head
  const profile=[[.024,.139,.08],[.169,.178,.098],[.234,.184,.109],[.327,.182,.115],
    [.434,.206,.115],[.492,.187,.098],[.536,.151,.086],[.565,.105,.072],[.577,.054,.048]]
  k.add(tailoring(profile,.014,40),shirt,[0,.108,shift],[1,1,1],[Math.PI/2,0,0])
  for(const d of sides){
    const collar=[[.054*d,.116,head-.195],[.074*d,.169,head-.206],[.056*d,.201,head-.252],
      [.017*d,.222,head-.308],[d*.008,.219,head-.41]]
    k.ribbon(collar,.037,.008,0xe7dfcd,[1,0,0])
    k.line(collar,.0035,palette.binding)
  }
  for(const z of [.375,.339])k.add(sphere,palette.seam,[0,.224,z+shift],[.008,.005,.008])
  return k.close()
}

function face(group,style,material,head,id){
  if(!cache.has(style)){
    const meshes=visibility[style].map((data,index)=>{
      const head=patientHead(style,index===0)
      const attr=head.attributes.portrait
      const ao=atob(data)
      for(let i=0;i<ao.length;i++)if(attr.getZ(i)>0)attr.setY(i,ao.charCodeAt(i)/255)
      return head
    })
    cache.set(style,meshes)
  }
  const portrait=new T.LOD()
  portrait.name=patientName(id)
  for(const [i,geometry] of cache.get(style).entries()){
    const level=new T.Mesh(geometry,material)
    level.castShadow=level.receiveShadow=true
    portrait.addLevel(level,i*closeRange,.09)
  }
  portrait.position.set(0,support.height,head-support.shift)
  portrait.scale.set(...support.scale)
  group.add(portrait)
  const roll=(id%2?1:-1)*(support.roll+support.drift*Math.cos(id))
  portrait.rotation.set(-Math.PI/2+support.incline,Math.PI,roll,'ZYX')
  return breath=>{
    portrait.position.y=support.height+support.lift*breath
    for(const child of portrait.children)child.morphTargetInfluences[0]=breath
  }
}

export function patients(scene,board){
  const cloth=fabric(),skin=patientSkin()
  const palms=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide})
  palms.customProgramCacheKey=()=> 'ward-skin'
  palms.onBeforeCompile=program=>{
    program.uniforms.grain={value:textile()}
    program.vertexShader='varying vec3 handPos;\n'+program.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nhandPos=position;')
    program.fragmentShader='uniform sampler2D grain;varying vec3 handPos;\n'+program.fragmentShader.replace(
      '#include <color_fragment>',`
        #include <color_fragment>
        vec2 p=handPos.xz+handPos.y*vec2(.41,.71);
        float tone=texture2D(grain,p*3.7).r-.5;
        float pore=texture2D(grain,p*16.3).r-.5;
        diffuseColor.rgb*=1.+vec3(.45,.58,.64)*tone+.25*pore;
      `)
  }
  const ticks=[]
  function patient(parent,spec,id,style){
    const phase=patientPhase(id)
    const cover=quilt(spec,phase)
    const poses=restingArms(spec,id,phase)
    settleQuilt(cover,poses)
    cover.morphTargetsRelative=true
    cover.morphAttributes.position=[new T.Float32BufferAttribute(cover.morphLift,3)]
    const dye=cloth.clone()
    dye.onBeforeCompile=cloth.onBeforeCompile
    dye.color.set(palette.blankets[id%palette.blankets.length])
    const blanket=attach(parent,cover,dye)
    blanket.name='有包边的棉被'
    const cotton=cloth.clone()
    cotton.onBeforeCompile=cloth.onBeforeCompile
    cotton.color.set(0xded4c3)
    const cushion=attach(parent,pillow(spec),cotton)
    cushion.rotation.y=.07*Math.sin(id)
    cushion.name='枕头'
    const chest=new T.Group()
    chest.name='病衣与双臂'
    parent.add(chest)
    attach(chest,torso(id,spec),cloth)
    const {sleeves,hands}=bedArms(poses,palette.shirts[id%palette.shirts.length],phase,id)
    attach(chest,sleeves,cloth).name='病衣袖口'
    attach(chest,hands,palms).name='患者双手'
    const tick=face(parent,style,skin,spec.head,id)
    ticks.push(t=>{
      const breath=.5+.5*Math.sin((1.54+.14*Math.sin(id))*t+phase)
      blanket.morphTargetInfluences[0]=breath
      chest.position.y=fit.breath*breath
      tick(breath)
    })
  }
  for(const {x,z,yaw,id} of beds){
    const bed=new T.Group()
    bed.position.set(x,layout.top,z)
    bed.rotation.y=yaw
    bed.name='病床 '+(id+1)
    scene.add(bed)
    patient(bed,linen.bed,id,portraits[(id+Math.floor(id/layout.rows)*3)%portraits.length])
  }
  const stretcher=new T.Group()
  stretcher.position.y=.036
  board.add(stretcher)
  patient(stretcher,linen.board,beds.length,'woman')
  return t=>ticks.forEach(fn=>fn(t))
}
