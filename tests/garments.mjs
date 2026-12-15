import assert from 'node:assert/strict'
import * as T from 'three'
import {armLength,sleeves,fitSleeve} from '../src/film/sleeves.js'
import {smock,smockPose} from '../src/film/smock.js'
import {weaveMap} from '../src/film/weave.js'
import {limb} from '../src/film/trouser.js'
import {gown} from '../src/tour/gown.js'
import {bending} from '../src/tour/sleeve.js'
import {linen} from '../src/bedding.js'
import {viewpoints} from '../src/walk/viewpoints.js'

function validate(g){
  const count=g.attributes.position.count
  for(const a of [...Object.values(g.attributes),...Object.values(g.morphAttributes).flat()]){
    assert.equal(a.count,count)
    assert(a.array.every(Number.isFinite))
  }
  assert(g.index.array.every(i=>i<count))
  return g
}
const geometry=validate(sleeves())
const uniform=validate(smock())
for(const item of ['arm','forearm','thigh','calf'])validate(limb(item))
for(const spec of Object.values(linen))validate(gown(spec,0xffffff,0))
const p=geometry.attributes.position,targets=geometry.morphAttributes.position
// The first ring sits at the hand. Its centre should follow the actual
// wrist even between two bend shapes and when the arm has to reach farther.
let ring=1
while(ring<p.count&&p.getY(ring)===p.getY(0))ring++
assert(ring>4&&ring<p.count)
const elbow=new T.Vector3(.1,.34,.13)
const shoulder=elbow.clone().addScaledVector(new T.Vector3(1,3,1).normalize(),armLength.upper)
let maxError=0
for(const sign of [-1,1])for(let i=0;i<=32;i++){
  const angle=2.86*i/32
  const up=shoulder.clone().sub(elbow).normalize()
  const axis=new T.Vector3(0,1,-3).normalize()
  const wrist=elbow.clone().addScaledVector(up.applyAxisAngle(axis,sign*angle),-armLength.lower*(1+.09*Math.sin(i)))
  const {rotation,morphTargetInfluences:weights}=fitSleeve(shoulder,elbow,wrist)
  assert.equal(weights.length,targets.length)
  const center=new T.Vector3()
  for(let j=0;j<ring;j++){
    const point=new T.Vector3().fromBufferAttribute(p,j)
    targets.forEach((a,k)=>point.addScaledVector(new T.Vector3().fromBufferAttribute(a,j),weights[k]))
    center.add(point.applyMatrix4(rotation))
  }
  maxError=Math.max(maxError,center.divideScalar(ring).distanceTo(wrist))
}
assert(maxError<.001,'Cuff detached from wrist')
const cloth=weaveMap()
assert.equal(cloth, weaveMap())
assert(cloth.generateMipmaps&&cloth.wrapS===T.RepeatWrapping&&cloth.wrapT===T.RepeatWrapping)
const value=smockPose(.39,1).morphTargetInfluences
assert.equal(uniform.morphAttributes.position.length,value.length)
const g=uniform.attributes.position
for(let i=0;i<g.count;i++){
  if(g.getY(i)>.2)for(const target of uniform.morphAttributes.position){
    assert(new T.Vector3().fromBufferAttribute(target,i).length()<1e-6,'Collar is moving with skirt')
  }
}
const straight=new T.LineCurve3(elbow,shoulder)
const b=bending(straight.computeFrenetFrames(24,false),straight.getLength())
assert(Math.abs(b(12,.3,.05))<1e-7)
const orbit=viewpoints.find(v=>v.id==='gown').orbit
assert(orbit.subject!==viewpoints.find(v=>v.id==='face').orbit.subject)
console.log('Garments OK. Maximum cuff centre error (mm)',(maxError*1000).toFixed(3))
