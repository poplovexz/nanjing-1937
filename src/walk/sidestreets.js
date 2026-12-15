import {ramp,mix} from '../film/score.js'
const pi=Math.PI
const step=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)))
const moving=(t,a,b)=>ramp(a,a+.48,t)*ramp(b,b-.48,t)
const pulse=(t,a,b)=>Math.sin(ramp(a,b,t)*pi)
import {raid,rob,arson,sack,roundup} from './actions.js'
import {response} from '../film/echo.js'
import {streetBeats} from './beats.js'
import {scenes} from './incidents.js'
function attack(t,sign){
  const people=[]
  for(let i=0;i<3;i++){
    const arrival=step(t,.2,3.78)
    const back=i===2?step(t,4.3,11.4):0
    const moment=streetBeats.attack[i]
    const collapse=moment===undefined?0:ramp(moment+.12,moment+1.1+i*.32,t)
    people.push({id:i+13,x:(i-1)*1.31,z:sign*(3.35+i*.49-3.57*arrival+7*back),
      yaw:(sign>0?pi:0)+pi*(i===2?ramp(3.78,4.81,t):0),walk:moving(t,0,3.88)+(i===2?moving(t,4.31,11.6):0),
      fall:collapse,flinch:moment===undefined?0:pulse(t,moment,moment+.64),kneel:.41*pulse(t,3.8,5.69),shield:pulse(t,2.3,5.2),direction:i?1:-1})
    people.push({id:i+4,x:(i-1)*1.53,z:sign*(-4.37+2.71*arrival+.21*i),
      yaw:sign>0?0:pi,military:true,walk:moving(t,.26,3.92),beat:moment===undefined?undefined:response(t,[moment])})
  }
  return people
}
function search(t,sign){
  const people=[]
  for(let i=0;i<6;i++){
    const d=i*.36
    people.push({id:i+52,x:(i%2?.52:-.52)*(2.81-1.81*ramp(d,d+3.35,t)),
      z:sign*(Math.floor(i/2)*1.32-7.81*step(t,4.62,11.99)),
      yaw:(sign>0?pi:0)+(i%2?-1:1)*1.42*ramp(d+3,d,t),bind:ramp(2.3+d,3.92+d,t),
      walk:moving(t,d,d+3)+moving(t,4.62,12),look:.39*Math.cos(i+t)})
  }
  for(const i of [-1,1]){
    people.push({id:10+i,military:true,x:i*1.6,z:sign*(2.42-7.62*step(t,4.57,11.95)),
      yaw:(sign>0?pi:0)+i*ramp(4.8,3.6,t),wave:pulse(t,.6,4.23),walk:moving(t,4.57,12)})
    people.push({id:13+i,female:true,x:i*2.26,z:sign*4.74,yaw:sign>0?pi:0,plead:pulse(t,3,10),elder:i===1})
  }
  return people
}
function flight(t,sign){
  return Array.from({length:9},(_,i)=>{
    const guard=i<2,side=i%2?-1:1
    const escape=step(t,i*.36,10+i*.32)
    return {id:i+26,military:guard,parcel:i%4!==2,female:!guard&&i%2===1,
      x:side*(guard?1.99:.67),z:sign*(i*.83-6+escape*(guard?5:10)),
      yaw:(sign>0?0:pi)+.6*side*ramp(2,.2,t),walk:moving(t,i*.36,10+i*.32),bend:guard?.34*pulse(t,0,2.3):.13}
  })
}
const actions={attack,search,flight,raid,rob,arson,sack,roundup}
export function sideActors(elapsed,eye,above){
  const rows=[]
  for(const s of scenes){
    if(!above&&Math.hypot(s.x-eye.x,s.z-eye.z)>70)continue
    const time=elapsed.get(s)??0
    const phase=s.index*3
    for(const p of actions[s.kind](time,s.sign)){
      p.id+=phase
      p.x+=s.x;p.z+=s.z
      p.clock=time
      p.strideTime??=time
      rows.push(p)
    }
  }
  return rows
}
