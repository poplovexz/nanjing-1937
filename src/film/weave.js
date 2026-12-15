import * as T from 'three'
import {randomSeries,tau} from './score.js'
import {textile} from './surface.js'

// Thread counts are even so the over-under repeat joins across both edges.
// Slope, reflectance and yarn thickness share one linear, mipmapped texture.
const loom={pixels:512,warp:68,weft:60,variation:.16,fuzz:.12,anisotropy:4}
const swatches={
  cotton:{repeat:.075,relief:.29,contrast:.39,sheen:.095,roughness:.91,wear:.29},
  linen:{repeat:.096,relief:.34,contrast:.48,sheen:.085,roughness:.94,wear:.41},
  twill:{repeat:.082,relief:.33,contrast:.4,sheen:.14,roughness:.87,wear:.52}
}
const byte=n=>Math.round(255*T.MathUtils.clamp(n,0,1))
let cloth
export function weaveMap(){
  if(cloth)return cloth
  const {pixels:n,warp,weft,variation,fuzz}=loom
  const rng=randomSeries(),noise=()=>rng()-.5
  const warpTone=Array.from({length:warp},noise),weftTone=Array.from({length:weft},noise)
  const heights=new Float32Array(n*n),data=new Uint8Array(n*n*4)
  const index=(x,y)=>(x+n)%n+n*((y+n)%n)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i/n,y=j/n,k=index(i,j)
    const u=x*warp+.13*Math.sin(tau*(3*y+2*x))+.057*Math.cos(tau*(y*7-x*11))
    const v=y*weft+.14*Math.cos(tau*(5*x-y))+.06*Math.sin(tau*(x*11+y*4))
    const a=warpTone[(warp+Math.round(u))%warp],b=weftTone[(weft+Math.round(v))%weft]
    const cross=Math.cos(Math.PI*u)*Math.cos(Math.PI*v)
    const lengthwise=.5+.5*Math.cos(tau*u),across=.5+.5*Math.cos(tau*v)
    const fibre=fuzz*noise()+variation*(a+b)+.039*Math.cos(tau*(3*x+v*3))
    const h=Math.max(lengthwise+.52*cross,across-.52*cross)*.6
    heights[k]=h+.32*fibre
    data[k*4+2]=byte(.5+fibre+.53*(h-.58))
    data[k*4+3]=byte(h)
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=index(i,j)
    data[k*4]=byte(.5+heights[index(i+1,j)]-heights[index(i-1,j)])
    data[k*4+1]=byte(.5+heights[index(i,j+1)]-heights[index(i,j-1)])
  }
  cloth=new T.DataTexture(data,n,n)
  cloth.wrapS=cloth.wrapT=T.RepeatWrapping
  cloth.magFilter=T.LinearFilter
  cloth.minFilter=T.LinearMipmapLinearFilter
  cloth.generateMipmaps=true
  cloth.anisotropy=loom.anisotropy
  cloth.needsUpdate=true
  return cloth
}

const varyings=`
  varying vec3 yarnPoint,yarnWeight;
  varying mat3 yarnView;
`
const vertex=`
  #include <begin_vertex>
  mat3 localFrame=mat3(modelViewMatrix);
  #ifdef USE_INSTANCING
    localFrame*=mat3(instanceMatrix);
  #endif
  vec3 sizeInMetres=vec3(length(localFrame[0]),length(localFrame[1]),length(localFrame[2]));
  sizeInMetres=max(sizeInMetres,vec3(0.00001));
  yarnPoint=position*sizeInMetres;
  yarnView=mat3(localFrame[0]/sizeInMetres.x,localFrame[1]/sizeInMetres.y,localFrame[2]/sizeInMetres.z);
  vec3 w=abs(normal/sizeInMetres);
  w*=w;
  w*=w;
  yarnWeight=w/max(dot(w,vec3(1.)),1.e-9);
`
const dye=`
  #include <color_fragment>
  vec3 q=yarnPoint/boltWidth;
  vec4 wx=texture2D(fibres,q.zy),wy=texture2D(fibres,q.xz),wz=texture2D(fibres,q.xy);
  vec4 sampleYarn=wx*yarnWeight.x+wy*yarnWeight.y+wz*yarnWeight.z;
  vec2 bias=yarnPoint.xy+yarnPoint.z*vec2(.53,.84);
  float fade=texture2D(wearMap,bias*2.7).r-.5;
  float nap=texture2D(wearMap,bias*12.31).r-.5;
  diffuseColor.rgb*=1.+wear*(fade+.67*nap)+contrast*(sampleYarn.b-.5);
`
const relief=`
  #include <normal_fragment_maps>
  vec3 sx=vec3(0.,wx.g-.5,wx.r-.5);
  vec3 sy=vec3(wy.r-.5,0.,wy.g-.5);
  vec3 sz=vec3(wz.r-.5,wz.g-.5,0.);
  vec3 slope=yarnView*(yarnWeight.x*sx+yarnWeight.y*sy+yarnWeight.z*sz);
  normal=normalize(normal-relief*(slope-normal*dot(normal,slope)));
`
const scatter=`
  float glancing=1.-saturate(dot(normal,normalize(vViewPosition)));
  float lint=glancing*glancing*(.7+.5*sampleYarn.a);
  outgoingLight+=fibreSheen*lint*(.27*sqrt(diffuseColor.rgb)+.58*outgoingLight);
  #include <opaque_fragment>
`
export function woven(fabric,color=0xffffff){
  const {repeat,relief:height,contrast,sheen,roughness,wear}=swatches[fabric]
  const mat=new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide,vertexColors:true})
  mat.customProgramCacheKey=()=> 'woven-yarn'
  mat.onBeforeCompile=p=>{
    const inputs={boltWidth:repeat,relief:height,contrast,fibreSheen:sheen,wear,fibres:weaveMap(),wearMap:textile()}
    for(const [key,value] of Object.entries(inputs))p.uniforms[key]={value}
    p.vertexShader=varyings+p.vertexShader.replace('#include <begin_vertex>',vertex)
    p.fragmentShader=varyings+`
      uniform sampler2D fibres,wearMap;
      uniform float boltWidth,relief,contrast,fibreSheen,wear;
    `+p.fragmentShader
      .replace('#include <color_fragment>',dye)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.1*(.5-sampleYarn.a),.6,1.);')
      .replace('#include <normal_fragment_maps>',relief)
      .replace('#include <opaque_fragment>',scatter)
  }
  return mat
}
