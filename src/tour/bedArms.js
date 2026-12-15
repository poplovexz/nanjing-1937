import * as T from 'three'
import {atelier,mesh} from '../film/needle.js'
import {tau,ramp,mix} from '../film/score.js'
import {pattern} from '../film/sewing.js'
import {fit} from './bedPose.js'
import {sewSleeve,hemStitches} from './sleeve.js'

// Longitudinal sections in hand space: length, offset toward thumb,
// height above linen, half-width and half-depth. Negative lengths sit
// under the sleeve, and the palm narrows gently toward the little finger.
const palm=[
  [-.038,0,fit.wristHeight,.028,.021],[-.008,0,fit.wristHeight,.031,.021],
  [.008,0,.029,.031,.0215],[.028,.001,.026,.035,.022],
  [.048,.001,.025,.039,.0225],[.064,0,.024,.041,.021],
  [.073,.001,.024,.04,.0175],[.081,.002,.023,.039,.014],
  [.088,.002,.022,.037,.011],[.092,.003,.021,.032,.009],[.095,.006,.021,.007,.003]
]
const thumb=[
  [.026,.014,.026,.011,.014],[.04,.024,.025,.016,.019],
  [.054,.033,.024,.016,.018],[.066,.043,.021,.014,.016],
  [.076,.052,.018,.013,.014],[.085,.058,.016,.0118,.012],
  [.094,.061,.0131,.011,.0115],[.103,.062,.0118,.0097,.0105],
  [.109,.062,.0114,.0075,.008],[.112,.062,.011,.0045,.005],[.114,.062,.011,.001,.001]
]
// The proximal joint lifts slightly. The two distal sections fold back
// towards the cloth, with greater flexion on the little-finger side.
const digits=[
  {start:.074,offset:-.028,length:.057,radius:.0085,splay:.002,curl:.0048,bow:-.002},
  {start:.079,offset:-.0095,length:.071,radius:.0095,splay:.0003,curl:.0039,bow:-.001},
  {start:.082,offset:.010,length:.077,radius:.0101,splay:-.001,curl:.0032,bow:.0003},
  {start:.079,offset:.029,length:.071,radius:.0097,splay:.0007,curl:.0025,bow:.0011}
]
const phalanges=[
  [-.14,.98],[0,1.09],[.12,1.025],[.22,.97],[.3,.94],[.38,.935],[.425,.98],[.45,.97],[.49,.95],
  [.56,.84],[.68,.79],[.72,.86],[.75,.86],[.78,.829],[.83,.832],[.88,.839],[.91,.813],[.947,.715],[.975,.56],[.993,.32],[1,.047]
]
const cloth={facing:0xe1dac8,hem:0xb7b1a2,gauze:0xe9e5d9,edge:0xd0cdc2}
const skin=[
  {base:0xb2846c,tip:0xb2846c,nail:0xc39986},
  {base:0xbd927a,tip:0xbd927a,nail:0xd0a696},
  {base:0xb68b76,tip:0xb68b76,nail:0xc79b86}
]
const dye=(hex,shade=1)=>new T.Color(hex).multiplyScalar(shade)

function loft(k,rings,columns,point,paint,reverse=false){
  const positions=[],indices=[],colours=[]
  for(let i=0;i<rings;i++){
    for(let j=0;j<columns;j++){
      const angle=tau*j/columns
      positions.push(...point(i,angle).toArray())
      colours.push(paint(i,angle))
      if(!i)continue
      const a=(i-1)*columns+j,b=(i-1)*columns+(j+1)%columns
      indices.push(a,b,a+columns,b,b+columns,a+columns)
    }
  }
  if(reverse)indices.reverse()
  let next=0
  k.add(mesh(positions,indices),()=>colours[next++])
}

function soften(rows){
  const sample=pattern(rows)
  return rows.flatMap(([s,...section],i)=>{
    if(!i)return [[s,...section]]
    const mid=mix(rows[i-1][0],s,.5)
    return [[mid,...sample(mid)],[s,...section]]
  })
}
const palmShape=soften(palm),thumbShape=soften(thumb)

function relaxedHand(k,pose,colour,startIndex){
  // Retain the exact contact vertices for measuring the pads on the
  // deformed quilt, regardless of hand rotation or finger spacing.
  let next=startIndex
  const pads=[]
  const {side,at,high,along}=pose
  const bell=x=>Math.exp(-x*x)
  function section(rows,tone,knuckles=false){
    const width=knuckles?44:18
    const start=next
    next+=rows.length*width
    const padAt=mix(rows[0][0],rows.at(-1)[0],.79)
    if(!knuckles)pads.push([start+width*rows.findIndex(([s])=>s>=padAt),next])
    loft(k,rows.length,width,(i,a)=>{
      const [s,w,h,rx,ry]=rows[i]
      const u=Math.cos(a),v=Math.sin(a)
      const breadth=knuckles?Math.sign(u)*Math.abs(u)**.78:u
      const pad=knuckles?Math.sign(v)*Math.abs(v)**.69:v
      const knuckle=knuckles?Math.cos(308*rx*breadth)*ramp(.003,.063,s):0
      const lift=knuckles?.0012*knuckle+.0015*bell((s-.066)/.017):0
      return at(s,w+breadth*rx,h+pad*ry-Math.max(0,pad)*lift)
    },(i,a)=>{
      const [s,,,rx]=rows[i]
      const u=Math.cos(a),dorsal=Math.max(0,Math.sin(a))
      const shadow=knuckles?.054*Math.cos(302*rx*u)*ramp(.002,.058,s):0
      const joint=rows===thumbShape||knuckles?0:phalanges[i][0]
      const crease=.105*bell((joint-.45)/.018)+.082*bell((joint-.75)/.017)
      const edge=knuckles?.15*ramp(.024,0,s):0
      const skin=dye(tone,.8+(.2-shadow-crease)*dorsal-edge)
      if(knuckles){
        const vein=.14*bell((rx*u+.018-.29*s+.002*Math.sin(124*s))/.0028)
        skin.lerp(dye(0x706454),vein*dorsal*ramp(.082,.035,s))
      }
      return skin
    },side<0)
  }
  section(palmShape,colour.base,true)
  section(thumbShape,colour.base)
  // A curved nail bed sits flush with the fingertip and narrows at both ends.
  const nail=(rows,r,roll=0)=>{
    const arc=[-.68,-.5,-.24,0,.24,.5,.68]
    const vertices=[],faces=[]
    for(const [i,[s,w,h,rx,ry]] of rows.entries()){
      for(const [j,a] of arc.entries()){
        const u=roll+a*(i===0?.63:i===rows.length-1?.78:1)
        const v=at(s,w+rx*Math.sin(u),h+(ry+r*.055)*Math.cos(u))
        const b=vertices.length/3
        vertices.push(...v.toArray())
        if(i&&j)faces.push(b-arc.length-1,b-arc.length,b,b,b-1,b-arc.length-1)
      }
    }
    if(side<0)faces.reverse()
    k.add(mesh(vertices,faces),colour.nail)
    next+=vertices.length/3
  }
  nail(thumbShape.slice(12,19),.01,.59)
  for(const digit of digits){
    const {start,offset,length,radius,splay,curl,bow}=digit
    const sample=t=>{
      const s=start+t*length
      const arc=Math.sin(Math.PI*Math.max(0,t))
      const w=offset+splay*t+bow*arc+(high?.0015:-.001)*t*t
      const pad=radius*.89+.00055
      const arch=curl*(along?1.25:high?.88:1.13)*ramp(-.07,.31,t)*ramp(.83,.31,t)
      const h=mix(.024,pad,ramp(.18,.894,t))+arch
      return [s,w,h]
    }
    const sections=phalanges.map(([t,factor])=>[...sample(t),radius*factor,radius*factor*1.04])
    section(sections,colour.tip)
    nail(sections.slice(-8,-2),radius)
  }
  return {start:startIndex,end:next,pads}
}

// Parallel transport around the elbow keeps the cuff perpendicular to
// the centreline. The tapered cap starts inside the shoulder seam.
function sleeve(k,pose,shirt,phase,bandaged){
  const {path}=pose
  const {frames,steps,length,columns}=sewSleeve(k,pose,shirt,phase,loft)
  const band=[
    [-.061,.044],[-.058,.048],[-.055,.049],[-.051,.048],
    [-.048,.047],[-.012,.044],[-.007,.044],[-.004,.044],[-.002,.042],
    [-.002,.036],[-.003,.026],[-.008,.022],[-.021,.022]
  ]
  const cuffFrames=band.map(([s])=>{
    const t=1+s/length
    const tangent=path.getTangentAt(t)
    const normal=frames.normals[steps].clone().projectOnPlane(tangent).normalize()
    return {centre:path.getPointAt(t),normal,binormal:tangent.cross(normal)}
  })
  loft(k,band.length,columns,(i,a)=>{
    const {centre,normal,binormal}=cuffFrames[i]
    const r=band[i][1]
    return centre.clone()
      .addScaledVector(normal,r*Math.cos(a)).addScaledVector(binormal,.93*r*Math.sin(a))
  },i=>dye(i===2||i===6?cloth.hem:bandaged?cloth.edge:cloth.facing,i>8?.71:1))
  hemStitches(k,cuffFrames,band)
  if(bandaged){
    // Follow the same rounded cross section as the wrist. The turned edge
    // ends before the thumb web, so the hand cannot poke through the gauze.
    const wraps=[[-.015,.035,.027],[-.007,.035,.026],[.002,.035,.0255],
      [.011,.035,.0255],[.018,.037,.026],[.023,.038,.027],[.024,.03,.021]]
    loft(k,wraps.length,columns,(i,a)=>{
      const [s,w,h]=wraps[i]
      const centre=mix(fit.wristHeight,.026,ramp(0,.025,s))
      return pose.at(s+.001*Math.cos(a),w*Math.cos(a),centre+h*Math.sin(a))
    },i=>dye(i%2?cloth.gauze:cloth.edge),pose.side<0)
  }
}

export function bedArms(poses,shirt,phase,id){
  const sleeves=atelier(),hands=atelier()
  const tone=skin[id%skin.length],contacts=[]
  for(const arm of poses){
    sleeve(sleeves,arm,shirt,phase+arm.side,arm.high&&id%3===0)
    contacts.push(relaxedHand(hands,arm,tone,contacts.at(-1)?.end??0))
  }
  return {sleeves:sleeves.close(),hands:hands.close(),contacts}
}
