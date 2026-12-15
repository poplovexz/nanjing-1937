import * as T from 'three'
import {atelier,mesh} from './needle.js'
import heads from './heads.json' with {type:'json'}
import women from './women.json' with {type:'json'}
import {repose,lid,lashLine,lidSurface,lidRadius} from './rest.js'
import {groom} from './restGroom.js'
import {faces,register} from './restAtlas.js'
import {refine} from './refine.js'
import {tau,ramp,mix,randomSeries} from './score.js'

const sides=[-1,1],bell=x=>Math.exp(-x*x)
const quality={near:{rings:17,columns:58,strands:52},far:{rings:8,columns:32,strands:0}}
const color=hex=>new T.Color(hex)
function skin(k,g,style,projection){
  const a=g.attributes.position
  const uv=[],tag=[]
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
    uv.push(...projection.sample(x,y,z))
    tag.push(style.age,1,style.sheet)
    // Match normals where the smooth lid overlaps the orbital rim.
    const u=(Math.abs(x)-projection.eye)/lid.span
    const radius=lidRadius(u,y)
    if(z<.079||radius>1.23)continue
    const e=.0001,du=e/lid.span
    const dx=lidSurface(u+du,y,projection)-lidSurface(u-du,y,projection)
    const dy=lidSurface(u,y+e,projection)-lidSurface(u,y-e,projection)
    const target=new T.Vector3(-Math.sign(x)*dx,-dy,2*e).normalize()
    const n=g.attributes.normal
    const smooth=new T.Vector3().fromBufferAttribute(n,i).lerp(target,ramp(1.23,.92,radius)).normalize()
    n.setXYZ(i,smooth.x,smooth.y,smooth.z)
  }
  g.setAttribute('portrait',new T.Float32BufferAttribute(tag,3))
  g.setAttribute('likeness',new T.Float32BufferAttribute(uv,3))
  k.add(g,(x,y,z)=>{
    const neck=ramp(-.066,-.133,y)
    const warm=.15*bell((Math.abs(x)-.043)/.021)*bell((y+.026)/.019)
    const ear=ramp(.058,.073,Math.abs(x))*ramp(.044,.023,z)
    const blush=color(style.tone).lerp(color(0xa56354),warm+ear*.32)
    const shadow=1-.14*neck-.14*bell((y+.11)/.034)*ramp(.072,.026,z)
    const scalp=ramp(.074,.096,y)+ramp(.008,-.06,z)*ramp(-.04,.014,y)
    return blush.multiplyScalar(shadow).lerp(color(0x35251e),Math.min(1,scalp))
  })
}
function head(k,raw,style,projection){
  const p=raw.position.slice()
  for(let i=0;i<p.length;i+=3){
    const [x,y,z]=repose(p[i],p[i+1],p[i+2],raw.eye,projection)
    const jaw=ramp(-.038,-.09,y)
    const cheek=bell((y+.027)/.027)*ramp(.026,.043,Math.abs(x))
    const ear=ramp(.052,.073,Math.abs(x))*ramp(.052,.013,z)
    const temple=ramp(.011,.049,y)*ramp(.049,.072,Math.abs(x))
    p[i]=x*(1+(style.jaw-1)*jaw+(style.cheek-1)*cheek-.048*ear+.027*temple)
    p[i+1]=y
    const throat=ramp(-.079,-.117,y)*ramp(-.189,-.156,y)*ramp(-.022,.017,z)
    const muscle=bell((Math.abs(x)-(.056+.35*(y+.094)))/.013)
    p[i+2]=z+(style.jaw-1)*.02*jaw+throat*(muscle-.5)*.0032
  }
  skin(k,mesh(p,raw.indices),style,projection)
}
function eyelids(k,style,shape,level){
  const {rings,columns,strands}=level
  const rng=randomSeries(61)
  for(const side of sides){
    const v=[],idx=[]
    for(let i=0;i<=rings;i++){
      const r=i/rings
      for(let j=0;j<columns;j++){
        const a=j*tau/columns
        const u=r*Math.cos(a)*lid.width
        const y=r*Math.sin(a)*lid.aperture-.0012
        const z=lidSurface(u,y,shape)+.00012-.0016*ramp(.75,1,r)
        v.push(side*(shape.eye+u*lid.span),y,z)
        if(i){
          const m=(i-1)*columns+j,n=(i-1)*columns+(j+1)%columns
          idx.push(m,m+columns,n,n,m+columns,n+columns)
        }
      }
    }
    if(side<0)idx.reverse()
    skin(k,mesh(v,idx),style,shape)
    if(!strands)continue
    const tips=[],tri=[]
    for(let j=0;j<strands;j++){
      const u=mix(-.79,.968,(j+rng())/strands)
      const x=side*(shape.eye+u*lid.span)
      const y=lashLine(u,shape)+.00027+rng()*.00031
      const z=lidSurface(u,y,shape)
      const length=(.0025+.0024*rng())*(1-.49*u*u)
      const dx=side*length*(.36*u+rng()*.28)
      const width=.000048+.000044*rng()
      for(const t of [0,.29,.61,1]){
        const off=width*(1-t)
        const b=tips.length/3
        for(const d of sides)tips.push(x+t*dx+off*d,y-length*t*.73,z+length*(t*1.14-.53*t*t))
        if(t)tri.push(b-2,b-1,b,b,b-1,b+1)
      }
    }
    k.add(mesh(tips,tri),style.senior?0x534138:0x321f19)
  }
}
// Relative displacements follow the patient's breathing. The skull, hair,
// resting eyelids and corners of the mouth keep their original anchors.
function respiration(g,style){
  const {position,portrait}=g.attributes
  const offset=new Float32Array(position.count*3)
  const nose=style.female?-.036:-.041
  for(let i=0;i<position.count;i++){
    if(portrait.getZ(i)<.5)continue
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const skin=ramp(.078,.092,z)
    const nostril=bell((Math.abs(x)-.014)/.006)*bell((y-nose)/.006)
    const lip=bell(x/.014)*bell((y-nose+.028)/.007)
    offset[3*i]=skin*Math.sign(x)*nostril*.00056
    offset[3*i+1]=skin*(nostril*.00029-lip*.00026)
    offset[3*i+2]=skin*lip*.00028
  }
  g.morphTargetsRelative=true
  g.morphAttributes.position=[new T.BufferAttribute(offset,3)]
  return g
}
export function patientHead(name,near){
  const style=faces[name]
  const base=(style.female?women:heads)[style.senior?'old':'young']
  const projection=register(style,base.eye)
  const k=atelier(true)
  head(k,near?refine(base):base,style,projection)
  const lip=style.female?style.senior?-.064:-.063:-.073
  k.add(new T.SphereGeometry(1,24,12),0x351a19,[0,lip,.077],[.028,.009,.013])
  eyelids(k,style,projection,near?quality.near:quality.far)
  groom(k,name,style,near)
  return respiration(k.close(),style)
}
