import * as T from 'three'
import {woven} from '../film/weave.js'
import {gown} from './gown.js'
import {patientHead} from '../film/restFace.js'
import {patientSkin} from '../film/restSkin.js'
import visibility from '../film/ward-occlusion.json' with {type:'json'}
import {textile} from '../film/surface.js'
import {bedArms} from './bedArms.js'
import {fit,gownName,patientName,patientPhase,restingArms,settleQuilt} from './bedPose.js'
import {beds,layout,linen,pillow,quilt} from '../bedding.js'

const palette={
  blankets:[0x83837a,0xb7aa93,0x929a94,0x859193,0xc6b79b,0x9d9487],
  shirts:[0xe4ddcc,0xddd6be,0xaea595,0xd3ccbf,0xaaa99e]
}
const portraits=['worker','woman','young','matron','worker','elder']
const cache=new Map()
const closeRange=4.8
const support=fit.head

function attach(parent,geometry,material){
  const obj=new T.Mesh(geometry,material)
  obj.castShadow=obj.receiveShadow=true
  parent.add(obj)
  return obj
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
  const cloth=woven('cotton'),skin=patientSkin()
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
    const dye=woven('linen',palette.blankets[id%palette.blankets.length])
    const blanket=attach(parent,cover,dye)
    blanket.name='有包边的棉被'
    const cotton=woven('cotton',0xded4c3)
    const cushion=attach(parent,pillow(spec),cotton)
    cushion.rotation.y=.07*Math.sin(id)
    cushion.name='枕头'
    const chest=new T.Group()
    chest.name='病衣与双臂'
    parent.add(chest)
    const pivot=new T.Object3D()
    pivot.name=gownName(id)
    pivot.position.set(0,fit.chest.height,spec.head-fit.chest.shift)
    chest.add(pivot)
    const shirt=palette.shirts[id%palette.shirts.length]
    attach(chest,gown(spec,shirt,phase),cloth).name='病衣与翻领'
    const {sleeves,hands}=bedArms(poses,shirt,phase,id)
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
