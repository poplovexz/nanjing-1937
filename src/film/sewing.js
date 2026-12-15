import * as T from 'three'
import {mesh,tailoring} from './needle.js'
import {mix,tau} from './score.js'

export const bell=x=>Math.exp(-x*x)
export const shade=(base,strength)=>new T.Color(base).multiplyScalar(strength)
export const sample=(steps,fn)=>Array.from({length:steps+1},(_,i)=>fn(i/steps))

// Shape preserving interpolation. Flat caps at local extrema keep narrow
// folds and the edge of a facing from overshooting the next pattern piece.
export function pattern(rows){
  const slope=(i,c)=>(rows[i+1][c]-rows[i][c])/(rows[i+1][0]-rows[i][0])
  const tangents=rows.map((row,i)=>row.map((_,c)=>{
    const p=slope(Math.max(i-1,0),c),q=slope(Math.min(i,rows.length-2),c)
    return p*q<=0?0:2*p*q/(p+q)
  }))
  return s=>{
    let i=0
    while(i<rows.length-2&&s>rows[i+1][0])i++
    const a=rows[i],b=rows[i+1],length=b[0]-a[0]
    const t=T.MathUtils.clamp((s-a[0])/length,0,1)
    return a.slice(1).map((n,k)=>mix(n,b[k+1],t*t*(3-2*t))
      +length*t*(1-t)*((1-t)*tangents[i][k+1]-t*tangents[i+1][k+1]))
  }
}

// A pressed seam has a shallow channel, an offset ridge and a soft return.
export function pleat(distance,width){
  const t=distance/width
  return bell(t-.82)-.86*bell((t+.65)*1.48)-.18*bell((t-2.17)*.87)
}

// Sample a shaped piece as a single grid. The point function also describes
// the sewing surface for the topstitch, so it stays on the garment.
export function piece(k,rows,cols,point,tone,closed=false){
  const pos=[],face=[],colors=[],stride=closed?cols:cols+1
  for(let i=0;i<=rows;i++)for(let j=0;j<stride;j++){
    const u=i/rows,v=j/cols
    pos.push(...point(u,v))
    colors.push(typeof tone==='function'?tone(u,v):new T.Color(tone))
    if(!i||(!closed&&j===cols))continue
    const a=(i-1)*stride+j,b=(i-1)*stride+(j+1)%stride
    face.push(a,b,a+stride,b,b+stride,a+stride)
  }
  let index=0
  k.add(mesh(pos,face),()=>colors[index++])
}

const buttonProfile=[
  [-.0014,.006,.006],[-.0007,.0073,.0073],[.0016,.0075,.0075],
  [.0024,.0065,.0065],[.0024,.0055,.0055],[.0013,.0048,.0048],[.0013,0,0]
]
const button=tailoring(buttonProfile,0,24)
const hole=new T.CylinderGeometry(.001,.001,.0003,10)
const horn={shell:0xb8aa92,edge:0x75654f,hole:0x453c2c,thread:0xd6c7ae}
export function fastener(k,origin,angle=0,colors=horn){
  const [x,y,z]=origin
  const offset=(u,h,v=0)=>[x+u,y+h*Math.cos(angle)-v*Math.sin(angle),z+h*Math.sin(angle)+v*Math.cos(angle)]
  k.add(button,colors.edge,offset(0,-.001),[1.11,.72,1.11],[angle,0,0])
  k.add(button,colors.shell,origin,undefined,[angle,0,0])
  const span=.0019
  for(const d of [-span,span])k.add(hole,colors.hole,offset(d,.0014),undefined,[angle,0,0])
  k.line([offset(-span,.0016),offset(0,.0022),offset(span,.0016)],.00043,colors.thread)
}

// Stitches batched into a single mesh. The tiny gaps are visible up close.
export function topstitch(k,track,tone,pitch=.004,width=.00078){
  const curve=new T.CatmullRomCurve3(sample(28,t=>new T.Vector3(...track(t))))
  const count=Math.ceil(curve.getLength()/pitch)
  const pos=[],faces=[]
  const start=new T.Vector3(),end=start.clone()
  for(let i=0;i<count;i++){
    curve.getPointAt(i/count,start)
    curve.getPointAt((i+.68)/count,end)
    const dir=end.clone().sub(start).normalize()
    const side=dir.clone().cross(Math.abs(dir.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
    const up=side.clone().cross(dir)
    for(const p of [start,end])for(let j=0;j<3;j++){
      const a=tau*j/3
      pos.push(...p.clone().addScaledVector(side,width*Math.cos(a)).addScaledVector(up,width*Math.sin(a)).toArray())
    }
    for(let j=0;j<3;j++){
      const a=i*6+j,b=i*6+(j+1)%3
      faces.push(a,b,a+3,b,b+3,a+3)
    }
  }
  if(count)k.add(mesh(pos,faces),tone)
}
