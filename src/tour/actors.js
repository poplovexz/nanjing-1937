import {mix,ramp} from '../film/score.js'
const pi=Math.PI
const person=(id,x,z,yaw,props={})=>({id,x,z,yaw,...props})
const pulse=(a,b,t)=>Math.sin(pi*ramp(a,b,t))
const advance=(a,b,t)=>Math.min(1,Math.max(0,(t-a)/(b-a)))
const whileMoving=(a,b,t)=>ramp(a,a+.32,t)-ramp(b-.32,b,t)
export const homeDoor=t=>ramp(9.4,11.62,t)
export const homeEntry=t=>ramp(11.77,16.92,t)
export const entryFall=t=>ramp(11.83,12.55,t)
export const transfer=t=>({z:mix(-6.39,.61,advance(.48,12.64,t)),y:.92-.21*ramp(13.45,15.42,t)})
export const procession=t=>({x:mix(6.12,-2.81,advance(0,10.15,t)),z:2.28,y:.91-.67*ramp(9.24,11.4,t)})
export const kitchen=t=>Math.sin(t*2.8)

function market(t){
  const list=[]
  for(let i=0;i<17;i++){
    const lane=i%3
    const begin=[-3.6,-4.56,-15.67][lane]-Math.floor(i/3)*3.45
    const z=begin+t*.855
    const x=(lane-1)*1.11+.14*Math.sin(i*4)+.08*Math.sin(t*1.1)
    list.push(person(i,x,z,.045*Math.sin(i),{
      walk:.94,female:i%3===1,parcel:i%3!==0,floor:.026,
      look:.41*Math.sin(.72*t+i*5),wave:i===2?pulse(20.5,24.1,t):0
    }))
  }
  for(let i=0;i<4;i++){
    const left=i%2===1,sign=left?-1:1,z0=[-2.8,-6.8,1.92,1.79][i]
    const depart=4.3+.98*i
    const moving=advance(depart,depart+9,t)
    const turn=ramp(depart-1.08,depart+.4,t)
    list.push(person(i+30,sign*(2.94-.97*turn),z0-moving*7.6,sign*pi*(.5+.5*turn),{
      military:true,parcel:true,walk:whileMoving(depart,depart+9,t),floor:.025,
      bend:.29*pulse(depart-2.4,depart-1,t)
    }))
  }
  return list
}
function home(t){
  const inside=homeEntry(t)
  const fall=entryFall(t)
  const kneel=ramp(13.66,15.05,t)
  const second=ramp(16.89,17.69,t)
  const open=homeDoor(t)
  const list=[
    person(6,-2.62+.87*open,-2.81-1.38*ramp(7.4,10,t),pi-.53*open,{
      walk:whileMoving(7.4,10,t),wave:pulse(8.93,11.3,t),fall,
      floor:.038,direction:1}),
    person(8,-.47,-.55-1.22*ramp(10,13.27,t),pi+.59,{
      walk:whileMoving(10,13.27,t),kneel,fall:second,direction:-1,
      plead:pulse(13.56,17.1,t),floor:.038})
  ]
  for(let i=0;i<3;i++){
    const m=ramp(12+i*1.48,16.92+i*1.5,t)
    const march=ramp(18.75+i*1.1,22.6+i*1.25,t)
    list.push(person(i,-2.64+(i===0?.21:-.68*i)*m+(5.43+i*.34)*march,
      -6.34-i*.68+m*(3.73+i*.21)+march*(1.27-i*.41),.28*inside+1.09*ramp(17.8,19.81,t),
      {military:true,walk:whileMoving(12+i*1.48,16.92+i*1.5,t)+whileMoving(18.75+i*1.1,22.6+i*1.25,t),
        floor:.04,look:.33*Math.sin(t+i)}))
  }
  return list
}
function college(t){
  const list=[]
  for(const [i,z] of [4.69,1.26].entries()){
    list.push(person(i,5.34,z,-pi/2,{female:true,serve:kitchen(t+i),bend:.14,apron:true,band:true}))
  }
  list.push(person(2,2.03,2.96,-pi*.45,{female:true,band:true,wave:pulse(6,10,t)+pulse(21,25,t),look:.18*Math.cos(t)}))
  for(let row=0;row<2;row++){
    for(let j=0;j<12;j++){
      const distance=ramp(15.11,17.3,t)+ramp(24,26,t)
      const first=j===0,leaving=first||j===1
      const start=first?14.64:23.6
      const turn=leaving?ramp(start,start+1.07,t):0
      const away=leaving?Math.min(row?3.41:8.7,Math.max(0,t-start)*.73):0
      const x=3.61-j*1.04+Math.min(j,distance)*1.04-.23*turn
      const sign=row?-1:1
      list.push(person(list.length,x,(row?1.26:4.69)+.12*Math.sin(j*12)+away*sign,
        pi*.5-sign*turn*pi*.5,{female:true,bowl:true,size:.92+.034*Math.sin(j),
          look:.15*Math.sin(t*.7+j),walk:turn>.1?.75:.57*(pulse(15,17.3,t)+pulse(24,26,t))}))
    }
  }
  for(let i=0;i<8;i++){
    list.push(person(31+i,-6.88+i*1.53,-2.04+.21*Math.cos(i),.13*Math.sin(i),{
      female:true,sit:1,look:.18*Math.sin(t+i)}))
  }
  return list
}
function hospital(t){
  const {z}=transfer(t)
  const carry=1-ramp(14.7,16,t)
  const lower=.31*(ramp(13.35,15.44,t)-ramp(15.5,17.4,t))
  const list=[-1,1].map((sign,i)=>person(i,sign*(.58+.89*ramp(15.72,18.55,t)),z-.12-.38*ramp(15.72,18.55,t),
    -sign*1.48*ramp(12.41,13.85,t),{carry,walk:whileMoving(.48,12.64,t)*.79,
      floor:.024,bend:lower,look:-sign*.19}))
  const approach=ramp(8,13.56,t)
  list.push(person(2,1.96-1.15*approach,2.53-1.22*approach,-1.886,{
    medic:true,female:true,wave:pulse(9.1,12.41,t),walk:pulse(8,13.56,t),
    bend:.39*pulse(16,22.5,t),tend:ramp(15.7,17.33,t),floor:.024}))
  list.push(person(3,-1.66+.851*approach,2.3-1.244*approach,1.817,{
    medic:true,walk:pulse(8,13.56,t),bend:.39*ramp(13,15,t),tend:ramp(13,14.5,t),floor:.024}))
  for(let i=0;i<6;i++){
    const sign=i%2?1:-1
    list.push(person(4+i,sign*3.967,-5.548+2.77*i,pi,{medic:true,female:i%3!==0,
      bend:.35+.092*Math.cos(t*1.44+i),tend:1,floor:.024}))
  }
  return list
}
function burial(t){
  const {x,z}=procession(t)
  const lower=ramp(9.3,11.61,t)-ramp(12.43,14.03,t)
  const list=[-1,1].map((sign,i)=>person(i,x,z+sign*(.54+.49*ramp(12.41,15.34,t)),
    -pi*.5+(sign<0?1:-1)*1.52*ramp(8.45,10.38,t),{
      carry:1-ramp(11.3,12.4,t),walk:whileMoving(0,10.15,t),
      bend:lower*.79+.19*pulse(22.3,29.1,t),look:.19*Math.cos(t+i)}))
  list.push(person(2,4.55,3.54,0,{write:true,bend:.25+.063*Math.sin(t*.79)}))
  for(let row=0;row<2;row++)for(let i=0;i<3;i++){
    list.push(person(list.length,-8.2+i*2.96,-4.67+row*4.03,0,{
      bend:.45+.27*Math.sin(1.34*t+i*3+row),tend:1,band:true}))
  }
  return list
}
export const motions={market,home,college,hospital,burial}
export function sceneFrame(moment,t,camera){
  const list=motions[moment.place](t)
  const k=ramp(moment.time,moment.until,t)
  camera.position.fromArray(moment.eye)
  camera.userData.aim.fromArray(moment.focus)
  camera.position.lerp(camera.userData.aim,.11+.17*k)
  camera.lookAt(camera.userData.aim)
  camera.fov=40
  return {id:moment.id,place:moment.place,list}
}
