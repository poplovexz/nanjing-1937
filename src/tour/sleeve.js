import * as T from 'three'
import {mix,ramp,tau} from '../film/score.js'
import {bell,pattern,pleat,sample,shade,topstitch} from '../film/sewing.js'

const sleeve={
  rows:92,sides:44,cuff:.054,transition:.018,cap:.066,
  limit:.8,smoothing:4,armhole:.055,
  radius:[[0,.075],[.13,.079],[.32,.069],[.5,.06],[.62,.063],[.83,.056],[1,.043]],
  folds:[[.215,.038,.016,.003],[.352,-.029,.012,.005],[.448,.018,.009,-.005],
    [.541,-.029,.008,.0058],[.612,.031,.011,.006],[.741,-.036,.017,-.004],[.82,.013,.01,.004]],
  thread:0xe2dccf,binding:0xbab3a3
}
const radius=pattern(sleeve.radius)
export function sleeveRadius(t,length){
  return mix(radius(t)[0],.044,ramp(length-sleeve.cuff-sleeve.transition,length-sleeve.cuff,t*length))
}

// Project dT/ds onto the transported ring. Positive strain is the shorter
// path on the inside of a bend. Filter in arc length, not in polar angle.
export function bending(frames,length){
  const {tangents,normals,binormals}=frames
  const steps=tangents.length-1,interval=length/steps
  let projected=tangents.map((_,i)=>{
    const a=Math.max(0,i-1),b=Math.min(steps,i+1)
    const d=tangents[b].clone().sub(tangents[a]).divideScalar((b-a)*interval)
    return new T.Vector2(d.dot(normals[i]),d.dot(binormals[i]))
  })
  for(let n=0;n<sleeve.smoothing;n++){
    const prev=projected
    projected=prev.map((v,i)=>i===0||i===steps?v:
      v.clone().multiplyScalar(.5).addScaledVector(prev[i-1],.25).addScaledVector(prev[i+1],.25))
  }
  return (i,a,r)=>{
    const {x,y}=projected[i],strain=r*(x*Math.cos(a)+y*Math.sin(a))
    return sleeve.limit*Math.tanh(strain/sleeve.limit)
  }
}
export function sewSleeve(k,pose,shirt,phase,loft){
  const {rows:steps,sides,cap,armhole}=sleeve
  const {path}=pose,length=path.getLength(),edge=length-sleeve.cuff
  const frames=path.computeFrenetFrames(steps,false)
  const centres=sample(steps,t=>{
    const shoulder=ramp(.215,0,t)
    const p=path.getPointAt(t)
    p.x-=.023*pose.side*shoulder
    p.z+=.021*shoulder
    p.y+=.005*shoulder
    return p
  })
  const curve=bending(frames,length)
  const seam=frames.normals[0],cross=frames.binormals[0]
  const outer=Math.atan2(cross.x*pose.side+cross.y,seam.x*pose.side+seam.y)
  const station=(i,a)=>{
    const t=i/steps,s=length*t,[r]=radius(t)
    const strain=curve(i,a,r),inner=Math.max(0,strain),outer=Math.max(0,-strain)
    const turn=a+phase*.63
    const weight=ramp(.01,.072,s)*ramp(edge,edge-.036,s)
    let crease=0
    for(const [center,skew,span,depth] of sleeve.folds){
      const bias=skew*Math.sin(turn+center*8)+.008*Math.sin(2*a+center*12)
      const fan=.62+.38*Math.sin(turn+center*14)
      crease+=pleat(s-length*center+bias,span)*depth*fan
    }
    const ridge=Math.tanh(1.8*Math.sin(4*a+108*s+1.4*Math.sin(41*s+2*a)))
    const gather=.0035*Math.sin(8*a+s*19)*ramp(edge-.11,edge-.024,s)
    const fall=.0025*Math.sin(5*a+t*6+phase)+.0016*Math.sin(7*a-t*4)
    const pressure=r*(.116*inner*ridge-.095*outer-.082*inner)
    const roll=-.0033*bell((s-armhole)/.0048)
    const shift=weight*(crease+pressure+gather+fall)+roll
    const dome=Math.sqrt(1-(1-Math.min(1,(s+.011)/cap))**2)
    const size=mix((r+shift)*dome,.039,ramp(edge-sleeve.transition,edge,s))
    return {size,shade:.98+shift*16-.13*inner-.12*bell((s-armhole)/.005)}
  }
  const point=(i,a,lift=0)=>{
    const r=station(i,a).size+lift
    return centres[i].clone().addScaledVector(frames.normals[i],r*Math.cos(a))
      .addScaledVector(frames.binormals[i],r*.97*Math.sin(a))
  }
  loft(k,steps+1,sides,(i,a)=>point(i,a),(i,a)=>shade(shirt,station(i,a).shade))
  const last=Math.floor((edge-.003)*steps/length)
  const start=Math.round(armhole/length*steps)
  const seamPath=(i,offset)=>point(i,outer+offset+.21*Math.sin(i/steps*Math.PI),.0005).toArray()
  k.line(Array.from({length:last-start+1},(_,i)=>seamPath(i+start,0)),.0013,shade(shirt,.73))
  const line=new T.CatmullRomCurve3(Array.from({length:last-start+1},(_,i)=>new T.Vector3(...seamPath(i+start,.06))))
  topstitch(k,t=>line.getPoint(t).toArray(),sleeve.thread,.0048,.00066)
  k.line(sample(sides,t=>point(start,t*tau,.00055).toArray()),.0015,shade(shirt,.67))
  topstitch(k,t=>point(start+1,t*tau,.00065).toArray(),sleeve.thread)
  return {frames,steps,length,columns:sides}
}
export function hemStitches(k,cuff,band){
  for(const i of [4,6]){
    const {centre,normal,binormal}=cuff[i],r=band[i][1]+.00047
    const track=t=>centre.clone().addScaledVector(normal,r*Math.cos(t*tau))
      .addScaledVector(binormal,.93*r*Math.sin(t*tau)).toArray()
    topstitch(k,track,sleeve.binding,.0042,.00066)
  }
}
