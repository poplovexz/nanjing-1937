import * as T from 'three'
import {optics} from './optics.js'
import {buildStreets} from './blocks.js'
import {plunder} from './loot.js'
import {advanceStreets,syncGuided,scenes,incidentConfig} from './incidents.js'
import {fire} from './smoke.js'
import {waterside} from './river.js'
import {venues} from './venues.js'
import {driftingAsh} from './detail.js'
import {people} from './people.js'
import {finishes} from './fabric.js'
import {city,heightAt} from './terrain.js'
import {path,local,storyAt} from './route.js'
import {settings} from '../config.js'
const clamp=T.MathUtils.clamp

export async function createCity(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.type=T.PCFShadowMap
  const finish=optics(renderer)
  const camera=new T.PerspectiveCamera(62,1,.046,510)
  camera.rotation.order='YXZ'
  const scene=new T.Scene()
  scene.background=new T.Color(0xbfb7ab)
  scene.fog=new T.FogExp2(0xada9a2,.0172)
  const sunlight=new T.DirectionalLight(0xffdeb0,2.61)
  const radius=city.shadowExtent
  Object.assign(sunlight.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:113})
  sunlight.castShadow=true
  sunlight.shadow.mapSize.setScalar(city.shadowSize)
  sunlight.shadow.bias=-.00028
  sunlight.shadow.normalBias=.009
  sunlight.shadow.radius=2
  const fill=new T.DirectionalLight(0xabc7ec,.94)
  fill.position.set(1,2,-4)
  scene.add(sunlight,sunlight.target,fill,new T.HemisphereLight(0xe1edff,0xbba992,1.41))
  const library=await finishes()
  const bounds=[]
  function solid(x,z,width,depth,enabled){
    const margin=.2
    bounds.push({x,z,w:width/2+margin,d:depth/2+margin,enabled})
  }
  const blocks=buildStreets(scene,library,solid)
  const sea=waterside(scene,blocks)
  const places=venues(scene,blocks,solid)
  const goods=plunder(blocks,solid)
  const crowd=people(scene)
  const heat=fire(scene,blocks.flames)
  const ash=driftingAsh(scene,blocks.flames)
  const pos=path(0),elapsed=new Map()
  let above=false,low=false,dragZoom=1,previous=-1,previousAbove,atX,atZ,lastZoom
  const view=new T.Vector2()
  const [left,right,north,south]=city.walls
  const blocked=(x,z,t)=>bounds.some(b=>Math.abs(x-b.x)<b.w&&Math.abs(z-b.z)<b.d&&(!b.enabled||b.enabled(t)))
  function move(stride,slide,t){
    const {x,z,yaw}=pos
    const dx=Math.sin(yaw)*stride+Math.cos(yaw)*slide
    const dz=-Math.cos(yaw)*stride+Math.sin(yaw)*slide
    const ax=clamp(x+dx,left,right),az=clamp(z+dz,north,south)
    if(!blocked(ax,z,t))pos.x=ax
    if(!blocked(pos.x,az,t))pos.z=az
  }
  function resize(){
    const {clientWidth:w,clientHeight:h}=canvas
    const budget=low?city.lowPixels:city.motionPixels
    const res=Math.min(city.renderScale,devicePixelRatio,Math.sqrt(budget/(w*h)))
    renderer.setSize(Math.round(w*res),Math.round(h*res),false)
    camera.aspect=w/h
    camera.updateProjectionMatrix()
  }
  const focusPoint=new T.Vector3()
  function draw(t,clock,force=false,exporting=false,lens){
    const {x,z,yaw,pitch}=pos
    if(lens){
      camera.position.fromArray(lens.eye)
      camera.lookAt(...lens.aim)
    }else if(above){
      camera.position.set(x+13,city.skyHeight,z+51)
      camera.lookAt(x,1,z-12)
    }else if(pos.orbit){
      const {subject,distance,verticalOffset,pitchMin,pitchMax}=pos.orbit
      const target=scene.getObjectByName(subject)
      target.getWorldPosition(focusPoint)
      pos.pitch=clamp(pitch,pitchMin,pitchMax)
      camera.rotation.set(pos.pitch,-yaw,0)
      camera.position.copy(focusPoint)
      camera.translateZ(distance)
      camera.translateY(verticalOffset)
    }else{
      camera.position.set(x,city.eye+heightAt(x,z),z)
      camera.rotation.set(pitch,-yaw,0)
    }
    camera.fov=lens?.fov??(camera.aspect<1?76:above?65:60)*dragZoom
    camera.updateProjectionMatrix()
    scene.fog.density=lens?.fog??(above?.005:.016)
    sunlight.position.set(x+19,39,z+17)
    sunlight.target.position.set(x,0,z)
    const dirty=force||lastZoom!==dragZoom||t!==previous||previousAbove!==above||Math.hypot(atX-x,atZ-z)>.31
    blocks.update(pos,above)
    if(dirty){
      goods(elapsed,pos,above)
      places(t)
      crowd(t,camera,above,elapsed,clock)
      renderer.shadowMap.needsUpdate=!above
      lastZoom=dragZoom
      previous=t
      previousAbove=above
      atX=x;atZ=z
    }
    renderer.shadowMap.enabled=!above
    ash(clock)
    heat(clock,local('river',t),pos,elapsed)
    sea(clock,camera,renderer,above)
    if(above||low&&!exporting)renderer.render(scene,camera)
    else finish(scene,camera,lens?.focus??dragZoom,exporting)
  }
  function capture(t,clock,place=storyAt(t)){
    const {width,height}=settings.frame
    const size=renderer.getSize(view)
    const shot=document.createElement('canvas')
    shot.width=width;shot.height=height
    const ctx=shot.getContext('2d')
    try{
      camera.aspect=width/height
      renderer.setSize(width,height,false)
      draw(t,clock,true,true)
      ctx.drawImage(canvas,0,0)
      ctx.shadowColor='black'
      ctx.shadowBlur=10
      ctx.font='500 '+Math.round(height*.019)+'px "Noto Serif CJK SC",serif'
      ctx.fillStyle='#fff4e3'
      ctx.fillText('南京 · 1937　｜　'+place.title+'　·　历史情境推演，非实拍',width*.032,height*.946)
    }finally{
      renderer.setSize(size.x,size.y,false)
      camera.aspect=size.x/size.y
      draw(t,clock,true)
    }
    return shot
  }
  resize()
  // This isolated export scene uses the recorded viewpoint and no visitor controls.
  function frame(t,lens,width,height){
    if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false)
    camera.aspect=width/height
    above=!!lens.air
    syncGuided(elapsed,t)
    if(lens.air)for(const s of scenes){
      if(!s.main)elapsed.set(s,(t+s.index)%incidentConfig.duration)
    }
    Object.assign(pos,{x:lens.eye[0],z:lens.eye[2]})
    draw(t,t,true,true,lens)
    if(renderer.getContext().isContextLost())throw Error('WebGL context lost')
  }
  return {elapsed,pos,move,draw,frame,resize,capture,bounds,blocked,
    studio:{renderer,library,finish},
    reduce:()=>{if(!low){low=true;resize()}},
    guided(t){pos.orbit=undefined;syncGuided(elapsed,t);Object.assign(pos,path(t))},
    follow(t,dt){pos.orbit=undefined;advanceStreets(elapsed,pos,dt,t);Object.assign(pos,path(t))},
    advance:dt=>advanceStreets(elapsed,pos,dt),
    toggle:()=>above=!above,
    get above(){return above},
    zoom:d=>{dragZoom=d===0?1:clamp(dragZoom+d,pos.orbit?.minimumZoom??.57,1.19)}}
}
