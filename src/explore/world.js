import {sceneFrame} from '../tour/actors.js'
import {locationSet} from '../tour/sets.js'
import {lineAt} from '../tour/mix.js'
import * as T from 'three'
import {place} from '../film/places.js'
import {cast} from '../film/figures.js'
import {cue} from '../film/blocking.js'
import {config} from '../film/score.js'
import {settings} from '../config.js'
import {viewpoint} from './view.js'
import {prefs,last,momentAt,site,first} from './moments.js'

const {view}=prefs
export function world(canvas,repaint,unlock){
  const eye=viewpoint(canvas,repaint,unlock)
  const guide=new T.PerspectiveCamera()
  const camera=eye.camera
  guide.userData.aim=new T.Vector3()
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  const venues=new Map()
  const viewport=new T.Vector2()
  let frame,venue,moment,phase,guideMode,playing,slow=false,slowCount=0
  let lastPose,poseChanged=true
  function resize(){
    const {clientWidth:w,clientHeight:h}=canvas
    if(!w||!h)return
    const max=slow?view.slowBudget:w<h?view.mobileBudget:view.pixelBudget
    const scale=Math.min(devicePixelRatio,Math.sqrt(max/(w*h)),view.longEdge/Math.max(w,h))
    renderer.setSize(Math.round(w*scale),Math.round(h*scale),false)
    eye.fit(w,h)
  }
  function advance(t,follow,moving){
    phase=Math.min(t,last-1/config.rate)
    guideMode=follow
    playing=moving
    moment=momentAt(phase)
    const river=site.id==='river'
    const prev=frame?.place
    frame=river?cue(phase,guide):sceneFrame(moment,phase,guide)
    if(prev!==frame.place)poseChanged=true
    const speech=lineAt(site.id,phase-first)
    if(speech?.actor!==undefined&&frame.list[speech.actor]){
      frame.list[speech.actor].talk=Math.abs(Math.sin(speech.elapsed*15.7)*Math.cos(speech.elapsed*5.3))
    }
    if(!venues.has(frame.place)){
      const opts={shadow:view.shadow,complete:true}
      const next=river?place(frame.place,opts):locationSet(site,moment,opts)
      next.pose=cast(next.scene,Math.max(frame.list.length,frame.place==='wharf'?160:48),view.distant,true)
      next.scene.background=new T.Color(0xbcb8ae)
      venues.set(frame.place,next)
    }
    venue=venues.get(frame.place)
    eye.setFrame(moment,frame,guide,guideMode)
    if(phase!==lastPose)poseChanged=true
    repaint()
  }
  function render(now,ambient=0){
    const start=performance.now()
    const moving=eye.update(now)
    venue.update(phase,phase+ambient)
    if(venue.hat)frame.hat=venue.hat.position.toArray()
    const relight=poseChanged||!venue.lastEye||venue.lastEye.distanceToSquared(camera.position)>.48
    if(relight){
      venue.pose(frame.list,phase,camera)
      venue.lastEye=camera.position.clone()
      renderer.shadowMap.needsUpdate=true
      lastPose=phase
      poseChanged=false
    }
    renderer.render(venue.scene,camera)
    if(playing&&!slow){
      slowCount=performance.now()-start>prefs.slowFrame?slowCount+1:Math.max(0,slowCount-1)
      if(slowCount>=5){slow=true;resize()}
    }
    return {frame,moving}
  }
  function snapshot(){
    const {width,height}=settings.frame
    const {aspect}=camera
    const size=renderer.getSize(viewport)
    const original=camera.fov
    const image=document.createElement('canvas')
    image.width=width
    image.height=height
    const ctx=image.getContext('2d')
    try{
      renderer.setSize(width,height,false)
      camera.aspect=width/height
      if(aspect>camera.aspect)camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(original/2))*aspect/camera.aspect))
      camera.updateProjectionMatrix()
      renderer.render(venue.scene,camera)
      ctx.drawImage(canvas,0,0)
      ctx.font='500 '+Math.round(height*.019)+'px "Noto Sans CJK SC",sans-serif'
      ctx.shadowColor='#050505'
      ctx.shadowBlur=12
      ctx.fillStyle='#fff8e9'
      ctx.fillText('南京 · 1937　｜　'+site.title+' · '+moment.name+'　·　三维复原，非原始影像',width*.032,height*.946)
    }finally{
      camera.aspect=aspect
      camera.fov=original
      camera.updateProjectionMatrix()
      renderer.setSize(size.x,size.y,false)
      repaint()
    }
    return image
  }
  resize()
  return {eye,resize,advance,render,snapshot}
}
