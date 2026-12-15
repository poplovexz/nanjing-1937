import * as T from 'three'
import {atelier,tailoring} from './needle.js'
import {mix,ramp,tau} from './score.js'
import {bell,fastener,pattern,piece,pleat,sample,shade,topstitch} from './sewing.js'

// A single continuous work coat. The yoke moves with the shoulders, the
// skirt follows the hips, and the cloth between them eases into the belt.
const cut={
  section:[[-.316,.261,.217,.041],[-.31,.264,.22,.041],[-.274,.259,.215,.038],
    [-.102,.244,.188,.019],[-.027,.231,.178,.008],[.033,.213,.169,.004],
    [.092,.187,.15,0],[.125,.181,.15,0],[.153,.184,.149,0],
    [.177,.182,.146,0],[.24,.184,.147,0],[.355,.191,.15,0],[.405,.208,.145,0],
    [.444,.217,.13,0],[.476,.197,.111,0],[.493,.154,.098,0],[.511,.102,.083,0],[.526,.064,.067,0]],
  waist:.125,belt:.043,hem:-.316,top:.526,
  collar:[[.482,.089,.09],[.509,.093,.094],[.532,.092,.095],[.542,.087,.09],
    [.546,.081,.084],[.541,.074,.078],[.5,.073,.078]],
  buttons:[.442,.354,.266,.18,.042,-.054,-.147,-.239],
  tones:{fabric:0xffffff,thread:0xe0dace,binding:0xb5afa4,stitch:0xfbf6e9,belt:0xf0ebe0},
  bend:{start:.121,end:-.123,spread:.083,limit:.54}
}
const section=pattern(cut.section),dye=cut.tones
const drape=(y,a)=>{
  const x=Math.sin(a),z=Math.cos(a),k=y-cut.waist
  const skirt=ramp(.144,-.21,y),torso=ramp(.121,.22,y)*ramp(.509,.428,y)
  const pleats=.007*Math.sin(11*a+1.4*y)+.004*Math.sin(17*a+2.1*y+.4)
  const pull=.005*pleat(y-.271-.115*Math.abs(x)+.03*x,.019)*Math.abs(x)
  const tuck=.0054*pleat(k-.065+.025*x+.041*Math.sin(3*a),.016)
  const dart=.0051*pleat(Math.abs(x)-.54-.46*k,.082)
  const pinch=bell(k/.073)*(.0042*Math.cos(18*a+4*y)+.0039*Math.sin(25*a+3*y))
  return skirt*(pleats-.005*bell((y-cut.hem-.017)/.006))
    +torso*(pull+dart*bell((k-.08)/.15)+tuck)+pinch
    +.003*pleat(y-.397+.013*x,.008)*ramp(-.1,-.65,z)
}
function surface(y,a,h=0){
  const [width,depth,centre]=section(y)
  const r=drape(y,a)+h
  // Broaden the front across both knees rather than centring the skirt
  // between them. The extra ease disappears at the waist.
  const ease=ramp(.077,cut.hem,y),front=Math.cos(a),side=Math.sin(a)
  const room=front*(.054+.106*side*side)*ramp(-.27,.23,front)
    -.032*bell((front+.68)/.32)
  return [(width+r+.023*ease)*side,y,centre+(depth+r)*front+ease*room]
}
function shell(k){
  const level=t=>mix(cut.hem,cut.top,t)
  piece(k,65,72,(u,v)=>surface(level(u),v*tau),(u,v)=>{
    const y=level(u),a=v*tau
    const shadow=.27*bell((y-cut.waist)/.041)+.165*bell((y-.511)/.03)
      +.125*bell((y-.398)/.007)*ramp(0,-.87,Math.cos(a))
    return shade(dye.fabric,.958+13*drape(y,a)-shadow)
  },true)
  for(const a of [Math.PI/2,Math.PI,-Math.PI/2]){
    k.line(sample(54,t=>surface(mix(cut.hem,.455,t),a,.0008)),.00145,dye.binding)
  }
  for(const y of [cut.hem+.003,cut.hem+.018]){
    k.line(sample(94,t=>surface(y,tau*t,.0009)),.0015,dye.thread)
  }
  const yoke=t=>surface(.397-.013*Math.sin(Math.PI*(t+.5)),Math.PI*(t+.5),.0023)
  k.line(sample(56,yoke),.0017,dye.binding)
  topstitch(k,t=>{const [x,y,z]=yoke(t);return [x,y+.004,z]},dye.stitch,.006)
}
function front(k){
  const point=(t,v,h=0)=>{
    const y=mix(cut.hem,.501,t),[r]=section(y)
    return surface(y,(v-.38)*.035/r,.0048+.0015*Math.sin(v*Math.PI)+h)
  }
  piece(k,66,6,point,(t,v)=>shade(dye.fabric,.97-.11*bell((v-.92)/.11)))
  for(const edge of [0,1]){
    piece(k,66,2,(t,v)=>point(t,edge,-.008*v),dye.binding)
    k.line(sample(49,t=>point(t,edge)),.0011,dye.thread)
    topstitch(k,t=>point(t,edge?.87:.13,.00068),dye.thread,.006)
  }
  for(const y of cut.buttons){
    const t=(y-cut.hem)/(.501-cut.hem)
    fastener(k,point(t,.5,.0024),Math.PI/2)
  }
  k.add(tailoring(cut.collar,.002,46),dye.fabric)
  for(const d of [-1,1]){
    const line=t=>surface(mix(.474,.508,t),d*(.18+.57*t),.003)
    k.line(sample(8,line),.002,dye.binding)
    const pocket=(t,v,h=0)=>{
      const y=.041-.139*t+.009*Math.sin(v*Math.PI)
      const angle=d*(.34+.68*v)
      return surface(y,angle,.006+h+.008*Math.sin(v*Math.PI)*ramp(1,.14,t))
    }
    piece(k,19,15,(t,v)=>pocket(t,d>0?1-v:v),(t,v)=>shade(dye.fabric,.97-.13*bell((t-.08)/.035)))
    for(const edge of [0,1]){
      piece(k,17,2,(t,v)=>pocket(t,edge,-.009*v),dye.thread)
      k.line(sample(16,t=>pocket(t,edge)),.0016,dye.thread)
      piece(k,17,2,(v,t)=>pocket(edge,v,-.018*t),dye.binding)
    }
    k.line(sample(20,v=>pocket(0,v)),.002,dye.binding)
    topstitch(k,t=>pocket(.089,t,.0007),dye.stitch,.005)
  }
}
function belt(k){
  const band=(v,t)=>{
    const a=v*tau,y=cut.waist+(t-.5)*cut.belt+.004*Math.sin(3*a)
    return [.198*Math.sin(a),y,.164*Math.cos(a)]
  }
  piece(k,5,68,(u,v)=>band(v,u),dye.belt,true)
  for(const edge of [0,1]){
    k.line(sample(84,t=>band(t,edge)),.0024,dye.thread)
    piece(k,2,68,(t,v)=>{
      const [x,y,z]=band(v,edge)
      return [x*(1-.14*t),y,z*(1-.14*t)]
    },dye.binding,true)
  }
  for(const side of [-1,1]){
    const flap=[[.002,cut.waist,-.169],[.046,cut.waist-.01,-.182],
      [.058,.059,-.174],[.064,-.013,-.179],[.087,-.079,-.173]]
    k.ribbon(flap.map(([x,y,z])=>[x*side,y+(side>0?.017:0),z]),.031,.005,dye.belt,[1,0,0],dye.thread)
  }
  k.round(dye.belt,[0,cut.waist,-.173],[.049,.036,.028],.011,[0,0,.39])
}
function drapeTargets(g){
  const {start,end,spread,limit}=cut.bend
  const p=g.attributes.position,n=g.attributes.normal
  const bent=[],stride=[],normal=[],axis=new T.Vector3(1,0,0)
  for(let i=0;i<p.count;i++){
    const point=new T.Vector3().fromBufferAttribute(p,i)
    const angle=-limit*ramp(start,end,point.y)
    const change=v=>v.clone().applyAxisAngle(axis,angle).sub(v).toArray()
    bent.push(...change(point))
    normal.push(...change(new T.Vector3().fromBufferAttribute(n,i)))
    const weight=ramp(.03,cut.hem,point.y)
    stride.push(0,.013*weight,spread*weight*ramp(-.014,.161,point.z))
  }
  const attr=a=>new T.Float32BufferAttribute(a,3)
  g.morphTargetsRelative=true
  g.morphAttributes.position=[attr(bent),attr(stride)]
  g.morphAttributes.normal=[attr(normal),attr(new Float32Array(normal.length))]
  return g
}
export function smock(){
  const k=atelier()
  shell(k)
  belt(k)
  front(k)
  return drapeTargets(k.close())
}
export function smockPose(tilt,walk){
  return {morphTargetInfluences:[T.MathUtils.clamp(tilt/cut.bend.limit,0,1),walk]}
}
