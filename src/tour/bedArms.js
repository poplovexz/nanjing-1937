import * as T from 'three'
import {atelier,mesh} from '../film/needle.js'
import {tau,ramp,mix} from '../film/score.js'
import {fit} from './bedPose.js'

// Longitudinal sections in hand space: length, offset toward thumb,
// height above linen, half-width and half-depth. Negative lengths sit
// under the sleeve, and the palm narrows gently toward the little finger.
const palm=[
  [-.038,0,fit.wristHeight,.028,.021],[-.008,0,fit.wristHeight,.031,.021],
  [.008,0,.035,.031,.021],[.028,.001,.032,.035,.023],
  [.048,.001,.029,.04,.022],[.068,0,.026,.042,.021],
  [.077,.001,.024,.041,.016],[.083,.002,.021,.04,.013],
  [.089,.002,.02,.038,.011],[.093,.003,.019,.033,.009],[.096,.007,.019,.007,.003]
]
const thumb=[
  [.017,.014,.032,.011,.014],[.036,.025,.027,.017,.019],
  [.057,.034,.022,.016,.017],[.07,.045,.018,.013,.013],
  [.081,.052,.015,.012,.012],[.094,.057,.0133,.011,.011],
  [.105,.058,.011,.009,.009],[.111,.058,.01,.005,.006],[.113,.057,.01,.001,.001]
]
// The arches and splay differ by digit, even when the hand is relaxed.
const digits=[
  {start:.075,offset:-.029,length:.064,radius:.0087,splay:-.005,rise:.0024},
  {start:.081,offset:-.010,length:.076,radius:.0097,splay:-.003,rise:.003},
  {start:.082,offset:.010,length:.083,radius:.0101,splay:.001,rise:.004},
  {start:.08,offset:.030,length:.075,radius:.0098,splay:.006,rise:.002}
]
const phalanges=[
  [-.14,.94],[0,1.09],[.12,1.03],[.3,.91],[.38,.935],[.425,.98],[.45,.97],[.49,.95],
  [.56,.84],[.68,.79],[.72,.86],[.75,.86],[.78,.815],[.84,.786],[.91,.76],[.96,.59],[1,.07]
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

function relaxedHand(k,pose,colour){
  const {side,at}=pose
  const bell=x=>Math.exp(-x*x)
  function section(rows,tone,knuckles=false){
    const width=knuckles?44:18
    loft(k,rows.length,width,(i,a)=>{
      const [s,w,h,rx,ry]=rows[i]
      const u=Math.cos(a),v=Math.sin(a)
      const breadth=knuckles?Math.sign(u)*Math.abs(u)**.78:u
      const pad=knuckles?Math.sign(v)*Math.abs(v)**.69:v
      const knuckle=knuckles?Math.cos(308*rx*breadth)*ramp(.003,.063,s):0
      const lift=knuckles?.0018*knuckle+.0031*bell((s-.072)/.017):0
      return at(s,w+breadth*rx,h+pad*ry-Math.max(0,pad)*lift)
    },(i,a)=>{
      const [s,,,rx]=rows[i]
      const u=Math.cos(a),dorsal=Math.max(0,Math.sin(a))
      const shadow=knuckles?.054*Math.cos(302*rx*u)*ramp(.002,.058,s):0
      const joint=rows===thumb||knuckles?0:phalanges[i][0]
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
  section(palm,colour.base,true)
  section(thumb,colour.base)
  // A curved nail bed sits flush with the fingertip and narrows at both ends.
  const nail=(rows,r)=>{
    const arc=[-.68,-.5,-.24,0,.24,.5,.68]
    const vertices=[],faces=[]
    for(const [i,[s,w,h,rx,ry]] of rows.entries()){
      for(const [j,a] of arc.entries()){
        const u=a*(i===0?.74:i===rows.length-1?.88:1)
        const v=at(s,w+rx*Math.sin(u),h+(ry+r*.055)*Math.cos(u))
        const b=vertices.length/3
        vertices.push(...v.toArray())
        if(i&&j)faces.push(b-arc.length-1,b-arc.length,b,b,b-1,b-arc.length-1)
      }
    }
    if(side<0)faces.reverse()
    k.add(mesh(vertices,faces),colour.nail)
  }
  nail(thumb.slice(5,8),.01)
  for(const digit of digits){
    const {start,offset,length,radius,splay,rise}=digit
    const sample=t=>{
      const s=start+t*length
      const w=offset+splay*t
      const h=mix(.021,radius*.86,ramp(.04,.83,t))+rise*Math.sin(Math.PI*t)
      return [s,w,h]
    }
    const sections=phalanges.map(([t,factor])=>[...sample(t),radius*factor,radius*factor*1.04])
    section(sections,colour.tip)
    nail(sections.slice(-5,-1),radius)
  }
}

// Parallel transport around the elbow keeps the cuff perpendicular to
// the centreline. The tapered cap starts inside the shoulder seam.
function sleeve(k,pose,shirt,phase,bandaged){
  const {path}=pose
  const steps=54,columns=24
  const frames=path.computeFrenetFrames(steps,false)
  const centers=Array.from({length:steps+1},(_,i)=>path.getPointAt(i/steps))
  const ring=(i,a,width,depth)=>centers[i].clone()
    .addScaledVector(frames.normals[i],width*Math.cos(a))
    .addScaledVector(frames.binormals[i],depth*Math.sin(a))
  const length=path.getLength()
  const cuff=.052,edge=length-cuff
  loft(k,steps+1,columns,(i,a)=>{
    const t=i/steps,s=t*length
    const cap=Math.sqrt(1-(1-Math.min(1,s/.051))**2)
    const bend=Math.exp(-(((t-.5)/.16)**2))
    const base=mix(.074,.044,t)-.008*bend
    const roll=.0022*Math.sin(t*52+phase+2*Math.sin(2*a))+.0015*Math.cos(t*78+3*a)
    const fold=roll*(.6+bend)+.0019*Math.sin(a*6+6*t)
    const r=mix(cap*(base+fold),.039,ramp(edge-.019,edge,s))
    return ring(i,a,r,r*.97)
  },(i,a)=>dye(shirt,.96+.04*Math.cos(6*a+6*i/steps)))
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
  if(bandaged){
    const wraps=[[-.012,.032],[.002,.034],[.012,.034],[.022,.036],[.029,.036],[.03,.026]]
    loft(k,wraps.length,columns,(i,a)=>{
      const [s,r]=wraps[i]
      return pose.at(s+.003*Math.cos(a),r*Math.cos(a),fit.wristHeight+r*.785*Math.sin(a))
    },i=>dye(i%2?cloth.gauze:cloth.edge),pose.side<0)
  }
}

export function bedArms(poses,shirt,phase,id){
  const sleeves=atelier(),hands=atelier()
  const tone=skin[id%skin.length]
  for(const arm of poses){
    sleeve(sleeves,arm,shirt,phase+arm.side,arm.high&&id%3===0)
    relaxedHand(hands,arm,tone)
  }
  return {sleeves:sleeves.close(),hands:hands.close()}
}
