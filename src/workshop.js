import * as T from 'three'
import {bedParts} from './bedding.js'
import {saplings} from './winter.js'

// Timber, plaster, lane surfaces, fabrics and weathered tile for the spatial studies.
export const ink = {
  base:0x392e29, trim:0xbd945d, ground:0x9c8b76, paving:0xab9f8d, earth:0x876644,
  wall:0xdac7a9, stone:0x908170, soot:0x3b3531, rail:0x675443,
  wood:0x765136, pine:0x916c48, tile:0x524f4d, glass:0x455056,
  paper:0xe9dcc0, linen:0xb7a38b, iron:0x484341, water:0x698586, ripple:0x9eb2ae,
  coat:[0x54473e,0x505967,0x66625c,0x5b5043,0x746855,0x383e45],
  skin:0xb0825d, hair:0x302722, bag:0xc0a47f, ochre:0xa56d45
}
export const pi=Math.PI
const up = new T.Vector3(0,1,0)
const unit = new T.Vector3(1,1,1)
const shape = {
  ...saplings,...bedParts,
  block:()=>new T.BoxGeometry(),
  round:()=>new T.SphereGeometry(1,10,7),
  rough:()=>new T.DodecahedronGeometry(1),
  rod:()=>new T.CylinderGeometry(1,1,1,8),
  ring:()=>new T.TorusGeometry(1,.065,6,28),
  coat:()=>new T.CylinderGeometry(.8,1,1,12),
  rim:()=>new T.CylinderGeometry(1,.6,1,14)
}
const vector = p => new T.Vector3(...p)

export function workshop(seed){
  const random=()=>T.MathUtils.seededRandom(seed=seed*16807%2147483647)
  const between=(a,b)=>a+(b-a)*random()
  const pick=items=>items[Math.floor(random()*items.length)]
  const bins=new Map(),custom=new Map()
  let local = new T.Matrix4()
  const quaternion = r=>r.isQuaternion?r:new T.Quaternion().setFromEuler(new T.Euler(...r))
  const matrix=(p,r=[0,0,0],s=unit)=>new T.Matrix4().compose(vector(p),quaternion(r),s)
  function pivot(p,y,draw,scale=1){
    const old=local
    local=old.clone().multiply(matrix(p,[0,y,0],unit.clone().multiplyScalar(scale)))
    draw()
    local=old
  }
  function add(type,col,p,d,r){
    if(!bins.has(type)) bins.set(type,[])
    bins.get(type).push([local.clone().multiply(matrix(p,r,vector(d))),new T.Color(col)])
  }
  function beam(c,a,b,r,square=false){
    const dir=vector(b).sub(vector(a))
    const center=vector(a).lerp(vector(b),.5)
    const len=dir.length()
    if(!len) return
    const q=new T.Quaternion().setFromUnitVectors(up,dir.normalize())
    add(square?'block':'rod',c,center.toArray(),[r,len,r],q)
  }
  function finish(name,materials={}){
    const root=new T.Group()
    root.name=name
    for(const [type,parts] of bins){
      const geo=custom.get(type)??(shape[type]??shape.block)()
      const material=materials[type]??new T.MeshStandardMaterial({roughness:.91,vertexColors:geo.hasAttribute('color')})
      const mesh=new T.InstancedMesh(geo,material,parts.length)
      mesh.name=type
      parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m); mesh.setColorAt(i,c)})
      mesh.castShadow=mesh.receiveShadow=true
      mesh.computeBoundingSphere()
      root.add(mesh)
    }
    return root
  }
  function geometry(type,create){
    if(!custom.has(type))custom.set(type,create())
    return type
  }
  const draw=type=>(...args)=>add(type,...args)
  return {pivot,geometry,add,beam,box:draw('block'),ball:draw('round'),stone:draw('rough'),random,between,pick,finish}
}
