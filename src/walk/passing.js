import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {laneZ} from './districts.js'
import {city} from './terrain.js'
import {incidentConfig} from './incidents.js'
import {randomSeries} from '../film/score.js'

const flow={
  span:city.walls[1]-city.walls[0]+26,
  pace:{escape:1.37,detained:.94},
  // Lane, direction, starting offset, column size, group type.
  groups:[
    [0,-1,-17,8,'escape'],[0,1,-65,13,'detained'],[0,-1,57,6,'escape'],
    [1,1,32,11,'detained'],[1,-1,61,7,'escape'],
    [2,-1,25,14,'detained'],[2,-1,-39,11,'detained'],[2,1,-41,5,'escape'],
    [3,1,13,7,'escape'],[3,-1,51,15,'detained'],[3,1,-54,9,'escape'],
    [4,1,-6,13,'detained'],[4,-1,-43,6,'escape'],[4,1,68,11,'detained']
  ]
}
const rng=randomSeries(city.seed)
const passers=flow.groups.flatMap(([lane,sign,offset,count,type],index)=>{
  const bound=type==='detained'
  const speed=flow.pace[type]
  const spread=bound?.07:.36
  const axis=incidentConfig.crossStreets[lane]
  return Array.from({length:count},(_,i)=>{
    const id=index*count+i
    const guard=bound&&(i===0||i===count-1||i===Math.round(count/2))
    const z=axis+sign*1.32+(guard?1.01:(i%2?.44:-.45))+spread*(rng()-.5)
    return {id,sign,speed,z,military:guard,bind:bound&&!guard?1:0,walk:bound?.94:1.15,
      x0:offset-sign*(Math.floor(i/2)*1.38+(rng()-.5)*spread),
      yaw:sign*Math.PI/2,parcel:!bound&&rng()>.57,female:!bound&&rng()>.45,
      bend:guard?0:.079+rng()*.092,look:sign*(rng()-.5)*.57}
  })
})
export function passBy(time,include){
  for(const p of passers){
    const phase=p.id*2.1+time
    const x=T.MathUtils.euclideanModulo(p.x0+p.speed*time*p.sign+flow.span/2,flow.span)-flow.span/2
    if(Math.abs(x)>city.walls[1]+2)continue
    include({...p,x,z:laneZ(x,p.z)+Math.sin(phase*.59)*.081,clock:time,strideTime:time*p.speed,
      look:p.look+.3*Math.sin(phase*.78)})
  }
}

// Distant pedestrians keep a recognizable head, coat and two legs, including in the overview.
export function distantCrowd(scene){
  const pieces=[]
  function piece(y,x,w,h,d,shade){
    const g=new T.SphereGeometry(1,7,5).scale(w,h,d).translate(x,y,0)
    const colors=new Float32Array(g.getAttribute('position').count*3)
    for(let n=0;n<colors.length;n+=3)colors.set(shade,n)
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    pieces.push(g)
  }
  piece(.803,0,.112,.15,.118,[1.53,1.17,.96])
  piece(.903,0,.126,.073,.134,[.32,.3,.28])
  piece(.381,0,.248,.418,.167,[1,1,1])
  for(const d of [-1,1]){
    piece(-.323,d*.107,.096,.425,.111,[.71,.7,.71])
    piece(.336,d*.239,.078,.321,.094,[.78,.8,.79])
  }
  const mesh=new T.InstancedMesh(mergeGeometries(pieces),new T.MeshLambertMaterial({vertexColors:true}),city.crowdLimit)
  for(const g of pieces)g.dispose()
  mesh.frustumCulled=false
  scene.add(mesh)
  return mesh
}
