import {boundaries} from '../tour/chapters.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {prefs} from './moments.js'
import {ramp} from '../film/score.js'
import {ground} from '../film/places.js'

const view=prefs.view
const vec=(...args)=>new T.Vector3(...args)
const wallClearance={...boundaries,
  room:[[-3.43,.37,-2.54],[3.43,3.39,4.36]],
  street:[[-34,.36,-4.16],[34,17,5.03]],
  wharf:[[-29,.3,-8.87],[29,33,26]]
}
const box=([a,b])=>new T.Box3(vec(...a),vec(...b))
const walls=Object.fromEntries(Object.entries(wallClearance).map(([k,v])=>[k,box(v)]))
const wide=aspect=>T.MathUtils.lerp(view.portrait,view.field,ramp(.54,1.5,aspect))

export function viewpoint(canvas,dirty,leaveGuide){
  const camera=new T.PerspectiveCamera(view.field,1,view.near,view.far)
  const controls=new OrbitControls(camera,canvas)
  const target=controls.target
  Object.assign(controls,{screenSpacePanning:false,panSpeed:view.panSpeed,
    minPolarAngle:view.pitchMin,maxPolarAngle:view.pitchMax,rotateSpeed:.78})
  let moment,frame,limits,move,following=false,lastOrigin=0,modified=false
  const shift=()=>frame?.place==='street'?frame.list[0].x:0
  function constrain(){
    if(!limits||following)return
    const prior=target.clone()
    target.clamp(limits.min,limits.max)
    camera.position.add(target).sub(prior)
    const room=walls[frame.place]
    const pos=camera.position
    // Keep the line of sight inside the room or in front of the façades.
    const delta=vec().subVectors(pos,target)
    let distance=1
    for(const k of ['x','y','z']){
      if(pos[k]<room.min[k])distance=Math.min(distance,(room.min[k]-target[k])/delta[k])
      if(pos[k]>room.max[k])distance=Math.min(distance,(room.max[k]-target[k])/delta[k])
    }
    pos.lerpVectors(target,pos,Math.max(.02,distance))
    if(frame.place==='wharf')pos.y=Math.max(ground(pos.z)+.39,pos.y)
    camera.lookAt(target)
  }
  function manual(){
    move=null
    modified=true
    if(following){
      following=false
      leaveGuide()
    }
    dirty()
  }
  controls.addEventListener('start',manual)
  controls.addEventListener('change',()=>{constrain();dirty()})
  function reset(){
    move=null
    modified=false
    camera.fov=wide(camera.aspect)
    const center=vec(...moment.focus)
    const offset=vec(...moment.eye).sub(center)
    if(camera.aspect<1)offset.multiplyScalar(moment.id==='room'?1:1.18)
    target.copy(center).add(vec(shift(),0,0))
    camera.position.copy(target).add(offset)
    constrain()
    controls.update()
    camera.updateProjectionMatrix()
    dirty()
  }
  function aim(position,closer=true){
    manual()
    const end=vec(...position).clamp(limits.min,limits.max)
    const offset=camera.position.clone().sub(target)
    const minimum=moment.id==='water'?.9:frame.place==='wharf'?3.6:2.24
    const d=closer?Math.min(offset.length(),Math.max(minimum,offset.length()*.66)):offset.length()
    move={start:performance.now(),from:target.clone(),end,eye:camera.position.clone(),to:end.clone().add(offset.setLength(d))}
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)move.start-=view.aimTime
    dirty()
  }
  function setFrame(m,f,guide,isGuide){
    const changed=m!==moment
    const keepAngle=modified&&frame?.place===f.place&&m.id!=='water'&&moment?.id!=='water'
    const leftGuide=following&&!isGuide
    following=isGuide
    moment=m
    frame=f
    const x=shift()
    limits=box(m.limit).translate(vec(x,0,0))
    controls.minDistance=m.zoom[0]
    controls.maxDistance=m.zoom[1]
    if(isGuide){
      move=null
      modified=false
      camera.position.copy(guide.position)
      target.copy(guide.userData.aim)
      camera.fov=guide.fov+wide(camera.aspect)-view.field
      camera.lookAt(target)
      camera.updateProjectionMatrix()
    }else if(changed&&!keepAngle)reset()
    else{
      if(leftGuide)camera.updateProjectionMatrix()
      const dx=x-lastOrigin
      target.x+=dx
      camera.position.x+=dx
      if(move)for(const pos of [move.from,move.end,move.eye,move.to])pos.x+=dx
    }
    lastOrigin=x
  }
  function update(now){
    if(move){
      const k=ramp(move.start,move.start+view.aimTime,now)
      target.lerpVectors(move.from,move.end,k)
      camera.position.lerpVectors(move.eye,move.to,k)
      constrain()
      if(k>=1)move=null
    }
    camera.updateMatrixWorld()
    return Boolean(move)
  }
  function zoom(inward){
    manual()
    if(inward)controls.dollyIn(1/view.zoom)
    else controls.dollyOut(1/view.zoom)
  }
  function pan(x,y){
    manual()
    controls.pan(x,y)
  }
  function fit(width,height){
    camera.aspect=width/height
    if(!following)camera.fov=wide(camera.aspect)
    camera.updateProjectionMatrix()
    dirty()
  }
  function project(point,width,height){
    const p=vec(...point).project(camera)
    return p.z<1&&p.z>-1?[(p.x+1)*.5*width,(1-p.y)*.5*height]:null
  }
  // Use the actual 3D positions to focus a person or a point on the ground.
  const ray=new T.Raycaster()
  function pick(x,y){
    const rect=canvas.getBoundingClientRect()
    ray.setFromCamera({x:2*(x-rect.left)/rect.width-1,y:1-2*(y-rect.top)/rect.height},camera)
    const world=ray.ray
    let closest=Infinity,hit
    for(const actor of frame.list){
      const h=actor.down>.6?.22:actor.sit>.5?.58:1.12
      const center=vec(actor.x,(actor.floor??0)+h,actor.z)
      const dist=center.distanceTo(camera.position)
      if(dist<closest&&world.distanceSqToPoint(center)<.42**2){hit=center;closest=dist}
    }
    const point=hit??world.intersectPlane(new T.Plane(vec(0,1,0),0),vec())
    if(point)aim(point.toArray(),Boolean(hit))
  }
  return {camera,reset,aim,fit,project,zoom,pan,pick,update,setFrame,manual}
}
