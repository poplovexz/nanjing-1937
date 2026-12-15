import * as T from 'three'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {tau} from './score.js'

const palette={skin:0xb98869,lip:0x803f34,hair:0x24201e,grey:0x68605a,brow:0x281e19,
  uniform:0x887349,band:0x544633,leather:0x3b291d,buckle:0xb09162,shoe:0x23211e,
  coat:0xffffff,stitch:0xaa9f93,eye:0x887568,irises:0x1f1b16}
const p=palette, unit=[1,1,1], zero=[0,0,0]
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,9),small=new T.SphereGeometry(1,7,5)
const cyl=new T.CylinderGeometry(1,1,1,18)

const rounded=new Map()
function mesh(verts,indices){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
function atelier(skin=false){
  const parts=[]
  function add(geometry,paint,pos=zero,scale=unit,rotation=zero){
    const g=geometry.clone()
    g.deleteAttribute('uv')
    g.scale(...scale)
    g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rotation)))
    g.translate(...pos)
    const v=g.attributes.position, col=[]
    const color=typeof paint==='function'?paint:()=>new T.Color(paint)
    for(let i=0;i<v.count;i++)col.push(...color(v.getX(i),v.getY(i),v.getZ(i)).toArray())
    g.setAttribute('color',new T.Float32BufferAttribute(col,3))
    if(skin)for(const attr of ['portrait','likeness']){
      if(!g.hasAttribute(attr))g.setAttribute(attr,new T.Float32BufferAttribute(new Float32Array(v.count*3),3))
    }
    parts.push(g)
    return g
  }
  function line(points,radius,color){
    const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
    add(new T.TubeGeometry(curve,Math.max(3,points.length*2),radius,5,false),color)
  }
  const close=()=>mergeGeometries(parts)
  function round(color,pos,size,soft,rot=zero){
    const key=size.join('/')+'-'+soft
    if(!rounded.has(key)){
      const piece=new RoundedBoxGeometry(...size,1,soft)
      piece.deleteAttribute('uv')
      rounded.set(key,mergeVertices(piece))
    }
    return add(rounded.get(key),color,pos,unit,rot)
  }
  // Follow the spline with a flat, stitched leather or canvas strap.
  function ribbon(points,width,depth,color,axis=[1,0,0],stitch){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    const steps=points.length*3,verts=[],faces=[],sides=[[],[]]
    for(let i=0;i<=steps;i++){
      const center=path.getPoint(i/steps),TAN=path.getTangent(i/steps)
      const normal=new T.Vector3(...axis).cross(TAN).normalize()
      const span=TAN.clone().cross(normal)
      for(const [j,[u,v]] of [[-1,-1],[-1,1],[1,1],[1,-1]].entries()){
        const p=center.clone().addScaledVector(span,width*u/2).addScaledVector(normal,depth*v/2)
        verts.push(...p.toArray())
        if(i){
          const a=4*(i-1)+j,b=4*(i-1)+(j+1)%4
          faces.push(a,b,a+4,a+4,b,b+4)
        }
      }
      if(stitch)for(const s of [-1,1])sides[(s+1)/2].push(center.clone().addScaledVector(span,width*s*.404).addScaledVector(normal,depth*.53).toArray())
    }
    if(stitch)for(const row of sides)line(row,depth*.072,stitch)
    add(mesh(verts,faces),color)
  }
  return {add,line,close,round,ribbon}
}
// Pattern sections are measured along the joint axis. A periodic seam closes each ring.
function tailoring(profile,wrinkle=.03,segments=22){
  const xyz=[],idx=[]
  for(let i=0;i<profile.length;i++){
    const [y,rx,rz,z=0]=profile[i]
    for(let j=0;j<segments;j++){
      const a=tau*j/segments
      const fold=wrinkle*(Math.cos(6*a+y*32)+Math.sin(13*a-y*29)*.43+Math.sin(7*a+y*18))
      xyz.push(rx*(1+fold)*Math.sin(a),y+wrinkle*.16*Math.cos(a*3+i),z+rz*(1+fold)*Math.cos(a))
      if(i){
        const s=(i-1)*segments+j,t=(i-1)*segments+(j+1)%segments
        idx.push(s,t,s+segments, t,t+segments,s+segments)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

export {atelier,tailoring,p,cube,sphere,small,cyl,mesh}
