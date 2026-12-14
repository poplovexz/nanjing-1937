import {cubicSampling} from './filter.js'
import * as T from 'three'
import {settings,asset} from './config.js'
const {lens} = settings
const {clamp,degToRad} = T.MathUtils
const wordMax = 2**16-1

// Back-project an inverse-depth grid along the rays of a common pinhole camera.
export async function relief(chapter,signal){
  const [img,res] = await Promise.all([
    new T.TextureLoader().loadAsync(asset(chapter.id)),
    fetch(asset(chapter.id,'depth'),{signal})
  ])
  if(!res.ok) throw Error('深度文件未载入')
  const data = new Uint16Array(await res.arrayBuffer())
  const [w,h] = data
  if(data.length!==w*h+2) throw Error('网格数据异常')
  const aspect = img.image.width/img.image.height
  const aperture = 2*Math.tan(degToRad(lens.field)/2)
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(lens.field,aspect,lens.clipNear,lens.clipFar)
  const nx=Math.ceil((w-1)/lens.meshStep), ny=Math.ceil((h-1)/lens.meshStep)
  const grid = new T.PlaneGeometry(1,1,nx,ny)
  const {position,uv} = grid.attributes
  function ray(u,v){
    const index = Math.round(v*(h-1))*w + Math.round(u*(w-1))
    const t = data[index+2]/wordMax
    const depth = 1/(t/lens.near+(1-t)/lens.far)
    return [(u-.5)*aperture*aspect*depth,(.5-v)*aperture*depth,-depth]
  }
  for(let i=0;i<uv.count;i++) position.setXYZ(i,...ray(uv.getX(i),1-uv.getY(i)))
  grid.deleteAttribute('normal')
  grid.computeBoundingSphere()
  img.colorSpace=T.SRGBColorSpace
  img.anisotropy=4
  const mesh = new T.Mesh(grid,new T.MeshBasicMaterial({map:img,side:T.DoubleSide}))
  mesh.material.onBeforeCompile=cubicSampling
  mesh.name = chapter.title+' · 单视点相对深度重建'
  scene.add(mesh)
  const anchors=chapter.points.map(p=>new T.Vector3(...ray(p.u,p.v)))
  const narrow=chapter.points.map(p=>new T.Vector3(...ray(...(p.mobile??[p.u,p.v]))))
  const wide=anchors.map(a=>a.clone())
  let size
  const base = {x:0,y:0,k:1}
  function bounds(s,width,height){
    const rect = width/height
    const h = Math.min(1,aspect/rect)*(1-lens.margin*2)/s.k
    const w = h*rect/aspect
    const limitX=(1-w)/2-lens.margin*.42, limitY=(1-h)/2-lens.margin*.42
    const center = clamp((chapter.focus-.5)*clamp((1-rect/aspect)/lens.portraitFocus,0,1),-limitX,limitX)
    return {w,h,center,limitX,limitY}
  }
  function update(s,width,height){
    size = bounds(s,width,height)
    const {center,w,h,limitX,limitY}=size
    const selection=width<height?narrow:wide
    anchors.forEach((a,i)=>a.copy(selection[i]))
    const dx=clamp(s.x+center,-limitX,limitX)
    const dy=clamp(s.y,-limitY,limitY)
    camera.setViewOffset(aspect,1,(.5+dx-w/2)*aspect,.5+dy-h/2,w*aspect,h)
    const shift = aperture*lens.near*lens.sway*lens.margin
    camera.position.set(-shift*Math.tanh(s.x/lens.travel)*aspect,shift*Math.tanh(s.y/lens.travel),0)
    camera.updateMatrixWorld()
  }
  function change(s,dx,dy,scale,u=.5,v=.5){
    const {w,h,center}=size
    const ratio = clamp(s.k*scale,1,lens.maxZoom)/s.k
    // Allow small lateral camera travel even when the full composition is visible.
    const lx=(1-w/ratio)/2-lens.margin*.42
    const ly=(1-h/ratio)/2-lens.margin*.42
    s.x=clamp(s.x+center+w*((u-.5)*(1-1/ratio)-dx),-lx,lx)-center
    s.y=clamp(s.y+h*((v-.5)*(1-1/ratio)-dy),-ly,ly)
    s.k*=ratio
  }
  return {scene,camera,update,change,base,anchors,model:mesh,aspect}
}
