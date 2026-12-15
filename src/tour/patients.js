import * as T from 'three'
import {atelier,sphere,tailoring,mesh} from '../film/needle.js'
import {makeHead,skinMaterial} from '../film/portrait.js'
import {textile} from '../film/surface.js'
import {hand} from '../film/accessories.js'
import {ramp,tau} from '../film/score.js'
import {beds,layout,linen,pillow,quilt,fall} from '../bedding.js'

const palette={
  blankets:[0x83837a,0xb7aa93,0x929a94,0x859193,0xc6b79b,0x9d9487],
  shirts:[0xe4ddcc,0xddd6be,0xaea595,0xd3ccbf,0xaaa99e],
  binding:0x737770,seam:0xaaa394,skin:0xb88468
}
const portraits=['worker','woman','young','matron','worker','elder']
const cache=new Map()
const sides=[-1,1]
const vector=p=>new T.Vector3(...p)
const normal=new T.Vector3(0,1,0)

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

// A continuous sleeve follows the bent elbow down to its cuff.
function sleeve(k,path,tint,phase){
  const curve=new T.CatmullRomCurve3(path.map(vector))
  const steps=28,sides=20,frames=curve.computeFrenetFrames(steps,false)
  const points=[],idx=[]
  for(let i=0;i<=steps;i++){
    const t=i/steps,center=curve.getPointAt(t)
    const radius=(.067-.023*t)*(.986+.058*Math.sin(39*t+phase)+.031*Math.cos(61*t))
    for(let j=0;j<sides;j++){
      const angle=j*tau/sides
      const r=radius*(1+.039*Math.sin(6*angle+14*t))
      const p=center.clone().addScaledVector(frames.normals[i],r*Math.sin(angle))
        .addScaledVector(frames.binormals[i],r*Math.cos(angle))
      const a=points.length/3,b=i*sides+(j+1)%sides
      points.push(...p.toArray())
      if(i)idx.push(a-sides,a,b,b,b-sides,a-sides)
    }
  }
  k.add(mesh(points,idx),tint)
  const cap=curve.getPointAt(.95),end=curve.getPointAt(1)
  const rot=new T.Quaternion().setFromUnitVectors(normal,curve.getTangentAt(.95))
  k.add(new T.CylinderGeometry(.046,.052,.049,20).applyQuaternion(rot),0xe1dac6,cap.toArray())
  return end
}
function torso(id,spec){
  const k=atelier(),shirt=palette.shirts[id%palette.shirts.length]
  const {head}=spec
  const shift=head-linen.bed.head
  const profile=[[.024,.139,.08],[.169,.178,.098],[.234,.184,.109],[.327,.182,.115],
    [.434,.206,.115],[.492,.187,.098],[.536,.151,.086],[.565,.105,.072],[.577,.054,.048]]
  k.add(tailoring(profile,.014,40),shirt,[0,.108,shift],[1,1,1],[Math.PI/2,0,0])
  k.add(sphere,palette.skin,[0,.136,head-.163],[.066,.059,.116])
  for(const d of sides){
    const collar=[[.064*d,.119,head-.159],[.073*d,.169,head-.202],[.056*d,.201,head-.252],
      [.017*d,.222,head-.308],[d*.008,.219,head-.41]]
    k.ribbon(collar,.037,.008,0xe7dfcd,[1,0,0])
    k.line(collar,.0035,palette.binding)
  }
  for(const z of [.375,.339])k.add(sphere,palette.seam,[0,.224,z+shift],[.008,.005,.008])
  return k.close()
}

function arms(group,material,id,spec,phase){
  const shirt=palette.shirts[id%palette.shirts.length]
  const k=atelier()
  for(const d of sides){
    const high=(d>0)===(id%2===0)
    const along=!high&&id%3!==0&&spec===linen.bed
    const z=high?.147+.054*Math.sin(phase):-.032+.047*Math.cos(id)
    const y=fall(spec,.112*d,z,phase)+.059
    const upper=[[d*.133,.122,spec.head-.308],[d*.195,.108,spec.head-.368]]
    const path=along?[...upper,[d*.284,.113,.209],[d*.348,.108,.113],[d*.355,.107,-.113]]:
      [...upper,[d*.226,.11,.224],[d*.214,y*.83,.18+(high?.039:-.073)],
        [d*.161,y-.006,z+.014],[d*.114,y+.012,z]]
    const wrist=sleeve(k,path,shirt,phase+d)
    const palm=attach(group,hand(d,false),material)
    palm.position.copy(wrist)
    palm.position.y+=.005
    const forward=vector(along?[.13*d,-.108,-1]:[-d,-.108,high?-.33:.25]).normalize()
    const x=normal.clone().multiplyScalar(d)
    const axis=forward.clone().negate()
    const thumb=x.clone().cross(axis).normalize()
    x.copy(axis).cross(thumb)
    palm.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,axis,thumb))
    if(high&&id%3===0){
      for(let j=0;j<4;j++){
        const tube=new T.CylinderGeometry(.045,.046,.015,20)
        tube.applyQuaternion(new T.Quaternion().setFromUnitVectors(normal,forward))
        k.add(tube,j%2?0xc6c1b5:0xe2dfd6,wrist.clone().addScaledVector(forward,.011*j).toArray())
      }
    }
  }
  attach(group,k.close(),material)
}

function face(group,style,material,head,id){
  if(!cache.has(style))cache.set(style,makeHead(style))
  const src=cache.get(style),g=new T.BufferGeometry()
  g.setIndex(src.index)
  for(const [key,attr] of Object.entries(src.attributes))g.setAttribute(key,attr)
  const mood=new T.InstancedBufferAttribute(new Float32Array([1,0,-.67,Math.sin(id)]),4)
  g.setAttribute('expression',mood)
  g.setAttribute('glance',new T.InstancedBufferAttribute(new Float32Array([0]),1))
  const portrait=new T.InstancedMesh(g,material,1)
  portrait.name='卧床患者 · 头部'
  portrait.castShadow=portrait.receiveShadow=true
  portrait.position.set(0,.197,head)
  portrait.scale.set(1.135,1.085,1.113)
  group.add(portrait)
  return (t,breath)=>{
    const turn=(id%2?1:-1)*(.283+.249*Math.cos(id)+.018*breath)
    portrait.rotation.set(-Math.PI/2+.142,Math.PI+.044*Math.sin(id),turn,'ZYX')
    portrait.position.y=.197+.0011*breath
    const rest=id%3!==1||id===beds.length
    mood.setX(0,rest?1:.48+.52*ramp(.94,1,Math.cos(t*1.24+id)))
    mood.needsUpdate=true
  }
}

export function patients(scene,board){
  const cloth=fabric(),skin=skinMaterial()
  const ticks=[]
  function patient(parent,spec,id,style){
    const phase=id*2.63
    const cover=quilt(spec,phase)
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
    arms(chest,cloth,id,spec,phase)
    const tick=face(parent,style,skin,spec.head,id)
    ticks.push(t=>{
      const breath=.5+.5*Math.sin((1.54+.14*Math.sin(id))*t+phase)
      blanket.morphTargetInfluences[0]=breath
      chest.position.y=.0065*breath
      tick(t,breath)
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
