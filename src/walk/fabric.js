import * as T from 'three'
import {pathFor} from '../config.js'
import {materials} from './terrain.js'
import {kinds} from '../winter.js'
import {weather,textile} from '../film/surface.js'

function finish(material,repeat){
  material.customProgramCacheKey=()=> 'walk-surface'
  material.onBeforeCompile=p=>{
    p.uniforms.span={value:repeat}
    p.vertexShader='uniform float span; varying vec3 worldPoint;\n'+p.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vec4 pos=modelMatrix*instanceMatrix*vec4(position,1.);
      worldPoint=pos.xyz;
      vec3 axis=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
      vec2 coord=abs(axis.y)>.64 ? vec2(pos.x,-pos.z*sign(axis.y)):
        (abs(axis.z)>.68 ? vec2(pos.x*sign(axis.z),pos.y):vec2(-pos.z*sign(axis.x),pos.y));
      vNormalMapUv=vMapUv=coord/span;
    `)
    p.fragmentShader='varying vec3 worldPoint;\n'+p.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 point=worldPoint;
      float dirt=texture2D(map,point.xz*.051+point.y*.08).g;
      float damp=smoothstep(.0,1.25,point.y+dirt*.36);
      float aisle=1.-smoothstep(4.0,6.3,abs(point.x));
      float ground=step(point.y,.012);
      diffuseColor.rgb*=mix(.62+damp*.41,.89+.18*aisle,ground)*(.86+.88*dirt);
    `)
  }
  return material
}
export async function finishes(){
  const loader=new T.TextureLoader()
  const lib={}
  await Promise.all(Object.entries(materials).map(async ([key,m])=>{
    const [map,normalMap]=await Promise.all(['diff','nor_gl'].map(layer=>loader.loadAsync(pathFor('walk/'+key+'-'+layer+'.webp'))))
    map.colorSpace=T.SRGBColorSpace
    for(const t of [map,normalMap]){
      t.wrapS=t.wrapT=T.RepeatWrapping
      t.anisotropy=6
    }
    lib[key]=finish(new T.MeshStandardMaterial({color:m.tint,map,normalMap,roughness:.87,
      normalScale:new T.Vector2(m.bump,m.bump)}),m.repeat)
  }))
  for(const key of ['block','rod','rough','round','rim','ring','coat']){
    lib[key]=new T.MeshLambertMaterial()
    weather(lib[key])
  }
  const bark=new T.MeshStandardMaterial({roughness:.97,vertexColors:true,side:T.DoubleSide})
  bark.onBeforeCompile=program=>{
    program.uniforms.bark={value:textile()}
    program.vertexShader='varying vec3 barkPos;\n'+program.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nbarkPos=(instanceMatrix*vec4(position,1.)).xyz;')
    program.fragmentShader='uniform sampler2D bark; varying vec3 barkPos;\n'+program.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 cell=vec2(barkPos.x+barkPos.z*.75,barkPos.y*.27+barkPos.z*.21);
      float scale=texture2D(bark,cell*.78).r;
      float lines=texture2D(bark,cell*2.71+.21*scale).r;
      diffuseColor.rgb*=clamp(.93+2.7*(lines-.5)+1.43*(scale-.5),.26,1.95);
      diffuseColor.rgb*=mix(.52,1.,smoothstep(.05,.56,barkPos.y));
    `)
  }
  for(const kind of kinds)lib[kind]=bark
  return lib
}
export function signMaker(){
  const cache=new Map()
  return (kit,text,pos,w,h,vertical=true,light=false,finish)=>{
    const key=[text,vertical,light,finish].join()
    if(!cache.has(key)){
      const map=document.createElement('canvas')
      const size=128
      map.width=vertical?size:size*text.length
      map.height=vertical?size*text.length:size
      const c=map.getContext('2d')
      const gold=light?'#342a20':'#dec799'
      c.fillStyle=light?'#c9b991':'#281e18'
      c.fillRect(0,0,map.width,map.height)
      c.strokeStyle=c.fillStyle=gold
      c.lineWidth=3
      for(const gap of [5,10])c.strokeRect(gap,gap,map.width-gap*2,map.height-gap*2)
      c.font='bold 91px "Noto Serif CJK SC","STKaiti",serif'
      c.textBaseline='middle'
      c.textAlign='center'
      Array.from(text).forEach((ch,i)=>c.fillText(ch,vertical?size/2:size*(text.length-i-.5),vertical?size*(i+.5):size/2))
      if(finish==='wall'){
        // Painted directly on plaster. Mix a mottled base with patches of
        // worn lettering instead of putting pristine shop signs on the bank.
        const coating=light?'#877967':'#77685c'
        c.fillStyle=coating
        c.globalAlpha=.25
        c.fillRect(0,0,map.width,map.height)
        for(let i=0;i<map.width*14;i++){
          c.globalAlpha=kit.between(.08,.42)
          c.fillRect(kit.random()*map.width,kit.random()*map.height,kit.between(.6,4.4),kit.between(.6,2.6))
        }
        for(let y=0;y<map.height;y+=12){
          c.globalAlpha=.24
          c.fillStyle='#332d28'
          c.fillRect(0,y,map.width,1)
        }
      }
      const tex=new T.CanvasTexture(map)
      tex.colorSpace=T.SRGBColorSpace
      tex.anisotropy=8
      cache.set(key,new T.MeshLambertMaterial({map:tex}))
    }
    const id='牌匾'+key
    kit.signs[id]=cache.get(key)
    kit.add(id,0xffffff,pos,[w,h,.036])
  }
}
