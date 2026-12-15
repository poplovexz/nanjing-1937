import * as T from 'three'
import {atelier,p} from './needle.js'
import {mix,ramp,tau} from './score.js'
import {bell,pattern,piece,pleat,shade} from './sewing.js'

// Shoulder, elbow and cuff share a continuous set of rings. Each bend
// shape is cut once. Instances blend neighbours using the live joint angle.
export const armLength={upper:.299,lower:.283}
const cut={
  elbow:.109,rows:58,columns:28,poses:6,maxBend:2.91,
  width:[[-.283,.049],[-.25,.052],[-.234,.055],[-.174,.062],[-.114,.067],
    [-.041,.067],[.029,.068],[.117,.072],[.249,.079],[.296,.076],[.326,.064],
    [.349,.041],[.36,.019],[.363,.001]],
  pleats:[[-.212,.016,.011,.005],[-.171,-.017,.014,.0034],[-.094,.022,.012,-.0055],
    [-.047,-.015,.01,.0064],[.019,.019,.011,.0054],[.069,-.023,.012,.0058],
    [.129,.021,.017,-.0041],[.211,-.031,.014,.0029]],
  cuff:[[-.28,.032],[-.284,.044],[-.282,.051],[-.279,.052],[-.275,.053],
    [-.244,.056],[-.242,.057],[-.239,.057],[-.237,.053],[-.233,.052]]
}
const width=pattern(cut.width)
const step=cut.maxBend/cut.poses
const level=t=>mix(cut.width[0][0],cut.width.at(-1)[0],t)
function wrinkles(y,a,bend){
  const active=bell(y/.11),inside=Math.cos(a)
  const stress=inside*active*Math.sin(bend*.5)
  let ridge=0
  for(const [centre,skew,span,depth] of cut.pleats){
    const skewed=y-centre+skew*Math.sin(a+centre*27)+.006*Math.cos(2*a-centre*16)
    ridge+=pleat(skewed,span)*depth*(.64+.36*Math.sin(2*a+19*centre))
  }
  const side=.0017*Math.sin(5*a+y*9)+.0012*Math.sin(8*a-y*5)
  const gathers=.0037*bell((y+.209)/.023)*Math.cos(8*a+y*27)
  return (ridge*(1.08+stress)+side+gathers)*ramp(-.242,-.21,y)*ramp(.333,.247,y)
}
function section(y,a,bend,radius){
  const cos=Math.cos(bend),sin=Math.sin(bend)
  const zone=cut.elbow,t=T.MathUtils.clamp((zone-y)/(2*zone),0,1)
  const upper=Math.max(0,y-zone)+zone*(1-t)**2
  const lower=Math.max(0,-y-zone)+zone*t*t
  const turn=Math.atan2(t*sin,1-t+t*cos)
  // The outer elbow stretches over the joint while the concave side
  // gathers. Limit the inner radius to reduce pinching in tight bends.
  const inside=Math.max(0,Math.cos(a))
  const tight=bell(y/.074)*ramp(.67,2.71,bend)
  const radiusZ=radius*(1-.49*tight*inside)
  const z=radiusZ*Math.cos(a)
  return [radius*Math.sin(a),upper-lower*cos+z*Math.sin(turn),lower*sin+z*Math.cos(turn)]
}
function pose(bend){
  const k=atelier(),{columns,cuff}=cut
  const at=(y,a,h=0)=>section(y,a,bend,width(y)[0]+wrinkles(y,a,bend)+h)
  piece(k,cut.rows,columns,(t,v)=>at(level(t),tau*v),(t,v)=>{
    const y=level(t),a=tau*v
    const shadeAtElbow=bell(y/.087)*Math.max(0,Math.cos(a))*.16
    const hem=.2*bell((y+.237)/.009)+.1*bell((y-.242)/.008)
    return shade(p.coat,.958+wrinkles(y,a,1)*20-shadeAtElbow-hem)
  },true)
  for(const sign of [-1,1]){
    piece(k,44,3,(u,v)=>{
      const y=mix(-.239,.246,u)
      const angle=sign*(1.86+.22*Math.sin(9*y))+(v-.5)*.059
      return at(y,angle,.0008+.0015*Math.sin(v*Math.PI))
    },(u,v)=>shade(p.coat,v<.5?.65:.87))
  }
  piece(k,cuff.length-1,columns,(t,v)=>{
    const [y,r]=cuff[Math.round(t*(cuff.length-1))],a=tau*v
    return section(y+.0013*Math.cos(a*2),a,bend,r+.0009*Math.sin(a*3))
  },(t,v)=>shade(p.coat,t<.18?.46:t>.84?.72:.948+.042*Math.sin(tau*v*3)),true)
  for(const [y,r] of [cuff[4],cuff[5]]){
    piece(k,2,columns,(t,v)=>{
      const a=tau*v
      return section(y+.0013*Math.cos(2*a)+.002*(t-.5),a,bend,r+.0009*Math.sin(3*a)+.0013*Math.sin(t*Math.PI))
    },0xd5ccbe,true)
  }
  return k.close()
}
export function sleeves(){
  const g=pose(0)
  const base=g.attributes.position
  const offsets=[new Float32Array(base.count*3),new Float32Array(base.count*3)]
  for(let i=0;i<base.count;i++){
    const weight=ramp(-cut.elbow,-armLength.lower,base.getY(i))
    offsets[0][i*3+1]=weight
    offsets[1][i*3+2]=weight
  }
  const states=Array.from({length:cut.poses},(_,i)=>pose(step*(i+1)))
  g.morphTargetsRelative=true
  for(const key of ['position','normal']){
    const original=g.attributes[key].array
    const deltas=states.map(state=>state.attributes[key].array.map((x,i)=>x-original[i]))
    deltas.push(...(key==='position'?offsets:offsets.map(a=>new Float32Array(a.length))))
    g.morphAttributes[key]=deltas.map(a=>new T.BufferAttribute(a,3))
  }
  return g
}
export function fitSleeve(shoulder,elbow,wrist){
  const y=shoulder.clone().sub(elbow).normalize()
  const reach=wrist.clone().sub(elbow)
  const x=y.clone().cross(reach)
  if(x.lengthSq()<1e-10)x.crossVectors(y,Math.abs(y.z)<.9?new T.Vector3(0,0,1):new T.Vector3(1,0,0))
  x.normalize()
  const z=x.clone().cross(y)
  const rotation=new T.Matrix4().makeBasis(x,y,z).setPosition(elbow)
  const along=reach.dot(y),across=reach.dot(z)
  const phase=Math.min(cut.poses,Math.atan2(across,-along)/step)
  const i=Math.min(cut.poses-1,Math.floor(phase)),f=phase-i
  const weights=new Array(cut.poses+2).fill(0)
  if(i)weights[i-1]=1-f
  weights[i]=f
  const interpolate=fn=>mix(fn(i*step),fn((i+1)*step),f)
  weights[cut.poses]=along+armLength.lower*interpolate(Math.cos)
  weights[cut.poses+1]=across-armLength.lower*interpolate(Math.sin)
  return {rotation,morphTargetInfluences:weights}
}
