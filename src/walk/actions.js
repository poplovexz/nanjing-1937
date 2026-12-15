import {ramp,mix} from '../film/score.js'
import {incidentConfig as c} from './incidents.js'
import {response} from '../film/echo.js'
import {streetBeats} from './beats.js'
const pi=Math.PI,half=pi/2
const step=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)))
const moving=(t,a,b)=>ramp(a,a+.31,t)*ramp(b,b-.34,t)
const beat=(t,a,b)=>Math.sin(ramp(a,b,t)*pi)
const person=(id,x,z,yaw,state)=>({id,x,z,yaw,...state})
const soldier=(...args)=>({...person(...args),military:true})

export function raid(t,sign){
  const list=[]
  for(const i of [0,1]){
    const d=i*c.secondDelay,hit=streetBeats.raid[i],u=t-d
    const approach=step(u,0,1.93),catchUp=step(u,0,1.74)
    const turn=ramp(1.33,2.15,u)
    const recoil=ramp(hit+.06,hit+.51,t),fall=ramp(hit+.19,hit+1.26,t)
    const x=sign*(.4+i*.51),z=.16-i*2.18
    const side=i?sign:-sign
    const apart=step(u,4.21,10.2)
    list.push(person(56+i,x+side*(.37*(1-approach)-.46*recoil),z-1.96*(1-approach)+.16*fall,
      side*turn*half,{walk:moving(u,0,1.93),plead:beat(u,1.31,2.71),shield:beat(u,2.42,3.47),
        flinch:beat(t,hit,hit+.61),kneel:.71*beat(u,2.71,3.89),fall,direction:side,
        look:side*.41*beat(u,.8,2),winter:true}))
    list.push(soldier(i+4,x+side*(1.23+1.04*(1-catchUp)+.29*apart),
      z+.41*(1-catchUp)-6.25*apart,-side*half*(1+ramp(3.59,4.53,u)),
      {walk:moving(u,.01,1.74)+moving(u,4.21,10.2),beat:response(t,[hit]),
        look:side*.38*beat(t,hit+.44,hit+1.64)}))
  }
  const run=step(t,2.45,4.73),back=step(t,5.71,9.21)
  const crouch=ramp(9.2,10.53,t)
  list.push(person(31,sign*(1.8+.24*run-.27*back),-1.16+4.35*run-2.89*back,
    -sign*(.23+2.7*ramp(4.82,5.87,t)-1.4*ramp(8.65,9.81,t)),{
      female:true,walk:moving(t,2.45,4.73)+moving(t,5.71,9.21),look:sign*beat(t,3,5.68),
      strideTime:t*1.52,shield:beat(t,1.81,5.16),kneel:crouch,bend:crouch*.56,tend:crouch}))
  for(const i of [0,1]){
    const v=t-.53*i
    list.push(person(73+i,sign*(-1.78+2.99*i),-4.02-i*1.38+11.6*step(v,2.39,8.7),.05,
      {walk:moving(v,2.39,8.7),parcel:!!i,shield:i?0:beat(v,2.22,4.72),female:!i,
        bend:.122,look:sign*.87*beat(v,2.7,5.32),strideTime:v*1.69}))
  }
  return list
}

export function rob(t,sign){
  const near=step(t,.04,1.87),taken=ramp(2.24,2.64,t),push=beat(t,2.33,3.24)
  const leave=step(t,3.75,12.74),turn=ramp(3.04,4.24,t)
  const drop=ramp(2.73,3.62,t),reach=beat(t,3.18,7.85)
  return [
    person(41,sign*(.33+.56*drop),.17+.25*drop,-sign*half*(1+.37*turn),
      {parcel:t<2.45,hold:beat(t,1.97,2.78),flinch:push,kneel:drop,plead:reach,bend:.34*drop}),
    soldier(5,-sign*(.37+1.55*(1-near)-.24*push),.17-leave*9.63,sign*half*(1+turn),
      {walk:moving(t,.04,1.87)+moving(t,3.75,12.74),stowed:true,parcel:t>=2.45,hold:beat(t,1.54,2.61),bend:.18*push}),
    soldier(9,sign*(.36-1.02*taken),-1.47+1.04*near-leave*8.51,-sign*(1.21*taken+1.93*turn),
      {walk:moving(t,.16,1.98)+moving(t,3.75,12.74),lunge:push,wave:beat(t,1.63,3.17)}),
    person(63,sign*(1.45-.47*turn),1.93-.68*near,sign*(-2.76+.22*turn),{
      female:true,elder:true,shield:beat(t,1.45,3.98),kneel:ramp(4,6,t),walk:moving(t,.33,1.88),
      bend:.4*turn,tend:ramp(5.5,7,t)}),
    person(60,-sign*1.58,-2.61+10.72*step(t,2.4,9.5),0,{female:true,walk:moving(t,2.4,9.5),
      strideTime:t*1.5,parcel:true,look:sign*.62*beat(t,2,6)})]
}

export function flameFront(t,sign){
  const entry=step(t,.09,c.approach)
  const lower=beat(t,c.approach-.44,c.ignition+.46)
  return [sign*(-.57+1.96*entry),1.29-.27*lower,-.07+.11*entry]
}
export function arson(t,sign){
  const a=c.approach,b=c.ignition
  const entry=step(t,.09,a),retreat=step(t,b+.57,b+6.35)
  const turn=ramp(b+.03,b+1.04,t)
  const list=[
    soldier(7,sign*(-.97+1.99*entry-1.68*retreat),-.14+.11*entry-5.66*retreat,sign*(1.34+2.01*turn),{
      stowed:true,bend:.52*beat(t,a-.44,b+.46),reach:beat(t,a-.43,b+.39),hold:.76*ramp(b+.24,b,t),walk:moving(t,.09,a)+moving(t,b+.57,b+6.35)}),
    soldier(6,-sign*.72,1.53+step(t,.27,1.5)-6.1*step(t,5.21,10.57),sign*(.59+2.17*ramp(4.39,5.51,t)),
      {walk:moving(t,.27,1.5)+moving(t,5.21,10.57),wave:beat(t,.8,3.6),reach:beat(t,1.43,2.29)})]
  for(const i of [0,1,2]){
    const d=[1.47,3.32,4.26][i]
    const exit=step(t,d,d+1.76),run=step(t,d+1.66,d+7.72)
    list.push(person(i+60,sign*(.9-1.98*exit-.46*run-.26*i),[2.54,.84,-1.46][i]+.82*exit+9.14*run,
      sign*(-1.13+1.09*ramp(d+.73,d+2.12,t)),{walk:moving(t,d,d+7.72),female:i!==1,
        parcel:i===1,shield:i===1?0:beat(t,d-.51,d+3.77),look:sign*.77*beat(t,d+1.6,d+3.68),
        strideTime:t*1.52,bend:.153*run}))
  }
  return list
}

export function roundup(t,sign){
  const list=[]
  const line=step(t,6.2,16.6)
  for(let i=0;i<5;i++){
    const d=i*.54
    const move=step(t,d,d+2.85),row=i*1.12-1.93
    list.push(person(65+i,sign*(2.27-2.36*move),row-9.34*line,sign*(-half-half*ramp(2+d,3.6+d,t)),{
      walk:moving(t,d,d+2.85)+moving(t,6.2,16.6),bind:ramp(2.52+d,4+d,t),bend:.15*move,
      look:.57*beat(t,d,4.32+d)}))
    if(i%2===0)list.push(soldier(i+2,sign*(.72+1.26*step(t,d+.49,d+2.29)-1.21*ramp(d+2.48,d+3.62,t)),
      row-.54-9.34*line,sign*(half-2.7*ramp(d+.88,d+2.43,t)-1.82*ramp(5.4,6.77,t)),{
        reach:beat(t,d+1.43,3.97+d),wave:beat(t,d,d+1.6),walk:moving(t,.42+d,3.54+d)+moving(t,6.2,16.6)}))
  }
  const chase=step(t,6.12,10.42)
  list.push(person(32,sign*(2.08-2.22*chase),3.91-4.72*chase,-sign*2.68,{
    female:true,walk:moving(t,6.12,10.42),plead:beat(t,4.83,11.19),kneel:ramp(10.39,11.31,t)}))
  return list
}

// The same trajectory drives the carriers and the two loads of cloth.
export function loadAt(t,sign,i){
  const u=t-i*c.secondLoad
  const bend=beat(u,.14,1.62),turn=ramp(1.26,2.52,u)
  const run=step(u,1.69,3.29),lift=ramp(.71,1.57,u)
  const put=ramp(3.06,3.84,u),back=step(u,4.18,6.47)
  const x=sign*(.64-.97*run+.34*back)
  const z=.53+.84*i-run*(1.04+.84*i)+back*(2.64+1.02*i)
  const yaw=sign*(half-4.1*turn+3.8*ramp(3.89,4.81,u))
  const actor=soldier(7+i,x,z,yaw,{
    bend:.32*bend+.23*beat(u,3.07,3.84),walk:moving(u,1.69,3.29)+moving(u,4.18,6.47),
    grab:moving(u,.19,4.14),gripY:.126-.15*bend+.19*put})
  const load={
    x:mix(mix(sign*1.14,x+.39*Math.sin(yaw),lift),sign*(-.54+i*.78),put),
    z:mix(mix(.53+.84*i,z+.39*Math.cos(yaw),lift),-1.21,put),
    y:mix(mix(.825,1.11,lift)+.22*beat(u,2.98,3.89),c.lorry.deck+.16,put),
    yaw:mix(sign*half,yaw,lift)*(1-put)}
  return {actor,load}
}
export function sack(t,sign){
  const rush=step(t,.47,2.37),knock=beat(t,2.18,3.27),down=ramp(2.67,3.51,t)
  return [loadAt(t,sign,0).actor,loadAt(t,sign,1).actor,
    person(27,-sign*(2.53-1.31*rush+.68*down),1.96-.91*rush+.34*down,sign*2.06,{
      walk:moving(t,.47,2.37),plead:beat(t,.79,2.91)+beat(t,4.6,8.1),flinch:knock,kneel:down,bend:.31*down}),
    soldier(4,-sign*(1.16-.31*knock),-.15+.63*rush-5.5*step(t,8.52,14.23),-sign*(.61+2.46*ramp(8.1,9.21,t)),{
      reach:beat(t,1.66,2.48),lunge:knock,bend:.17*knock,walk:moving(t,.61,2.37)+moving(t,8.52,14.23)})]
}
