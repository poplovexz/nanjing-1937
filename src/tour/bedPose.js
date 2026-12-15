import * as T from 'three'
import {sleeveRadius} from './sleeve.js'
import {linen} from '../bedding.js'
import {ramp,mix} from '../film/score.js'

// Bed-local joint centres, measured from the pillow centre or mattress.
// Palm and linen share one curved support, including the slope at the wrist.
export const fit={
  shoulder:[.165,.118,.311],elbow:[.298,.123,.581],wristHeight:.03,
  across:{elbowOffset:.034,spread:.091,reach:.164,drift:.006,yaw:.26},
  lower:{elbowOffset:-.038,spread:.09,reach:.05,drift:.005,yaw:.285},
  beside:{elbowOffset:-.016,spread:.332,reach:-.104,drift:.011,yaw:1.46,level:.058},
  abdomen:{summit:.245,along:.154,crossCurve:2.12,fall:.137},
  wrist:{ease:.064,blend:.045,turn:.036,bias:.055},
  chest:{height:.218,shift:.356},
  elbowRadius:.089,breath:.0065,phaseStep:2.63,
  head:{height:.18,shift:.05,scale:[1.062,1.035,1.066],incline:.223,roll:.175,drift:.128,lift:.0013},
  armrest:{samples:48,start:.2,clearance:.004,blend:.045,lift:.027,shadow:.26},
  hand:{end:.172,span:.071,blend:.058,shadow:.31,compression:.00036}
}

export const patientName=id=>`卧床患者 · 头部 ${id+1}`
export const gownName=id=>`卧床患者 · 病衣 ${id+1}`
export const patientPhase=id=>id*fit.phaseStep
const up=new T.Vector3(0,1,0)
// A support at the bedside stays low, while the abdominal one rises at
// the wrist, peaks under the palm and falls away under the fingertips.
function support(spec,pose){
  if(pose.level!==undefined)return ()=>pose.level
  const {summit,along,crossCurve,fall}=fit.abdomen
  const centre=spec.head-linen.bed.head+along
  return (x,z)=>summit-crossCurve*x*x+fall*(z-centre)
}

function handFrame(wrist,side,plane,surface){
  const across=up.clone().cross(plane).multiplyScalar(side)
  const {blend,bias}=fit.wrist
  const midpoint=wrist.y-fit.wristHeight
  const slope=axis=>{
    const dz=surface(wrist.x+axis.x*bias,wrist.z+axis.z*bias)
      -surface(wrist.x-axis.x*bias,wrist.z-axis.z*bias)
    return dz/(2*bias)
  }
  const forward=plane.clone().addScaledVector(up,slope(plane)).normalize()
  const lateral=across.clone().addScaledVector(up,slope(across)).projectOnPlane(forward).normalize()
  const dorsal=forward.clone().cross(lateral).multiplyScalar(side)
  function at(s,w=0,h=0){
    // Section at the cuff is perpendicular to the forearm. Blend into
    // the support coordinates through the heel of the palm.
    const flat=wrist.clone().addScaledVector(plane,s).addScaledVector(across,w)
    flat.y+=surface(flat.x,flat.z)-midpoint+h-fit.wristHeight
    if(s>=blend)return flat
    return wrist.clone().addScaledVector(forward,s).addScaledVector(lateral,w)
      .addScaledVector(dorsal,h-fit.wristHeight).lerp(flat,ramp(0,blend,s))
  }
  return {plane,forward,across,at,surface}
}

export function restingArms(spec,id,phase){
  const shift=spec.head-linen.bed.head
  return [-1,1].map(side=>{
    const high=side===(id%2?-1:1)
    const along=!high&&spec===linen.bed&&id%3!==0
    const pose=high?fit.across:along?fit.beside:fit.lower
    const [sx,sy,sz]=fit.shoulder,[ex,ey,ez]=fit.elbow
    const shoulder=new T.Vector3(side*sx,sy,spec.head-sz)
    const elbow=new T.Vector3(side*ex,ey,spec.head-ez+pose.elbowOffset)
    const surface=support(spec,pose)
    const x=side*pose.spread,z=shift+pose.reach+pose.drift*Math.cos(phase)
    const wrist=new T.Vector3(x,surface(x,z)+fit.wristHeight,z)
    const outgoing=wrist.clone().sub(elbow).normalize()
    const yaw=mix(Math.atan2(-outgoing.z,-side*outgoing.x),pose.yaw,along?.6:.74)
    const plane=new T.Vector3(-side*Math.cos(yaw),0,-Math.sin(yaw))
    const frame=handFrame(wrist,side,plane,surface)
    const incoming=elbow.clone().sub(shoulder).normalize()
    const c1=elbow.clone().addScaledVector(incoming,-fit.elbowRadius)
    const c2=elbow.clone().addScaledVector(outgoing,fit.elbowRadius)
    const path=new T.CurvePath()
    path.add(new T.LineCurve3(shoulder,c1))
    path.add(new T.QuadraticBezierCurve3(c1,elbow,c2))
    const control=c2.clone().addScaledVector(outgoing,fit.wrist.turn)
    const heel=wrist.clone().addScaledVector(frame.forward,-fit.wrist.ease)
    path.add(new T.CubicBezierCurve3(c2,control,heel,wrist))
    return {side,high,along,shoulder,elbow,wrist,path,...frame}
  })
}

// Model the arm from the upper sleeve to the cuff as overlapping sections.
// A softened contact patch depresses the quilt beneath each cuff and
// preserves the original folds on either side of the arm.
function armSupport({path}){
  const {samples,start,clearance}=fit.armrest
  const length=path.getLength()
  return Array.from({length:samples},(_,i)=>{
    const t=mix(start,1,i/(samples-1))
    return {centre:path.getPointAt(t),radius:sleeveRadius(t,length)+clearance}
  })
}
function cradle(x,z,base,sections){
  const {blend,lift,shadow}=fit.armrest
  let limit=Infinity,contact=0
  for(const {centre,radius:r} of sections){
    const dx=x-centre.x,dz=z-centre.z,q=dx*dx+dz*dz
    if(q>(r+blend)**2)continue
    const d=Math.sqrt(q)
    const bound=centre.y-r+q/(2*r)
    const weight=ramp(r+blend,r,d)
    limit=Math.min(limit,mix(base,Math.min(base+lift,bound),weight))
    contact=Math.max(contact,weight)
  }
  return {y:contact?limit:base,contact,dim:1-shadow*contact}
}

// The same breathing weight on both surfaces prevents sliding at contact.
export function settleQuilt(cover,arms){
  const {position:p,color:c}=cover.attributes
  const {hand}=fit
  const sections=arms.flatMap(armSupport)
  for(let i=0;i<p.count;i++){
    let nearest=Infinity,target=0,blend=0,shade=1
    for(const {wrist,plane,across,surface} of arms){
      const dx=p.getX(i)-wrist.x,dz=p.getZ(i)-wrist.z
      const s=dx*plane.x+dz*plane.z,w=dx*across.x+dz*across.z
      const dist=Math.hypot(Math.max(-s,0,s-hand.end),w)
      const span=hand.span*mix(.45,1,ramp(-.03,.072,s))
      const weight=ramp(span+hand.blend,span,dist)
      if(!weight||dist>=nearest)continue
      nearest=dist
      const pressure=ramp(hand.span,0,dist)
      target=surface(p.getX(i),p.getZ(i))+hand.compression*(1-pressure)
      blend=weight
      shade=1-hand.shadow*pressure
    }
    const base=mix(p.getY(i),target,blend)
    const {y,contact,dim}=cradle(p.getX(i),p.getZ(i),base,sections)
    const weight=Math.max(blend,contact)
    if(!weight)continue
    p.setY(i,y)
    cover.morphLift[i*3+1]=mix(cover.morphLift[i*3+1],fit.breath,weight)
    shade=Math.min(shade,dim)
    c.setXYZ(i,c.getX(i)*shade,c.getY(i)*shade,c.getZ(i)*shade)
  }
  cover.computeVertexNormals()
}
