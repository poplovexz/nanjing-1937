import * as T from 'three'
import {ramp,tau,mix} from './film/score.js'
import {mesh} from './film/needle.js'

// The same bed coordinates are used by the ward, the study model and walking collisions.
export const layout={offset:3.76,pitch:2.77,start:-6.52,rows:6,width:1.28,length:2.46,top:.75}
export const beds=[-1,1].flatMap(side=>Array.from({length:layout.rows},(_,row)=>({
  side,row,x:side*layout.offset,z:layout.start+row*layout.pitch,yaw:side*Math.PI/2,
  id:row+(side>0?layout.rows:0)
})))
export const linen={
  bed:{width:.617,top:.278,end:-1.171,head:.755,pillow:.364,drop:.116},
  board:{width:.349,top:.266,end:-1.014,head:.72,pillow:.298,drop:.036}
}
const bell=t=>Math.exp(-t*t)
const color=(hex,scale)=>new T.Color(hex).multiplyScalar(scale).toArray()

function patch(rows,columns,point){
  const pos=[],idx=[],rgb=[],motion=[]
  for(let i=0;i<=rows;i++)for(let j=0;j<=columns;j++){
    const {x,y,z,tint,breath=0}=point(i/rows,j/columns)
    const a=pos.length/3
    pos.push(x,y,z)
    rgb.push(...tint)
    motion.push(0,breath,0)
    if(i&&j){
      const b=a-columns-1
      idx.push(b-1,a,b,b-1,a-1,a)
    }
  }
  const g=mesh(pos,idx)
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  if(motion.some(Boolean))g.morphLift=motion
  return g
}
export function pillow(spec){
  const {pillow:w,head}=spec
  const power=x=>Math.sign(x)*Math.abs(x)**.58
  return patch(36,60,(t,u)=>{
    const a=tau*u,v=Math.PI*(t-.5),h=power(Math.sin(v)),r=power(Math.cos(v))
    const x=w*power(Math.cos(a))*r,z=.227*power(Math.sin(a))*r
    const nape=.019*bell(x/.146)*bell((z+.135)/.061)
    const dent=.047*bell(x/.146)*bell((z+.036)/.1)-nape
    const crease=Math.sin(43*a+4*h)*.006*bell((r-.91)/.18)
    const seam=bell(h/.047)
    return {x:x*(1+.031*seam),z:head+z*(1+.043*seam),
      y:.066+h*(.071+crease)-dent*Math.max(h,0),tint:color(0xfff5e3,.98+9*crease-.23*seam)}
  })
}
function lift(x,z){
  return .0078*bell(x/.22)*bell((z-.265)/.36)
}
// Heights above the mattress. The two knees, ankles and feet support the fabric separately.
export function fall(spec,x,z,phase){
  const u=Math.abs(x),knee=z+.51-.044*Math.sin(phase)*Math.sign(x)
  const line=.102-.03*z+.018*Math.sin(phase+z*3)
  const outer=ramp(.113,.342,u)
  const chest=.224*bell((z-.235)/.335)
  const hip=.134*bell((z+.143)/.208)
  const leg=.122*bell(knee/.462)
  const arch=.073*bell(knee/.162)+.159*bell((z+.912)/.128)
  const creases=.011*Math.sin(32*x+5*phase+z*7)+.008*Math.sin(43*z+13*x+Math.sin(x*20+phase)*2)
  const side=.018*Math.cos(22*z-3*phase+14*x)*outer
  const edge=ramp(.88,.99,u/spec.width)
  const toe=ramp(spec.end+.012,spec.end+.169,z)
  const slope=1-.93*outer
  const cover=.036+toe*(slope*(chest+hip+leg)+bell((u-line)/.104)*arch+side*.55+creases)
  const padding=.044*bell((z-.048)/.37)*slope
  return cover-padding-spec.drop*edge+ramp(.89,1,u/spec.width)*.009*Math.sin(32*z+phase)
}
export function quilt(spec,phase=0){
  const {width,top,end}=spec
  return patch(100,64,(v,u)=>{
    const x=(u*2-1)*width
    const border=top-.085*ramp(.17,width,Math.abs(x))+.021*Math.cos(10*x+phase)
    const margin=Math.min(u,1-u)
    const turn=ramp(.86,.887,v)*ramp(1,.989,v)
    const z=mix(end,border,v)+.009*Math.sin(32*x+phase)*(1-v)
    const seam=bell((v-.867)/.005)+bell((margin-.023)/.006)
    const height=fall(spec,x,z,phase)
    const hem=ramp(.977,1,v)
    const lap=ramp(.125,.26,Math.abs(x))
    const y=height+.019*turn-.009*seam-hem*(.058+.09*lap)
      -.067*ramp(.067,.001,v)
    const band=ramp(.86,.866,v)
    const dye=band>.5?0xfff8eb:0xcfc9c0
    const tuck=Math.sin(x*16+z*19+phase)*Math.sin(z*11-x*7)
    const tone=.96+.058*tuck-.22*seam+.12*turn-.14*ramp(.75,1,Math.abs(x)/width)
    return {x:x*(1+.01*Math.sin(19*z+phase)),y:y+.006*tuck,z:z-.019*hem,tint:color(dye,tone),breath:lift(x,z)}
  })
}

export const bedParts={
  pillow:()=>pillow(linen.bed),
  quilt:()=>quilt(linen.bed)
}
