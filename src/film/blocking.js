import * as T from 'three'
import {frameAt,shots,ramp,mix,randomSeries,events,tau} from './score.js'
import {shoreBeat} from './echo.js'
import {ground} from './places.js'
const pi=Math.PI
const rnd=randomSeries()
const lanes=[0,-5.44]
const rows=Array.from({length:144},(_,id)=>{
  const col=id%24
  const row=Math.floor(id/24)
  const x=(col-12)*1.36+(row%2)*.61+(rnd()-.5)*.16
  const z=-row-1+(rnd()-.5)*.17
  const offset=rnd()
  const lane=lanes.find(axis=>Math.abs(x-axis)<.8)
  const first=lane!==undefined&&!row
  return {x:first?lane:x,z:first?-1:z,id,offset,clear:lane!==undefined&&row>0,
    direction:rnd()>.5?1:-1,yaw:first?0:(rnd()-.5)*.57,
    wait:events.sit+rnd()*2.65,impact:events.attack+.143+rnd()*2.39,pace:.48+rnd()*.63}
}).filter(p=>!p.clear&&(p.x<6.54||p.x>8.79))

function room(t){
  const leave=ramp(10.3,12.43,t)
  const advance=ramp(5.21,8.02,t)
  return [
    {id:0,x:-.155-.37*leave,z:mix(-4.12,-1.52,advance)-leave*3.25,
      military:true,yaw:.23-.51*ramp(7.6,9.8,t)+ramp(10.23,11.25,t)*pi,
      walk:Math.sin(advance*pi)+Math.sin(leave*pi),wave:ramp(7.63,8.43,t)-ramp(9.54,10.21,t)},
    ...[0,1].map(i=>{
      const f=ramp(11.04+i*.86,14.73+i*.81,t)
      return {id:5+i,x:mix(i?.87:-.94,i?.36:-.39,f),z:mix(i?1.11:.546,-3.62,f),
        yaw:pi+(i?.21:-.249)*(1-f),walk:Math.sin(f*pi),
        look:(i?-1:1)*.54*(ramp(8.22,9,t)-ramp(10.09,10.8,t))}
    })
  ]
}
function march(t){
  const x=-7+(t-14)*1.075
  return Array.from({length:18},(_,id)=>{
    const patrol=id>=14
    const z=patrol?((id%2===0)?-1.84:1.77):(id%2===0?.551:-.561)
    const dx=patrol?[1.39,-1.42,-6.4,-8.35][id-14]:-Math.floor(id/2)*1.41
    return {id,military:patrol,x:x+dx+.05*Math.sin(id*2.4),z:z+.062*Math.cos(id*5.8),yaw:pi/2,
      look:patrol?-.61*Math.sign(z):.16*Math.cos(id),walk:.95}
  })
}

export function bank(t){
  const all=[]
  for(const member of rows){
    const {x,z,id,wait,offset,impact,pace,direction}=member
    const down=ramp(impact,impact+pace,t)
    const sit=ramp(wait,wait+1.6,t)
    const turn=.36*Math.sin(id*7)*ramp(29.2,31.46,t)
    const arrival=member.id%4===0 ?Math.max(0,wait-22.8)*.175*(1-ramp(21.67,wait,t)):0
    all.push({id,x:x-arrival,z,floor:ground(z),yaw:member.yaw,
      walk:arrival>0?.54:0,sit,down,direction,bind:ramp(events.tie+offset,events.tie+offset+1.21,t),
      look:(turn+.17*Math.cos(t*.86+id*.27))*(1-down)})
  }
  for(let i=0;i<8;i++){
    const x=(i-4)*4+.3
    const z=-7.31
    all.push({id:i,x,z,military:true,beat:shoreBeat(t,i),floor:ground(z),yaw:.14*Math.sin(i*4.57),
      wave:i%2===0?ramp(22.5,23,t)-ramp(24.3,25.1,t):0,
      look:.37*Math.sin(t+i*3),bend:(.13+.036*Math.cos(i*4))*(ramp(36.7,38.02,t)-ramp(42.31,43.75,t))})
  }
  for(const s of lanes.keys()){
    const f=ramp(27,30.65,t)
    const depart=ramp(33.9,36.96,t)
    const x=lanes[s]+.11
    const z=mix(-6.82,-1.75,f)-5.27*depart
    const bend=ramp(30.4,31.53,t)-ramp(32.62,33.47,t)
    all.push({id:s,x,z,stowed:true,yaw:-.19+pi*ramp(33.34,34.02,t),
      military:true,walk:Math.sin(f*pi)+Math.sin(depart*pi),floor:ground(z),bend:1.12*bend})
  }
  return all
}

const cameraShots={
  intro:[[-4.2,3.51,-.14],[-2.13,2.54,-.2],[6.48,1.28,12],[7.3,1.11,12],35],
  room:[[-.12,1.52,3.38],[.15,1.56,2.97],[-.29,1.33,-1.58],[-.36,1.38,-1.58],35],
  road:[[-4.43,1.36,4.32],[2.49,1.54,3.43],[-7.77,1.09,.02],[-.84,1.34,.08],28],
  quay:[[-11,4.23,-8.65],[-7.3,3.51,-8.37],[1.3,1.3,.68],[1.7,1.1,.19],39],
  bound:[[1.57,1.38,-2.41],[1.75,1.24,-1.98],[0,.85,-1.44],[0,.78,-1.42],46],
  bank:[[-8.1,3.63,5.2],[-9.8,5.45,6.6],[-2,1.09,-3.3],[-2,.94,-3.3],36],
  smoke:[[-5.13,1.2,10.88],[-3.24,.73,12.98],[1.64,1.45,-1.64],[2.32,1.43,-.74],29],
  water:[[1.19,.44,4.28],[1.61,.32,4.05],[0,-.03,5.72],[.52,.026,5.89],23]
}
function cameraAt(id,k,camera){
  const [a,b,c,d,fov]=cameraShots[id]
  camera.position.fromArray(a).lerp(new T.Vector3(...b),k)
  camera.userData.aim=new T.Vector3(...c).lerp(new T.Vector3(...d),k)
  camera.lookAt(camera.userData.aim)
  camera.fov=fov
  camera.updateProjectionMatrix()
}
export function cue(t,camera){
  const i=frameAt(t),shot=shots[i],id=shot.id
  if(id==='end')return {id}
  const f=(t-shot.time)/(shots[i+1].time-shot.time)
  cameraAt(id,f,camera)
  if(id==='room')return {id,place:'room',list:room(t)}
  if(id==='road')return {id,place:'street',list:march(t)}
  return {id,place:'wharf',list:['intro','water'].includes(id)?[]:bank(t)}
}
