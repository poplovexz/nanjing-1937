import story from './story.json' with {type:'json'}
import lengths from './lengths.json' with {type:'json'}
import {mix,ramp} from '../film/score.js'
import {heightAt,city} from './terrain.js'
export const stops=story
export const route=[],lines=[]
let start=0
for(const stop of stops){
  stop.start=start
  stop.end=start+stop.duration
  const {entry,focus}=stop
  for(const [t,...p] of [[0,...entry,...focus],...stop.keys])route.push([start+t,...p])
  for(const [t,role,words,actor] of stop.lines){
    lines.push({time:start+t,role,words,actor,id:stop.id,length:lengths.walk[lines.length]})
  }
  start=stop.end
}
export const duration=start
export const storyAt=t=>stops.findLast(s=>s.start<=t)??stops[0]
export const local=(id,t)=>{
  const record=stops.find(s=>s.id===id)
  return Math.max(0,Math.min(t-record.start,record.duration))
}
export function speech(t){
  const line=lines.findLast(l=>l.time<=t)
  return line&&t-line.time<line.length?line:null
}
export function path(t){
  const i=Math.min(route.length-2,Math.max(0,route.findLastIndex(k=>k[0]<=t)))
  const a=route[i],b=route[i+1]
  const f=(t-a[0])/(b[0]-a[0])
  const eased=.64*f+.36*ramp(0,1,f)
  const x=mix(a[1],b[1],eased),z=mix(a[2],b[2],eased)
  function gaze([,x,z,tx,tz,ty]){
    const y=heightAt(x,z)+city.eye
    return [Math.atan2(tx-x,z-tz),Math.atan2(ty-y,Math.hypot(tx-x,tz-z))]
  }
  const [h,v]=gaze(a),[u,w]=gaze(b)
  const yaw=h+Math.atan2(Math.sin(u-h),Math.cos(u-h))*ramp(0,1,f)
  const pitch=mix(v,w,ramp(0,1,f))
  return {x,z,yaw,pitch}
}
export function onFoot(x,z){
  const nearest=stops.findLast(s=>z<=s.entry[1]+.25&&Math.abs(x-s.entry[0])<6.1)
  const direct=stops.find(s=>Math.hypot(x-s.point[0],z-s.point[1])<9.7)
  if(z<city.gate&&x<-20)return stops.at(-1)
  if(z<city.gate)return stops.at(-2)
  return direct??nearest
}
export function clock(t){
  return [Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':')
}
