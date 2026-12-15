import {qinhuai as q,temple} from '../landmarks/qinhuai.js'
import {suiyuan as s} from '../landmarks/suiyuan.js'
import {city} from './terrain.js'
import {stops} from './route.js'

const {point:[cx,cz]}=stops.find(item=>item.id==='college')
export const campusPlot={west:cx+s.main.z-s.centre.depth,east:cx+s.wings.z+s.wings.width/2,
  half:s.wings.offset+s.wings.depth*.5,axis:cz}
export const onCampus=(x,z)=>x>=campusPlot.west&&x<cx+10&&Math.abs(z-cz)<campusPlot.half
export const inTemple=(x,z)=>x>q.west&&x<q.east&&z>=q.hall-6&&z<q.opposite+2
export const riverLayer=2
export function plot(x,low,high){
  const mid=(low+high)/2
  if(inTemple(x,mid)||onCampus(x,mid))return null
  if(x<cx&&x>=campusPlot.west){
    const span=campusPlot.half+3.68
    if(high>cz-span&&high<cz)high=cz-span
    if(low<cz+span&&low>cz)low=cz+span
  }
  return [low,high]
}
export function drawCityGround(ground){
  const pad=(x0,x1,z0,z1)=>ground.panel('earth',[(x0+x1)/2,-.268,(z0+z1)/2],[x1-x0,.44,z1-z0])
  const edge=195,far=135
  pad(-edge,edge,city.edge,q.bank)
  pad(-edge,edge,q.opposite,far)
  pad(-edge,q.west,q.bank,q.opposite)
  pad(q.east,edge,q.bank,q.opposite)
  for(const a of [-1,1])for(const x of [17,31,46,61,75]){
    const end=a<0?115:x<q.east?q.bank:114
    const start=a<0?-51:-68
    ground.panel('paving',[a*x,-.129,(end+start)/2],[6,.193,end-start])
  }
}
export function buildTemple(kit,store,solid){
  const k=kit(city.seed)
  temple(k,solid)
  const group=store(k,'夫子庙 · 秦淮泮池与天下文枢坊')
  group.traverse(m=>m.layers.enable(riverLayer))
  return group
}

// The two east-west lanes turn along the periphery of the campus.
export function laneZ(x,z){
  if(z>q.gate&&z<q.bank){
    const turn=Math.max(0,Math.min(1,(13-Math.abs(x-q.axis))/5))
    return z+(q.bank-2.64+(z-q.arch-1)*.47-z)*turn
  }
  const a=Math.abs(z-cz)
  if(a>campusPlot.half||x>cx||x<campusPlot.west-6)return z
  const blend=Math.max(0,Math.min(1,(cx-x)/5,(x-campusPlot.west+6)/6))
  return z+Math.sign(z-cz)*(campusPlot.half+1.8-a+(a-13)*.39)*blend
}
