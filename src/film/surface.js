import * as T from 'three'
import {randomSeries} from './score.js'

// Generate a mipmapped, tileable noise field just once per viewer.
let patina
export function textile(){
  if(patina)return patina
  const resolution=512
  const yarn=document.createElement('canvas')
  yarn.width=yarn.height=resolution
  const layer=document.createElement('canvas')
  const rng=randomSeries()
  const ctx=yarn.getContext('2d')
  for(let size=8;size<=resolution;size*=2){
    layer.width=layer.height=size
    const c=layer.getContext('2d')
    const image=c.createImageData(size,size)
    for(let i=0;i<image.data.length;i+=4){
      const value=Math.floor(rng()*256)
      image.data.set([value,value,value,255],i)
    }
    c.putImageData(image,0,0)
    ctx.globalAlpha=size===8?1:size===resolution?.26:.36
    ctx.drawImage(layer,0,0,resolution,resolution)
  }
  patina=new T.CanvasTexture(yarn)
  patina.wrapS=patina.wrapT=T.RepeatWrapping
  patina.anisotropy=4
  return patina
}
export function weather(material,cloth=false){
  material.customProgramCacheKey=()=>cloth?'woven':'stone'
  material.onBeforeCompile=program=>{
    program.uniforms.textureA={value:textile()}
    program.vertexShader='varying vec3 vp;\n'+program.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvp='+(cloth?'position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));':'(instanceMatrix*vec4(position,1.)).xyz;'))
    const sample=cloth?
      'vec2 surface=vec2(vp.x*1.16+vp.z*.95,vp.y*1.32+vp.z*.58);':
      'vec2 surface=vec2(vp.x*.36+vp.z*.091+vp.y*.14,vp.y*.36+vp.z*.31);'
    const amount=cloth?'1.23':'1.12'
    const detail=`
      #include <color_fragment>
      ${sample}
      float stain=texture2D(textureA,surface).r*.68+texture2D(textureA,surface*.263).r*.32;
      ${cloth?'float thread=sin(surface.y*1718.+stain*3.)*.063+cos(surface.x*1567.+surface.y*572.)*.046; stain+=thread*(1.-smoothstep(.001,.005,length(fwidth(surface))));':''}
      diffuseColor.rgb*=clamp(.96+${amount}*(stain-.5),.46,1.34);
    `
    program.fragmentShader='uniform sampler2D textureA; varying vec3 vp;\n'+program.fragmentShader.replace('#include <color_fragment>',detail)
  }
}
