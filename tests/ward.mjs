import assert from 'node:assert/strict'
import {Vector3,Box3} from 'three'
import {restingArms,settleQuilt,fit,patientPhase} from '../src/tour/bedPose.js'
import {bedArms} from '../src/tour/bedArms.js'
import {quilt,linen,beds} from '../src/bedding.js'
import {repose} from '../src/film/rest.js'
import {likeness} from '../src/film/likeness.js'
import men from '../src/film/heads.json' with {type:'json'}
import women from '../src/film/women.json' with {type:'json'}

// Sample the actual triangles under the fingers, including seams and
// breathing. The analytical quilt profile alone omits the turned-down hem.
function heights(surface,breath){
  const p=surface.attributes.position,indices=surface.index.array
  const cell=.024,grid=new Map()
  const key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell)
  const points=Array.from({length:p.count},(_,i)=>{
    const v=new Vector3().fromBufferAttribute(p,i)
    v.y+=surface.morphLift[i*3+1]*breath
    return v
  })
  for(let i=0;i<indices.length;i+=3){
    const triangle=[points[indices[i]],points[indices[i+1]],points[indices[i+2]]]
    const bb=new Box3().setFromPoints(triangle)
    for(let x=bb.min.x;x<bb.max.x+cell;x+=cell)for(let z=bb.min.z;z<bb.max.z+cell;z+=cell){
      const bin=key(x,z)
      if(!grid.has(bin))grid.set(bin,[])
      grid.get(bin).push(triangle)
    }
  }
  return p=>{
    let y=-Infinity
    for(const [a,b,c] of grid.get(key(p.x,p.z))??[]){
      const det=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z)
      if(Math.abs(det)<1e-10)continue
      const u=((b.z-c.z)*(p.x-c.x)+(c.x-b.x)*(p.z-c.z))/det
      const v=((c.z-a.z)*(p.x-c.x)+(a.x-c.x)*(p.z-c.z))/det
      if(u>=0&&v>=0&&u+v<=1)y=Math.max(y,u*a.y+v*b.y+(1-u-v)*c.y)
    }
    return y
  }
}

const limits={upper:[.25,.34],forearm:[.22,.31],clearance:.003,penetration:.0001}
let largestGap=0
for(let id=0;id<=beds.length;id++){
  const spec=id===beds.length?linen.board:linen.bed
  const phase=patientPhase(id)
  const poses=restingArms(spec,id,phase),cover=quilt(spec,phase)
  settleQuilt(cover,poses)
  const {hands,sleeves}=bedArms(poses,0xffffff,phase,id)
  for(const g of [hands,sleeves,cover]){
    for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite))
    assert(g.index.array.every(i=>i<g.attributes.position.count))
  }
  for(const {shoulder,elbow,wrist,path,forward} of poses){
    const upper=shoulder.distanceTo(elbow),forearm=elbow.distanceTo(wrist)
    assert(upper>=limits.upper[0]&&upper<=limits.upper[1])
    assert(forearm>=limits.forearm[0]&&forearm<=limits.forearm[1])
    assert(path.getPointAt(1).distanceTo(wrist)<1e-6)
    assert(path.getTangentAt(1).dot(forward)>.999)
  }
  const p=hands.attributes.position
  for(const breath of [0,1]){
    const height=heights(cover,breath)
    for(const [index,pose] of poses.entries()){
      const v=new Vector3(),pads=Array(5).fill(Infinity)
      for(let i=index*p.count/poses.length;i<(index+1)*p.count/poses.length;i++){
        v.fromBufferAttribute(p,i)
        const dist=v.y+fit.breath*breath-height(v)
        assert(dist>=-limits.penetration,'Hand intersects quilt on patient '+id)
        v.sub(pose.wrist)
        const s=v.dot(pose.forward),w=v.dot(pose.across)
        if(s>.095&&w>.047)pads[4]=Math.min(pads[4],dist)
        if(s>.125){
          const finger=Math.round(w/.024+1.5)
          if(finger>=0&&finger<4)pads[finger]=Math.min(pads[finger],dist)
        }
      }
      largestGap=Math.max(largestGap,...pads)
      assert(largestGap<limits.clearance,'Floating fingertip on patient '+id)
    }
  }
}

for(const style of [{face:'woman',female:true},{face:'senior',female:true,age:'old'},{face:'worker'}]){
  const raw=(style.female?women:men)[style.age??'young']
  const shape=likeness(style,raw)
  const base=[]
  for(let j=0;j<raw.position.length;j+=3){
    const xyz=raw.position.slice(j,j+3)
    const [x,y,z]=repose(...xyz,raw.eye,shape)
    assert([x,y,z].every(Number.isFinite))
    if(y<-.165)base.push(x)
    if(xyz[1]<-.065&&xyz[2]>.065)assert.deepEqual([x,y,z],xyz,'Chin must not stretch with neck')
  }
  const width=Math.max(...base)-Math.min(...base)
  assert(width>.09&&width<.17,'Neck should reach the collar without pinching')
}
console.log('Ward:',(beds.length+1)*2,'hands, both breathing extremes. Max finger pad gap',
  (largestGap*1000).toFixed(2),'mm. Neck and chin OK.')
