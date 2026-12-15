import assert from 'node:assert/strict'
import {Vector3,Box3} from 'three'
import {restingArms,settleQuilt,fit,patientPhase} from '../src/tour/bedPose.js'
import {bedArms} from '../src/tour/bedArms.js'
import {quilt,linen,beds} from '../src/bedding.js'
import {repose} from '../src/film/rest.js'
import {register,faces,atlasSize} from '../src/film/restAtlas.js'
import {patientHead} from '../src/film/restFace.js'
import visibility from '../src/film/ward-occlusion.json' with {type:'json'}
import sharp from 'sharp'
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

const limits={upper:[.25,.34],forearm:[.22,.31],clearance:.002,penetration:.0001,
  turn:Math.PI/10,fabricCompression:.007}
let largestGap=0,largestTurn=0
for(let id=0;id<=beds.length;id++){
  const spec=id===beds.length?linen.board:linen.bed
  const phase=patientPhase(id)
  const poses=restingArms(spec,id,phase),cover=quilt(spec,phase)
  settleQuilt(cover,poses)
  const {hands,sleeves,contacts}=bedArms(poses,0xffffff,phase,id)
  for(const g of [hands,sleeves,cover]){
    for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite))
    assert(g.index.array.every(i=>i<g.attributes.position.count))
  }
  for(const {shoulder,elbow,wrist,path,forward} of poses){
    const upper=shoulder.distanceTo(elbow),forearm=elbow.distanceTo(wrist)
    assert(upper>=limits.upper[0]&&upper<=limits.upper[1])
    assert(forearm>=limits.forearm[0]&&forearm<=limits.forearm[1])
    const turn=forward.angleTo(wrist.clone().sub(elbow))
    largestTurn=Math.max(largestTurn,turn)
    assert(turn<limits.turn,'Abrupt wrist angle on patient '+id)
    assert(path.getPointAt(1).distanceTo(wrist)<1e-6)
    assert(path.getTangentAt(1).dot(forward)>.999)
  }
  const p=hands.attributes.position
  assert.equal(contacts.at(-1).end,p.count)
  const bounds=contacts.map(({start,end,pads},i)=>{
    assert.equal(pads.length,5)
    assert(pads.every(([a,b])=>a>=start&&a<b&&b<=end))
    const {wrist,plane,across,side,at}=poses[i]
    assert(plane.z<0&&plane.x*side<0,'Hand points away from the body')
    assert(across.z>0,'Thumb faces the feet')
    assert(at(0,0,fit.wristHeight).distanceTo(wrist)<1e-6)
    const box=new Box3()
    for(let j=start;j<end;j++)box.expandByPoint(new Vector3().fromBufferAttribute(p,j))
    return box
  })
  assert(!bounds[0].intersectsBox(bounds[1]),'Overlapping hands on patient '+id)
  for(const breath of [0,1]){
    const height=heights(cover,breath)
    const sleeve=sleeves.attributes.position,point=new Vector3()
    for(let i=0;i<sleeve.count;i++){
      point.fromBufferAttribute(sleeve,i)
      const gap=point.y+fit.breath*breath-height(point)
      assert(gap>=-limits.fabricCompression,'Quilt cuts through sleeve on patient '+id)
    }
    for(const {start,end,pads:regions} of contacts){
      const v=new Vector3(),pads=regions.map(()=>Infinity)
      for(let i=start;i<end;i++){
        v.fromBufferAttribute(p,i)
        const dist=v.y+fit.breath*breath-height(v)
        assert(dist>=-limits.penetration,'Hand intersects quilt on patient '+id)
        const digit=regions.findIndex(([a,b])=>i>=a&&i<b)
        if(digit!==-1)pads[digit]=Math.min(pads[digit],dist)
      }
      largestGap=Math.max(largestGap,...pads)
      assert(largestGap<limits.clearance,'Floating fingertip on patient '+id)
    }
  }
}

for(const file of ['resting-faces','resting-matron']){
  const {width,height}=await sharp('src/film/'+file+'.webp').metadata()
  assert.deepEqual([width,height],atlasSize)
}
for(const [name,style] of Object.entries(faces)){
  const raw=(style.female?women:men)[style.senior?'old':'young']
  const shape=register(style,raw.eye)
  const levels=[true,false].map((near,index)=>{
    const g=patientHead(name,near)
    const {portrait,likeness,position}=g.attributes
    for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite))
    assert(g.index.array.every(i=>i<position.count))
    const ao=Buffer.from(visibility[name][index],'base64')
    const breath=g.morphAttributes.position[0]
    assert.equal(breath.count,position.count)
    assert(breath.array.some(v=>v>0))
    assert(breath.array.every(v=>Math.abs(v)<.001))
    let last=0
    for(let i=0;i<portrait.count;i++){
      if(portrait.getZ(i)<=0)continue
      last=i
      assert.equal(portrait.getZ(i),style.sheet)
      if(likeness.getZ(i)>.001){
        const u=likeness.getX(i),v=likeness.getY(i)
        assert(u>=0&&u<=1&&v>=0&&v<=1)
        if(style.sheet===1){
          const [x,,y]=style.anchor
          assert.equal(u>.5,x>atlasSize[0]/2)
          assert.equal(v<.5,y>atlasSize[1]/2)
        }
      }
    }
    assert.equal(ao.length,last+1,'Run node scripts/film/bakeWard.mjs after editing the head mesh')
    assert(ao.some(x=>x<180))
    return g.index.count
  })
  assert(levels[0]>2*levels[1])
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
  (largestGap*1000).toFixed(2),'mm. Max wrist angle', (largestTurn*180/Math.PI).toFixed(1),'degrees. Neck and chin OK.')
