import * as T from 'three'
import {linen} from '../bedding.js'
import {ramp,mix} from '../film/score.js'

// Bed-local joint centres, measured from the pillow centre or mattress.
// Hands use a common support plane with the pressed-down folds underneath.
export const fit={
  shoulder:[.165,.118,.311],elbow:[.301,.118,.58],wristHeight:.035,
  across:{elbowOffset:.019,spread:.124,reach:.148,drift:.013,slope:.205,level:.245},
  lower:{elbowOffset:-.021,spread:.145,reach:.015,drift:.016,slope:.64,level:.258},
  beside:{elbowOffset:-.016,spread:.343,reach:-.111,drift:.011,slope:Math.PI/2,level:.058},
  chest:{height:.218,shift:.356},
  elbowRadius:.089,breath:.0065,phaseStep:2.63,
  head:{height:.18,shift:.05,scale:[1.062,1.035,1.066],incline:.223,roll:.175,drift:.128,lift:.0013},
  hand:{end:.174,span:.078,blend:.048,shadow:.26,compression:.001}
}

export const patientName=id=>`卧床患者 · 头部 ${id+1}`
export const gownName=id=>`卧床患者 · 病衣 ${id+1}`
export const patientPhase=id=>id*fit.phaseStep
const up=new T.Vector3(0,1,0)
export function restingArms(spec,id,phase){
  const shift=spec.head-linen.bed.head
  return [-1,1].map(side=>{
    const high=side===(id%2?-1:1)
    const along=!high&&spec===linen.bed&&id%3!==0
    const pose=high?fit.across:along?fit.beside:fit.lower
    const [sx,sy,sz]=fit.shoulder,[ex,ey,ez]=fit.elbow
    const shoulder=new T.Vector3(side*sx,sy,spec.head-sz)
    const elbow=new T.Vector3(side*ex,ey,spec.head-ez+pose.elbowOffset)
    const level=pose.level
    const wrist=new T.Vector3(side*pose.spread,level+fit.wristHeight,shift+pose.reach+pose.drift*Math.cos(phase))
    const forward=new T.Vector3(-side*Math.cos(pose.slope),0,-Math.sin(pose.slope))
    const across=up.clone().cross(forward).multiplyScalar(side)
    const at=(s,w=0,h=0)=>wrist.clone().addScaledVector(forward,s).addScaledVector(across,w)
      .addScaledVector(up,h-fit.wristHeight)
    const incoming=elbow.clone().sub(shoulder).normalize()
    const outgoing=wrist.clone().sub(elbow).normalize()
    const c1=elbow.clone().addScaledVector(incoming,-fit.elbowRadius)
    const c2=elbow.clone().addScaledVector(outgoing,fit.elbowRadius)
    const path=new T.CurvePath()
    path.add(new T.LineCurve3(shoulder,c1))
    path.add(new T.QuadraticBezierCurve3(c1,elbow,c2))
    const control=elbow.clone().lerp(wrist,.73)
    const heel=wrist.clone().addScaledVector(forward,-.034)
    path.add(new T.CubicBezierCurve3(c2,control,heel,wrist))
    return {side,high,along,shoulder,elbow,wrist,path,forward,across,at,level}
  })
}

// Only displace the cloth near the wrists, not the rest of the quilt.
// The same breathing weight on both surfaces prevents sliding at contact.
export function settleQuilt(cover,arms){
  const {position:p,color:c}=cover.attributes
  const {hand}=fit
  for(let i=0;i<p.count;i++){
    let nearest=Infinity,target=0,blend=0,shade=1
    for(const {wrist,forward,across,level} of arms){
      const dx=p.getX(i)-wrist.x,dz=p.getZ(i)-wrist.z
      const s=dx*forward.x+dz*forward.z,w=dx*across.x+dz*across.z
      const dist=Math.hypot(Math.max(-s,0,s-hand.end),w)
      const span=hand.span*mix(.45,1,ramp(-.03,.072,s))
      const weight=ramp(span+hand.blend,span,dist)
      if(!weight||dist>=nearest)continue
      nearest=dist
      const pressure=ramp(hand.span,0,dist)
      target=level+hand.compression*(1-pressure)
      blend=weight
      shade=1-hand.shadow*pressure
    }
    if(!blend)continue
    p.setY(i,mix(p.getY(i),target,blend))
    cover.morphLift[i*3+1]=mix(cover.morphLift[i*3+1],fit.breath,blend)
    c.setXYZ(i,c.getX(i)*shade,c.getY(i)*shade,c.getZ(i)*shade)
  }
  cover.computeVertexNormals()
}
