import * as T from 'three'
import {randomSeries,tau} from './film/score.js'

const species={
  plane:{seed:31,leaders:6,spread:1.04,crown:.32,bark:0x63574b},
  elm:{seed:7,leaders:7,spread:.86,crown:.37,bark:0x4d443d},
  locust:{seed:91,leaders:5,spread:1.23,crown:.28,bark:0x574c43}
}
const vec=(...v)=>new T.Vector3(...v)
const up=vec(0,1,0)
const heading=(a,e)=>vec(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e))
const levels=[
  {steps:5,sides:9,length:.259,split:3},
  {steps:4,sides:6,length:.158,split:3},
  {steps:3,sides:5,length:.104,split:3},
  {steps:2,sides:4,length:.069,split:2},
  {steps:1,sides:3,length:.048,split:0}
]
function create(spec){
  const {seed,bark,leaders,crown,spread}=spec
  const random=randomSeries(seed)
  const range=(a,b)=>a+(b-a)*random()
  const vertices=[],colors=[],faces=[]
  const color=new T.Color(bark)
  const vertex=(p,c)=>{
    vertices.push(p.x,p.y,p.z)
    colors.push(c.r,c.g,c.b)
  }
  function tube(path,radii,sides,ridged=false){
    const side=vec(1,0,0)
    for(let i=0;i<path.length;i++){
      const here=path[i]
      const axis=(path[i+1]??here).clone().sub(path[i-1]??here).normalize()
      if(!i&&Math.abs(side.dot(axis))>.93)side.copy(up)
      const front=axis.clone().cross(side).normalize()
      side.copy(front).cross(axis)
      const offset=vertices.length/3
      for(let j=0;j<sides;j++){
        const a=tau*j/sides
        const furrow=ridged?.11*Math.cos(a*7+i*.19)+.043*Math.sin(a*13-i*.27):0
        const r=radii[i]*(1+furrow+range(-.054,.054))
        const p=here.clone().addScaledVector(side,Math.cos(a)*r).addScaledVector(front,Math.sin(a)*r)
        const tone=(i?1:.64)*range(.74,1.22)*(1+furrow*2.36)
        vertex(p,color.clone().multiplyScalar(tone))
        if(i){
          const a=offset+j,b=offset+(j+1)%sides
          faces.push(a-sides,b-sides,a,b-sides,b,a)
        }
      }
    }
  }
  function leaf(origin,a){
    const dir=heading(a,range(-1.2,-.34))
    const span=dir.clone().cross(up).normalize()
    const pigment=new T.Color(random()<.61?0x8d673e:0xb08755)
    const p=origin.clone().addScaledVector(dir,.006)
    const n=vertices.length/3
    vertex(origin,pigment)
    vertex(p.clone().addScaledVector(span,.004),pigment)
    vertex(p.clone().addScaledVector(up,.002),pigment.clone().multiplyScalar(.71))
    vertex(p.clone().addScaledVector(span,-.004),pigment)
    vertex(origin.clone().addScaledVector(dir,.014),pigment)
    faces.push(n,n+1,n+2,n+2,n+1,n+4,n,n+2,n+3,n+3,n+2,n+4)
  }
  function fork(base,azimuth,elevation,radius,level){
    const {steps,sides,length,split}=levels[level]
    const reach=length*range(.74,1.32),path=[base],radii=[radius*1.19]
    let a=azimuth,e=elevation
    for(let j=1;j<=steps;j++){
      a+=range(-.26,.26)
      e+=range(-.18,.23)
      const point=path[j-1].clone().addScaledVector(heading(a,e),reach/steps)
      path.push(point)
      radii.push(radius*(1-(split?.49:.91)*j/steps))
    }
    tube(path,radii,sides)
    if(!split){
      if(random()<.168)leaf(path[steps],a)
      return
    }
    const sign=random()<.5?-1:1
    for(let j=0;j<split;j++){
      const index=j===2?steps-1:steps
      const branch=j===0?range(-.22,.22):(j===1?sign:-sign)*range(.53,1.33)*spread
      const lift=j===0?range(-.13,.28):range(-.66,.39)
      fork(path[index],a+branch,Math.min(1.48,Math.max(-.61,e+lift)),radius*(j?.522:.661),level+1)
    }
  }
  const path=[],radii=[]
  const lean=range(-.057,.044)
  for(const [i,t] of [0,.068,.17,.31,.46,.67,.85,1,1.14,1.31,1.5].entries()){
    path.push(vec(lean*t+.006*Math.sin(7*t),crown*t-.008,.014*Math.sin(3*t)))
    radii.push([.046,.031,.024,.021,.02,.019,.018,.02,.016,.011,.006][i])
  }
  tube(path,radii,32,true)
  for(let i=0;i<8;i++){
    const d=heading(i*tau/8+range(-.25,.25),0)
    tube([path[2],d.clone().multiplyScalar(.035).setY(.014),d.multiplyScalar(range(.061,.1)).setY(-.004)],[.011,.009,.0008],6)
  }
  for(let i=0;i<leaders;i++){
    const index=Math.round(6+4*i/(leaders-1))
    const high=i===leaders-1
    fork(path[index],i*2.399+range(-.36,.36),high?1.46:range(.41,1.25),range(.0084,.0129),0)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return geometry
}

export const kinds=Object.keys(species)
export const saplings=Object.fromEntries(kinds.map(kind=>[kind,()=>create(species[kind])]))
export function winterTree(kit,x,z,h){
  const ratio=kit.between(.89,1.08)
  kit.add(kit.pick(kinds),0xffffff,[x,0,z],[ratio*h,h,h],[0,kit.between(0,tau),0])
}
