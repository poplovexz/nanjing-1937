import * as T from 'three'
import {settings} from './config.js'
import {relief} from './relief.js'
import {makeModel} from './models.js'
const {frame,lens,orbit,steps}=settings
const {clamp,degToRad}=T.MathUtils

function miniature(chapter){
  const {model,size,yaw}=makeModel(chapter)
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(orbit.field,1,lens.clipNear,lens.clipFar)
  const span=Math.hypot(...size)
  const base={x:yaw??orbit.yaw,y:orbit.pitch,k:1}
  const sky=new T.HemisphereLight(0xfff6e5,0xc9c2bd,1.72)
  const key=new T.DirectionalLight(0xffe4be,2.49)
  const rim=new T.DirectionalLight(0xe1eaff,.78)
  rim.position.set(4,3,-6)
  key.position.set(-span,span*1.42,span*.44)
  key.castShadow=true
  const bound=span*.58
  Object.assign(key.shadow.camera,{top:bound,right:bound,bottom:-bound,left:-bound,near:.1,far:span*3})
  key.shadow.mapSize.setScalar(frame.shadow)
  key.shadow.normalBias=.026
  key.shadow.bias=-.00018
  key.shadow.radius=2
  scene.add(model,sky,key,rim)
  function update(s,width,height){
    const ratio=width/height
    const distance=span*.61/Math.tan(degToRad(orbit.field)/2)/Math.min(1,ratio)/s.k
    const target=span*.081
    camera.aspect=ratio
    camera.far=Math.max(lens.clipFar,distance+span)
    camera.position.setFromSphericalCoords(distance,Math.PI/2-s.y,s.x)
    camera.position.y+=target
    camera.lookAt(0,target,0)
    camera.setViewOffset(width,height,ratio>1.22?-width*.072:0,height*.056,width,height)
    camera.updateMatrixWorld()
  }
  function change(s,dx,dy,scale){
    s.x-=dx*orbit.speed
    s.y=clamp(s.y+dy*orbit.speed*.55,orbit.minPitch,orbit.maxPitch)
    s.k=clamp(s.k*scale,orbit.minZoom,orbit.maxZoom)
  }
  return {scene,model,camera,base,change,update,anchors:[]}
}

function dispose(view){
  view?.scene.traverse(obj=>{
    obj.material?.map?.dispose()
    obj.material?.dispose()
    obj.geometry?.dispose()
    obj.dispose?.()
  })
}
function bindGestures(canvas,move){
  const inputs=new Map()
  const read=()=>{
    const [a,b=a]=inputs.values()
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
  }
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    inputs.set(e.pointerId,e)
  }
  canvas.onlostpointercapture=e=>inputs.delete(e.pointerId)
  canvas.onpointermove=e=>{
    if(!inputs.has(e.pointerId))return
    const before=read()
    inputs.set(e.pointerId,e)
    const after=read()
    move((after.x-before.x)/canvas.clientWidth,(after.y-before.y)/canvas.clientHeight,
      before.d?after.d/before.d:1,after.x/canvas.clientWidth,after.y/canvas.clientHeight)
  }
  canvas.onwheel=e=>{
    e.preventDefault()
    move(0,0,Math.exp(-e.deltaY*steps.wheel),e.offsetX/canvas.clientWidth,e.offsetY/canvas.clientHeight)
  }
}
export function createStage(canvas,positionPins){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  let view,current,target,task,request
  const size=()=>[canvas.clientWidth,canvas.clientHeight]
  function render([w,h],output=false){
    view.update(current,w,h)
    renderer.render(view.scene,view.camera)
    if(!output)positionPins(view.anchors.map(a=>{
      const v=a.clone().project(view.camera)
      return [(1+v.x)*w/2,(1-v.y)*h/2]
    }))
  }
  function animate(){
    task=0
    if(!view)return
    let pending=false
    for(const key of Object.keys(current)){
      const delta=target[key]-current[key]
      const done=Math.abs(delta)<steps.threshold||window.matchMedia('(prefers-reduced-motion: reduce)').matches
      current[key]=done?target[key]:current[key]+steps.easing*delta
      if(!done)pending=true
    }
    render(size())
    if(pending)queue()
  }
  function queue(){
    task ||= requestAnimationFrame(animate)
  }
  function resize(){
    const [w,h]=size()
    const dpr=Math.min(devicePixelRatio,frame.scaleLimit,Math.sqrt(frame.pixelLimit/w/h))
    renderer.setSize(Math.round(w*dpr),Math.round(h*dpr),false)
    if(view)render([w,h])
  }
  new ResizeObserver(resize).observe(canvas)
  function move(...args){
    if(!view)return
    view.change(target,...args)
    queue()
  }
  bindGestures(canvas,move)
  async function load(chapter,isModel){
    request?.abort()
    const token=request=new AbortController()
    const next=isModel?miniature(chapter):await relief(chapter,token.signal)
    if(token.signal.aborted){dispose(next);return false}
    dispose(view)
    view=next
    renderer.shadowMap.enabled=isModel
    renderer.shadowMap.needsUpdate=isModel
    current={...view.base}
    target={...current}
    resize()
    return true
  }
  function reset(){
    if(!view)return
    target={...view.base}
    current.x=target.x+(current.x-target.x)%(2*Math.PI)
    queue()
  }
  async function snapshot(label){
    if(!view)throw Error('请等待场景载入')
    const {width,height}=frame
    const output=document.createElement('canvas')
    output.width=width
    output.height=height
    const ctx=output.getContext('2d')
    try{
      ctx.fillStyle='#292a28'
      ctx.fillRect(0,0,width,height)
      renderer.setSize(width,height,false)
      render([width,height],true)
      ctx.drawImage(canvas,0,0)
      const font=height/72
      ctx.font=font+'px "Noto Sans CJK SC", sans-serif'
      const caption=label+'　｜　'+settings.exportLabel
      ctx.fillStyle='rgba(0,0,0,.68)'
      ctx.fillRect(font,height-3.25*font,ctx.measureText(caption).width+font*1.45,font*2.25)
      ctx.fillStyle='#fcf9ee'
      ctx.fillText(caption,1.72*font,height-1.78*font)
    }finally{resize()}
    return new Promise(resolve=>output.toBlob(resolve,'image/png'))
  }
  async function glb(){
    if(!view)throw Error('请等待模型载入')
    const subject=view
    const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js')
    const exporter=new GLTFExporter()
    let source=subject.model
    if(subject.aspect){
      const original=new T.PerspectiveCamera(lens.field,subject.aspect,lens.clipNear,lens.clipFar)
      original.name='复原原视点 · Original View'
      const plate=source.clone()
      plate.userData={method:settings.exportLabel,depth:'relative monocular estimate'}
      source=new T.Scene()
      source.add(original,plate)
    }
    const data=await exporter.parseAsync(source,{binary:true})
    return new Blob([data],{type:'model/gltf-binary'})
  }
  return {load,move,reset,snapshot,glb}
}
