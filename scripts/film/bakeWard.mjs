// Bake diffuse visibility on the posed head, including the overhanging hair.
// Use deterministic orthographic depth maps with cosine hemisphere weights.
import {Vector3} from 'three'
import {writeFile} from 'node:fs/promises'
import {patientHead} from '../../src/film/restFace.js'
import {faces} from '../../src/film/restAtlas.js'

const quality={size:320,views:48,bias:.00095,distance:.035,amount:.83}
const target=new URL('../../src/film/ward-occlusion.json',import.meta.url)
const golden=Math.PI*(3-Math.sqrt(5))
function bake(g){
  const {position,normal,portrait}=g.attributes
  const {size,views,bias,distance,amount}=quality
  const p=position.array,idx=g.index.array
  const count=position.count
  let n=count
  while(n&&portrait.getZ(n-1)<=0)n--
  const xyz=new Float32Array(count*3)
  const buffer=new Float32Array(size*size)
  const weight=new Float32Array(n),blocked=new Float32Array(n)
  g.computeBoundingSphere()
  const {center,radius}=g.boundingSphere
  const px=(size-2)/radius*.5
  for(let s=0;s<views;s++){
    const y=(s+.5)/views*2-1,r=Math.sqrt(1-y*y)
    const view=new Vector3(Math.cos(s*golden)*r,y,Math.sin(s*golden)*r)
    const right=new Vector3(view.z,0,-view.x).normalize()
    const up=view.clone().cross(right)
    const v=new Vector3()
    buffer.fill(-Infinity)
    for(let i=0;i<p.length;i+=3){
      v.fromArray(p,i).sub(center)
      xyz[i]=right.dot(v)*px+size/2
      xyz[i+1]=up.dot(v)*px+size/2
      xyz[i+2]=view.dot(v)
    }
    for(let t=0;t<idx.length;t+=3){
      const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3
      const ax=xyz[a],ay=xyz[a+1],az=xyz[a+2]
      const bx=xyz[b]-ax,by=xyz[b+1]-ay,bz=xyz[b+2]-az
      const cx=xyz[c]-ax,cy=xyz[c+1]-ay,cz=xyz[c+2]-az
      const det=bx*cy-cx*by
      if(Math.abs(det)<1e-6)continue
      const x0=Math.ceil(ax+Math.min(0,bx,cx)),x1=ax+Math.max(0,bx,cx)
      const y0=Math.ceil(ay+Math.min(0,by,cy)),y1=ay+Math.max(0,by,cy)
      for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
        const u=((i-ax)*cy-(j-ay)*cx)/det
        const w=((j-ay)*bx-(i-ax)*by)/det
        if(u>=0&&w>=0&&u+w<=1){
          const z=az+u*bz+w*cz
          const key=j*size+i
          if(z>buffer[key])buffer[key]=z
        }
      }
    }
    for(let i=0;i<n;i++){
      const dot=view.dot(v.fromBufferAttribute(normal,i))
      if(dot<=0)continue
      weight[i]+=dot
      const j=3*i
      const pixel=Math.round(xyz[j])+size*Math.round(xyz[j+1])
      const dz=buffer[pixel]-xyz[j+2]
      if(dz>bias/Math.max(.3,dot))blocked[i]+=dot*Math.max(0,1-dz/distance)
    }
  }
  // One-ring filter suppresses sampling noise without blurring nearby lips.
  const mean=new Float32Array(n),counts=new Float32Array(n)
  const occlusion=blocked.map((b,i)=>weight[i]?b/weight[i]:0)
  for(let t=0;t<idx.length;t+=3){
    if(idx[t]>=n)continue
    for(let i=0;i<3;i++){
      const a=idx[t+i]
      mean[a]+=occlusion[idx[t+(i+1)%3]]+occlusion[idx[t+(i+2)%3]]
      counts[a]+=2
    }
  }
  const bytes=Buffer.alloc(n)
  for(let i=0;i<n;i++){
    const value=counts[i]?mean[i]/counts[i]:occlusion[i]
    bytes[i]=Math.round(255*(1-amount*(value*.65+occlusion[i]*.35)))
  }
  return bytes.toString('base64')
}
const result={}
for(const name of Object.keys(faces)){
  result[name]=[true,false].map(near=>bake(patientHead(name,near)))
  console.log(name,'baked')
}
await writeFile(target,JSON.stringify(result,null,2)+'\n')
