import * as T from 'three'
import {materials} from '../walk/terrain.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const half=Math.PI/2
export const ink={oak:0x684633,dark:0x37281e,tea:0x8e6746,metal:0x302f2a,brass:0xb89558,
  wash:0xe7d6ba,cream:0xe8dcc0,jade:0x4f6461,leather:0x553328}
const page=512
export function studio(lib,rig){
  const scene=new T.Scene(),stock=new Map(),batches=new Map(),maps=[],animated=[]
  scene.background=new T.Color(rig.sky)
  scene.fog=new T.FogExp2(rig.sky,rig.fog)
  const sky=new T.HemisphereLight(0xe3ecff,0xc1a98c,rig.fill)
  const sun=new T.DirectionalLight(rig.sun,rig.power)
  sun.position.fromArray(rig.at)
  const span=rig.span
  Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.05,far:75})
  sun.castShadow=true
  sun.shadow.bias=-.00025
  sun.shadow.normalBias=.004
  sun.shadow.mapSize.setScalar(2048)
  scene.add(sky,sun,sun.target)
  function light(x,y,z,color,power,range){
    const lamp=new T.PointLight(color,power,range)
    lamp.position.set(x,y,z)
    scene.add(lamp)
    return lamp
  }
  function mat(color,kind='plain',extras={}){
    if(color?.isMaterial)return color
    const key=[kind,color,JSON.stringify(extras)].join()
    if(!stock.has(key)){
      const source=lib[kind]
      const tex=source?{map:source.map,normalMap:source.normalMap,normalScale:source.normalScale}:null
      const surface=new T.MeshStandardMaterial({color,roughness:.81,...tex,...extras})
      surface.userData.tile=materials[kind]?.repeat
      stock.set(key,surface)
    }
    return stock.get(key)
  }
  const paint=(ratio,draw,glow=false)=>{
    const canvas=document.createElement('canvas')
    canvas.width=Math.round(page*Math.max(1,ratio))
    canvas.height=Math.round(page*Math.max(1,1/ratio))
    draw(canvas.getContext('2d'),canvas.width,canvas.height)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=8
    maps.push(map)
    return glow?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map,roughness:.9})
  }
  function place(geo,material,x,y,z,rot=[],moving=false){
    material=mat(material)
    const transform=new T.Euler(rot[0]??0,rot[1]??0,rot[2]??0,'YXZ')
    if(moving||material.transparent){
      const mesh=new T.Mesh(geo,material)
      mesh.position.set(x,y,z)
      mesh.rotation.copy(transform)
      mesh.receiveShadow=true
      mesh.castShadow=!material.transparent
      scene.add(mesh)
      return mesh
    }
    if(material.userData.tile&&geo.type==='BoxGeometry'){
      const {position:p,normal:n,uv}=geo.attributes
      const size=material.userData.tile
      for(let i=0;i<uv.count;i++){
        const u=Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i)
        const v=Math.abs(n.getY(i))>.5?-p.getZ(i):p.getY(i)
        uv.setXY(i,(u+x)/size,(v+y)/size)
      }
    }
    geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(transform))
    geo.translate(x,y,z)
    if(!batches.has(material))batches.set(material,[])
    batches.get(material).push(geo.index?geo.toNonIndexed():geo)
  }
  function box(m,x,y,z,w,h,d,ry=0,rx=0,rz=0){
    place(new T.BoxGeometry(w,h,d),m,x,y,z,[rx,ry,rz])
  }
  function panel(m,x,y,z,w,h,ry=0,rx=0){
    place(new T.PlaneGeometry(w,h),m,x,y,z,[rx,ry,0])
  }
  const lathe=(m,x,y,z,points,rot)=>place(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),48),m,x,y,z,rot)
  const round=(m,x,y,z,r,h,top=r,rx=0,rz=0)=>place(new T.CylinderGeometry(top,r,h,36),m,x,y,z,[rx,0,rz])
  function line(m,r,points){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    place(new T.TubeGeometry(curve,points.length*6,r,10),m,0,0,0)
  }
  function seal(){
    for(const [material,entries] of batches){
      const mesh=new T.Mesh(mergeGeometries(entries),material)
      mesh.receiveShadow=true
      mesh.castShadow=!material.isMeshBasicMaterial
      scene.add(mesh)
    }
    batches.clear()
    return {scene,update(t){for(const animate of animated)animate(t)},dispose(){
      const surfaces=new Set()
      scene.traverse(node=>{
        node.geometry?.dispose()
        if(node.material)surfaces.add(node.material)
        node.shadow?.dispose()
      })
      maps.forEach(map=>map.dispose())
      surfaces.forEach(m=>m.dispose())
    }}
  }
  return {box,panel,lathe,round,place,line,light,mat,paint,seal,animated,scene,
    oak:mat(0xc9a17b,'wood'),pine:mat(0xf4cf9f,'wood'),wall:mat(0xd8c9ac,'plaster'),
    brass:mat(ink.brass,'plain',{roughness:.32,metalness:.34}),steel:mat(ink.metal,'plain',{roughness:.39,metalness:.33})}
}
