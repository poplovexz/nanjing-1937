import {distantCrowd,passBy} from './passing.js'
import {sideActors} from './sidestreets.js'
import * as T from 'three'
import {ramp,mix} from '../film/score.js'
import {bank} from '../film/blocking.js'
import {motions} from '../tour/actors.js'
import {cast} from '../film/figures.js'
import {local,stops,speech,path} from './route.js'
import {heightAt,city} from './terrain.js'
const pi=Math.PI
const clamp=x=>Math.min(1,Math.max(0,x))
const step=(t,start,stop)=>clamp((t-start)/(stop-start))
const pulse=(t,a,b)=>Math.sin(pi*ramp(a,b,t))
const pace=(t,a,b)=>ramp(a,a+.31,t)*ramp(b,b-.35,t)
const person=(id,x,z,yaw,details)=>({id,x,z,yaw,...details})

function street(t){
  const {start,point}=stops.find(s=>s.id==='street')
  const viewpoint=path(start+t)
  const people=motions.market(t).filter(p=>!p.military&&p.id>=3)
  for(const p of people){
    p.x+=.46*Math.sin(1.7*p.id)+.19*Math.sin(t*.57+p.id)
    p.z-=2.8
    p.z+=1.28*Math.sin(7*p.id)+.035*t*Math.cos(p.id)
    // Leave room for a person walking toward the crowd.
    const shift=ramp(5.2,2,Math.abs(p.z+point[1]-viewpoint.z))
    const side=p.id%3===2?1:-1
    const detour=viewpoint.x+side*(1.71+.18*(p.id%4))
    p.x=mix(p.x,detour,shift)
    p.walk*=1.08
    p.strideTime=t*1.14
    p.shield=!p.parcel?(.2+.52*pulse(t,2,12)):0
  }
  const flee=step(t,7,15.7),arrest=step(t,16.3,24.5)
  people.push(person(14,3.52-.58*flee-.61*arrest,6.2-10.4*flee-8*arrest,pi-.5+pulse(t,12,18),{
    reach:.53*pulse(t,12,17.4),plead:.58*pulse(t,15.4,17.9),walk:pace(t,7,15.7)+pace(t,16.3,24.5),winter:true}))
  people.push(person(27,3.22-.36*arrest,-5.86+1.03*flee-8*arrest,pi*ramp(15.3,17,t),{
    military:true,reach:pulse(t,14,18),walk:pace(t,16.3,24.5)}))
  return people.filter(p=>p.z<15)
}
function lane(t){
  const rows=[]
  for(let i=0;i<7;i++){
    const back=i>=4,delay=i*.071
    const fall=back?0:ramp(8.22+delay,9.44+delay,t)
    const turn=back?ramp(9.34+delay,10.4+delay,t):0
    const a=step(t,.7,8.45+delay)
    const r=back?step(t,10.1+delay,22):0
    rows.push(person(8+i,4.79+Math.floor(i/2)*1.37-a*9+15*r,
      (i%2?.85:-.85)+.24*Math.cos(i)-r*1.32,-pi*.5+turn*pi,{
        female:true,elder:true,size:.89+.038*Math.cos(i*3),walk:(pace(t,.55,8.66)+pace(t,10.53,22)*turn)*(1-fall),
        bend:.146,shield:pulse(t,6.42,10.6),wave:back?pulse(t,11,13):0,fall,
        direction:i%2?-1:1,strideTime:t*1.32}))
  }
  for(let i=0;i<3;i++)rows.push(person(i,-7+i*.6+2.05*ramp(4.1,8.7,t),-1.7+i*1.65,pi*.5,{
    military:true,walk:pace(t,4.3,8.4)*.67,reach:pulse(t,7.1,9.2),bend:.2*pulse(t,7.05,9.11)}))
  return rows
}
function stall(t){
  const across=step(t,6.56,12.91),fall=ramp(13.72,14.65,t)
  const x=mix(-3.87,3.33,across),z=-.38+.14*Math.cos(t)
  const lift=ramp(4.88,6.48,t),march=pace(t,6.56,12.91)
  const pull=ramp(3,5.93,t)
  const patrons=[
    person(11,x,z,pi*(.91-.43*lift)+.54*fall,{sit:1-lift,walk:march,
      plead:pulse(t,11.72,14),shield:.6*pulse(t,6,11),kneel:.32*pulse(t,13.06,14.39),fall,direction:1}),
    person(0,x+1.07+4.16*(1-pull)-.39*across,z+.54,-pi/2+pi*(ramp(6,7.5,t)-ramp(11.8,13.5,t)),{
      military:true,reach:pace(t,4.86,7.88)+pulse(t,12.46,14.75),bend:.28*pulse(t,13.44,14.98),
      walk:march+pace(t,3,5.89)}),
    person(1,x-.11+5.15*(1-pull),z-.79,pi*.33*(2*pull-1),{military:true,walk:pace(t,3,6.3)+march,reach:.74*pace(t,5.58,13.6)}),
    person(2,3.92,1.15,-2.74,{military:true,look:.42*Math.sin(t*.75)}),
    person(7,-5,1.1,1.59,{female:true,bend:.25,shield:.81*ramp(11,13,t)})]
  for(let i=0;i<12;i++){
    const z0=-9.4+Math.floor(i/2)*1.21
    patrons.push(person(19+i,i%2?-1.12:-2.14,z0-8*step(t,15,24),pi,{
      bind:1,bend:.097,walk:pace(t,15,24)}))
  }
  for(let i=0;i<3;i++)patrons.push(person(i,.06,-9+i*3-8*step(t,15,24),pi,{military:true,walk:pace(t,15,24)}))
  return patrons
}

function river(t){
  const mass=bank(Math.max(22,t+5))
  const rows=mass.map(p=>({...p,x:city.quay[0]-p.x,z:city.quay[1]-p.z,yaw:p.yaw+pi,
    floor:heightAt(0,city.quay[1]-p.z),
    reach:p.military?.72*pace(t,32.42,36.65):0}))
  for(let i=0;i<18;i++){
    const guard=i>=14
    const u=step(t,4.19,30.1)
    const x0=guard?(i%2?2.41:-1.02):.74+(i%2?.58:-.58)
    const z0=guard?(i-14)*2.62:Math.floor(i/2)*1.28
    const z=-42+z0-u*33.49
    const x=x0+3.82*(1-ramp(.5,8,t))-.6*Math.sin(t*.33)*u
    const down=guard?0:ramp(33.47+i*.096,34.32+i*.113,t)
    rows.push(person(i+147,x,z,pi,{military:guard,walk:pace(t,4.2,30.15),
      bind:guard?0:ramp(29,31,t),sit:guard?0:ramp(28,30,t),down,
      floor:heightAt(x,z),look:.12*Math.cos(i+t)}))
  }
  return rows
}
const episodes={street,lane,stall,...motions,river}
function elsewhere(t){
  const list=[]
  const fallen=[[-3.51,100.6],[-2.9,83.5],[4.13,64],[-3,60.3],[-3.8,44],[4.73,35.81],[-2.64,31.5],
    [-8.6,28],[11,28.12],[-4.4,1.36],[3.88,-17.65],[-5,-28.7],[-5,-38.71],[3.8,-44.15],
    [3.2,-55.5],[-4.4,-61],[-16,79.5],[15,55],[-21,-23],[12,-52]]
  fallen.forEach(([x,z],i)=>list.push(person(i+41,x,z,i*7.78,{fall:1,female:i%6===2})))
  return list
}
const coat=[0x5d5b55,0x483c37,0x3e4850,0x42464c,0x655442,0x827568,0x474647,0x606362,0x5d403a,0x494136]
export function people(scene){
  const pose=cast(scene,city.castLimit,city.portraitRange,true)
  const far=distantCrowd(scene)
  const obj=new T.Object3D(),rgb=new T.Color(),forward=new T.Vector3()
  return (t,camera,above,elapsed,clock)=>{
    const line=speech(t),near=[]
    far.count=0
    camera.getWorldDirection(forward)
    const halfAngle=T.MathUtils.degToRad(camera.fov/2)
    const edge=Math.atan(Math.tan(halfAngle)*camera.aspect)
    const side=Math.cos(edge),front=Math.sin(edge)
    const canCull=!above&&Math.abs(forward.y)<.63
    forward.y=0
    forward.normalize()
    function include(p){
      const dx=p.x-camera.position.x,dz=p.z-camera.position.z
      if(canCull){
        const across=Math.abs(dx*forward.z-dz*forward.x)
        const along=dx*forward.x+dz*forward.z
        if(along< -city.shadowMargin||across*side-along*front>city.shadowMargin)return
      }
      const distance=Math.hypot(dx,dz)
      if(!above&&distance<.54&&!p.sit&&!p.down&&!p.fall)return
      if(!above&&distance<(p.z<city.gate?city.quayLimit:city.actorLimit)){
        if(!p.military&&!p.apron&&!p.medic){
          p.winter=p.winter??(p.id%3!==0)
          p.fabric=coat[p.id%coat.length]
        }
        p.width=.88+.21*(.5+.5*Math.sin(p.id*63.1))
        near.push(p)
      }else if(above||distance<85){
        const sit=p.sit??0,down=Math.max(p.down??0,p.fall??0)
        obj.scale.set(1,1-sit*.49,1)
        obj.position.set(p.x,(p.floor??0)+mix(.74*obj.scale.y,.18,down),p.z)
        obj.rotation.set(0,p.yaw,down*pi*.5)
        obj.updateMatrix()
        far.setColorAt(far.count,rgb.set(p.military?0x807050:coat[p.id%coat.length]))
        far.setMatrixAt(far.count++,obj.matrix)
      }
    }
    for(const s of stops){
      const k=local(s.id,t)
      const actors=episodes[s.id](k)
      if(s.id==='home'){
        actors[0].x-=.69*ramp(8,10,k)
        actors[2].reach=.82*(pulse(k,10.2,13.1)+pulse(k,15.53,18.51))
        actors[2].x-=.57-.25*ramp(13,16,k)
        actors[3].x-=.96*ramp(15,10,k)
        actors[4].x-=1.41*ramp(16,10,k)
        actors[2].z+=.23*ramp(14,16,k)
      }
      const a=s.axis*pi/2
      for(const [i,p] of actors.entries()){
        if(s.id!=='river'){
          const {x,z}=p
          p.x=s.point[0]+x*Math.cos(a)+z*Math.sin(a)
          p.z=s.point[1]+z*Math.cos(a)-x*Math.sin(a)
          p.yaw+=a
        }
        if(line?.id===s.id&&line.actor===i)p.talk=Math.abs(Math.sin(t*18)*Math.cos(4*t))
        p.clock=t
        p.strideTime??=k
        include(p)
      }
    }
    passBy(clock,include)
    elsewhere(t).forEach(include)
    sideActors(elapsed,camera.position,above).forEach(include)
    far.instanceMatrix.needsUpdate=true
    if(far.instanceColor)far.instanceColor.needsUpdate=true
    pose(near,t,camera,Math.min(city.detailZoomLimit,1/Math.tan(halfAngle)*Math.tan(Math.PI/6)))
  }
}
