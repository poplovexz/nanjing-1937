import * as T from 'three'
import {labels,frameAt,shots,length,ramp,config,references} from './score.js'
import {cast} from './figures.js'
import {place} from './places.js'
import {cue} from './blocking.js'

function typography(width,height){
  const element=document.createElement('canvas')
  element.width=width
  element.height=height
  const ctx=element.getContext('2d')
  const texture=new T.CanvasTexture(element)
  texture.colorSpace=T.SRGBColorSpace
  texture.generateMipmaps=false
  texture.minFilter=T.LinearFilter
  const scale=width/1920
  ctx.scale(scale,scale)
  function line(text,x,y,size,serif=false,align='center',col='#f6efe0'){
    ctx.fillStyle=col
    ctx.textAlign=align
    ctx.font=(serif?'600 ':'400 ')+size+'px '+(serif?'"Noto Serif CJK SC","Songti SC",serif':'"Noto Sans CJK SC","Microsoft YaHei",sans-serif')
    ctx.shadowColor='#0a0a0a'
    ctx.shadowBlur=5*scale
    ctx.shadowOffsetY=scale
    ctx.fillText(text,x,y)
  }
  let prior
  function draw(t){
    const shot=shots[frameAt(t)]
    const content=labels.find(([start,end])=>t>=start&&t<end)?.[2]??''
    const key=shot.id+content
    if(prior===key)return
    prior=key
    ctx.clearRect(0,0,1920,1080)
    if(shot.id==='intro'){
      line('南 京 大 屠 杀　 /　 幸 存 者 证 言',960,364,29)
      line('中 山 码 头',960,546,116,true)
      line('南京下关　·　一九三七年冬',960,653,32,true)
      line('三维情境复原　｜　含集体杀害场景和模拟枪声',960,951,26)
    }else if(shot.id==='end'){
      line('悼念南京大屠杀遇难同胞',960,302,55,true)
      ctx.fillStyle='#a65b41'
      ctx.fillRect(910,375,100,3)
      line('史 料 来 源',960,477,25)
      references.forEach(([org,title],i)=>{
        line(org+'　·　'+title,960,553+i*68,29,true)
      })
      line('人物为虚构形象。动线、人数、时长和布帽均为示意。',960,795,24)
      line('本片由 Three.js 制作，画面与声音均为模拟。',960,848,24)
    }else{
      ctx.fillStyle='#af503c'
      ctx.fillRect(79,91,5,27)
      line(shot.place,100,115,26,true,'left')
      line('三维复原　·　非原始影像',1840,114,21,false,'right','#f0ebe0')
      line(content,960,964,36)
    }
    texture.needsUpdate=true
  }
  return {texture,draw}
}

const grade=`
  varying vec2 v;
  uniform sampler2D art,textLayer;
  uniform float level,t,cover;
  void main(){
    vec3 c=texture2D(art,v).rgb;
    float lum=dot(c,vec3(.26,.63,.11));
    c=mix(vec3(lum),c,.82);
    c=vec3(1.)-exp(-c*1.46);
    c=c*vec3(.99,.99,.985)+vec3(.009,.015,.021)*exp(-lum*4.);
    c*=1.06-.86*pow(length(v-.5),2.);
    c*=.31+.69*smoothstep(.04,.22,v.y);
    c*=.59+.41*smoothstep(.04,.24,1.-v.y);
    c*=level;
    if(v.y<.054||v.y>.946)c=vec3(.003);
    vec4 a=texture2D(textLayer,v);
    c=mix(c,a.rgb,a.a);
    gl_FragColor=vec4(c*cover,1.);
    #include <colorspace_fragment>
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy+floor(t*24.),vec2(.06711,.005837))))-.5;
    gl_FragColor.rgb+=.032*grain;
  }`

export function cinema(canvas,width,height){
  const renderer=new T.WebGLRenderer({canvas,preserveDrawingBuffer:true,powerPreference:'high-performance'})
  renderer.setSize(width,height,false)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const target=new T.WebGLRenderTarget(width,height,{samples:2})
  const camera=new T.PerspectiveCamera(36,width/height,.041,370)
  const screen=new T.Scene()
  const final=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const titles=typography(width,height)
  const uniforms={art:{value:target.texture},textLayer:{value:titles.texture},level:{value:1},t:{value:0},cover:{value:1}}
  const pass=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:grade})
  screen.add(new T.Mesh(new T.PlaneGeometry(2,2),pass))
  const venues={}
  function render(t){
    const scene=cue(t,camera)
    const i=frameAt(t)
    const from=shots[i].time,to=shots[i+1]?.time??length
    const ending=scene.id==='end'
    if(!ending){
      if(!venues[scene.place]){
        const v=place(scene.place)
        v.draw=cast(v.scene,Math.max(20,scene.place==='wharf'?160:scene.list.length))
        venues[scene.place]=v
      }
      const v=venues[scene.place]
      v.update(t)
      v.draw(scene.list,t,camera)
      renderer.setRenderTarget(target)
      renderer.render(v.scene,camera)
    }
    titles.draw(t)
    uniforms.t.value=t
    uniforms.level.value=ending?0:scene.id==='intro'?.43:1
    const fade=i===0||ending?config.fade*1.8:config.fade
    uniforms.cover.value=ramp(from,from+fade,t)*ramp(to,to-fade,t)
    renderer.setRenderTarget(null)
    renderer.render(screen,final)
  }
  return {render,renderer}
}
