import * as T from 'three'
import {atelier,cube,sphere,cyl,mesh} from '../film/needle.js'
import {tau} from '../film/score.js'
import {textile} from '../film/surface.js'
import {incidentConfig} from './incidents.js'

// Generic period vehicle for the reconstructed street. Model-space origin
// and load plane are shared with the actors and the collision rectangle.
const truck=incidentConfig.lorry
const half=Math.PI/2,sides=[-1,1]
const pigment={
  panel:0x59604b,hood:0x525541,edge:0x787762,iron:0x343331,shadow:0x1c1a19,
  rubber:0x292627,tread:0x302c2a,chrome:0xa59b82,dust:0x675746,bolt:0x97917c,
  lens:0xd3bd91,glass:0x4f5a58,leather:0x3d3025,red:0x8d382b
}
const c=pigment
const axles=[-1.783,1.51],radius=.425
const front=-truck.length/2
function wheel(k,side,z){
  const x=.846*side
  const face=[0,0,half]
  const radial=(a,r,offset)=>[x+offset*side,radius+r*Math.cos(a),z+r*Math.sin(a)]
  function disk(color,r,thick,offset){
    k.add(new T.CylinderGeometry(r,r,thick,36),color,radial(0,0,offset),[1,1,1],face)
  }
  function ring(tint,r,t,offset){
    k.add(new T.TorusGeometry(r,t,7,40),tint,radial(0,0,offset),[1,1,1],[0,half,0])
  }
  const section=[[.23,-.108],[.245,-.128],[.29,-.136],[.364,-.128],[.398,-.103],
    [.413,-.085],[.414,.085],[.398,.103],[.364,.128],[.29,.136],[.245,.128],[.23,.108]]
  k.add(new T.LatheGeometry(section.map(p=>new T.Vector2(...p)),40),c.rubber,[x,radius,z],[1,1,1],face)
  for(let i=0;i<36;i++){
    const a=i*tau/36
    for(const dir of sides){
      k.add(cube,c.tread,radial(a,.414,dir*.055),[.095,.022,.046],[a,dir*.22,0])
    }
  }
  ring(c.tread,.374,.004,.122)
  ring(c.tread,.311,.004,.134)
  ring(c.tread,.289,.005,.134)
  disk(c.iron,.24,.212,0)
  disk(c.panel,.223,.044,.111)
  ring(c.edge,.228,.012,.138)
  ring(c.iron,.201,.011,.135)
  disk(c.hood,.146,.039,.151)
  disk(c.iron,.086,.038,.177)
  disk(c.panel,.068,.028,.204)
  const stud=new T.CylinderGeometry(.015,.016,.024,6)
  for(let i=0;i<8;i++){
    const a=i*tau/8
    k.add(cyl,c.shadow,radial(a,.178,.134),[.019,.006,.033],[a,0,half])
    k.add(stud,c.bolt,radial(a,.108,.178),[1,1,1],face)
  }
}
function fender(k,side,z,leading){
  const path=[],verts=[],idx=[]
  const width=leading?.46:.335,x=side*(leading?.812:.858)
  const section=[[-.5,-.019],[-.5,.004],[-.467,.022],[.43,.022],[.5,0],[.5,-.043],[.47,-.051],[.433,-.035],[.426,-.012]]
  for(let i=0;i<=22;i++){
    const a=(leading?-.98:-1.13)+i*(leading?2.19:2.26)/22
    const r=leading?.576:.503
    const s=Math.sin(a),t=Math.cos(a)
    for(const [j,[u,v]] of section.entries()){
      const corner=[x+side*width*u,radius+t*(r+v),z+s*(r+v)]
      const n=verts.length/3
      if(j===5)path.push(corner)
      verts.push(...corner)
      if(i&&j){
        const m=n-section.length
        idx.push(m-1,n-1,n,m-1,n,m)
      }
    }
  }
  k.add(mesh(verts,idx),leading?c.hood:c.iron)
  k.line(path,.009,c.edge)
  if(!leading)k.add(cube,c.rubber,[x,.404,z+.517],[width,.397,.023],[.08,0,0])
}
function carriage(k){
  const {round,add}=k
  const {width,length}=truck
  for(const side of sides){
    round(c.iron,[side*.5,.58,0],[.104,.193,length-.17],.017)
    round(c.iron,[side*.881,.593,-.613],[.348,.083,1.26],.021)
    for(let i=0;i<6;i++)add(cube,c.edge,[side*(.789+i*.04),.642,-.6],[.011,.012,1.07])
    round(c.hood,[side*.798,.553,.44],[.36,.392,.84],.092)
    for(const z of [.17,.71])round(c.iron,[side*.798,.553,z],[.377,.405,.063],.025)
    for(const z of axles){
      wheel(k,side,z)
      fender(k,side,z,z<0)
    }
    round(c.iron,[side*.438,.55,front-.02],[.111,.118,.32],.012)
    round(c.iron,[side*.766,.716,length/2-.024],[.222,.153,.137],.025)
    round(c.red,[side*.766,.716,length/2+.045],[.159,.094,.036],.013)
    for(const z of [front-.21,length/2+.038]){
      for(const dx of [.45,.79])add(cyl,c.bolt,[side*dx,.563,z],[.017,.02,.017],[half,0,0])
    }
  }
  for(const z of axles)add(cyl,c.iron,[0,radius,z],[.082,1.75,.082],[0,0,half])
  round(c.iron,[0,.553,front-.151],[width+.119,.132,.124],.027)
  round(c.iron,[0,.553,length/2-.036],[width,.148,.14],.023)
  round(c.shadow,[0,.691,length/2-.041],[.383,.163,.081],.011)
  round(c.iron,[0,.845,-.83],[1.51,.4,2.91],.055)
}
function bonnet(k){
  const {round,line,add}=k
  const z=front-.073
  round(c.hood,[0,1.175,front+.541],[1.148,.788,1.244],.173)
  round(c.edge,[0,1.158,z],[1.02,.804,.111],.136)
  round(c.shadow,[0,1.154,z-.043],[.948,.738,.092],.119)
  for(let j=-15;j<=15;j++){
    const h=.674-.049*(Math.abs(j)/15)**6
    add(cube,c.edge,[j*.029,1.151,z-.096],[.009,h,.019])
  }
  round(c.chrome,[0,1.15,z-.11],[.027,.706,.027],.006)
  add(cyl,c.iron,[0,1.554,z+.11],[.052,.06,.052])
  add(cyl,c.chrome,[0,1.593,z+.11],[.048,.02,.048])
  line([[0,1.554,z+.014],[0,1.573,z+.26],[0,1.575,z+1.02]],.009,c.edge)
  for(const d of sides){
    const x=.756*d
    for(let i=0;i<12;i++){
      const y=z+.237+i*.054
      add(cube,c.shadow,[d*.576,1.267,y],[.013,.326,.028],[.174,0,0])
      add(cube,c.edge,[d*.584,1.264,y+.018],[.019,.327,.012],[.174,0,0])
    }
    line([[x,1.25,z+.229],[x,1.03,z+.35],[d*.5,.875,z+.396]],.024,c.iron)
    add(sphere,c.hood,[x,1.234,z+.245],[.161,.161,.207])
    add(cyl,c.iron,[x,1.234,z+.13],[.154,.104,.154],[half,0,0])
    add(new T.TorusGeometry(.146,.016,7,28),c.chrome,[x,1.234,z+.069])
    add(sphere,c.lens,[x,1.234,z+.075],[.141,.141,.037])
    for(let i=-5;i<=5;i++){
      const v=i/6,h=.214*Math.sqrt(1-v*v)
      add(cube,0xb69d74,[x+v*.127,1.234,z+.038+.014*v*v],[.003,h,.003])
    }
  }
}
function cab(k,glass){
  const {round,add,line}=k
  round(c.panel,[0,1.201,-.855],[1.728,.896,1.206],.103)
  round(c.panel,[0,1.92,-.283],[1.699,.711,.104],.05)
  round(c.iron,[0,1.879,-.264],[.943,.351,.138],.047)
  glass.round(c.glass,[0,1.879,-.246],[.873,.298,.132],.04)
  round(c.hood,[0,2.254,-.818],[1.864,.173,1.389],.081)
  round(c.edge,[0,2.202,-.824],[1.888,.037,1.41],.015)
  round(c.iron,[0,1.69,-.674],[1.514,.43,.198],.089)
  round(c.leather,[0,1.47,-.89],[1.478,.183,.609],.069)
  round(c.hood,[0,1.894,-1.397],[.049,.627,.065],.012,[-.21,0,0])
  for(const d of sides){
    const x=.85*d
    glass.round(c.glass,[d*.405,1.896,-1.385],[.774,.599,.023],.009,[-.21,0,0])
    glass.round(c.glass,[x,1.907,-.837],[.022,.597,.979],.011)
    round(c.panel,[d*.802,1.898,-1.385],[.107,.67,.092],.032,[-.21,0,0])
    round(c.panel,[x,1.912,-.348],[.069,.603,.141],.019)
    round(c.iron,[x,1.893,-1.116],[.031,.598,.033],.009)
    round(c.shadow,[x,1.233,-.815],[.043,.79,.953],.02)
    round(c.panel,[x,1.236,-.815],[.057,.769,.929],.026)
    round(c.edge,[d*.878,1.619,-.848],[.024,.044,1.072],.011)
    round(c.iron,[d*.894,1.49,-.531],[.051,.03,.152],.013)
    for(const y of [.975,1.453])round(c.iron,[d*.887,y,-1.281],[.031,.094,.049],.01)
    for(const h of [1.57,1.81]){
      line([[x,h,-1.256],[d*1.05,1.93,-1.297],[d*1.113,2,-1.31]],.013,c.iron)
    }
    round(c.iron,[d*1.124,2.015,-1.303],[.173,.251,.061],.03,[0,-d*.48,0])
    glass.round(c.glass,[d*1.107,2.015,-1.271],[.141,.227,.019],.009,[0,-d*.48,0])
    line([[d*.23,1.634,-1.474],[d*.494,1.835,-1.426],[d*.691,1.991,-1.396]],.009,c.iron)
    line([[d*.39,1.743,-1.455],[d*.657,1.959,-1.411]],.016,c.shadow)
  }
  add(new T.TorusGeometry(.175,.015,6,24),c.iron,[.426,1.672,-1.119],[1,1,1],[-.73,0,0])
  add(cyl,c.iron,[.426,1.483,-1.209],[.03,.415,.03],[.56,0,0])
}
function bed(k){
  const {round,add}=k
  const {deck,width,length}=truck
  const tail=length/2
  for(const d of sides){
    const x=d*(width/2-.009)
    round(c.iron,[d*.834,deck-.113,.996],[.13,.128,2.73],.012)
    for(const z of [-.241,.62,1.45,tail-.092]){
      round(c.iron,[x,deck+.312,z],[.078,.939,.096],.011)
      for(const y of [.09,.281,.48,.69])add(cyl,c.bolt,[x+d*.04,deck+y,z],[.016,.017,.016],[0,0,half])
    }
    round(c.hood,[d*.906,deck+.782,1],[.12,.044,2.748],.017)
    round(c.iron,[d*.892,deck+.387,tail],[.129,.814,.051],.013)
    for(const y of [.098,.682])add(cyl,c.bolt,[d*.892,deck+y,tail+.029],[.017,.012,.017],[half,0,0])
    for(const x of [.415,.81]){
      round(c.iron,[x*d,deck-.068,tail],[.093,.273,.043],.011)
      add(cyl,c.edge,[x*d,deck+.012,tail+.027],[.025,.163,.025],[0,0,half])
    }
    for(const z of [.23,.97])for(const side of sides){
      round(c.iron,[d*.38+side*.267,deck+.29,z],[.032,.603,.715],.014)
    }
    add(sphere,d>0?0x847053:0x88795c,[d*.349,deck+.77,.76],[.409,.237,.561])
  }
}
function finish(glass){
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:glass?.24:.71,
    metalness:glass?.12:.18,transparent:glass,depthWrite:!glass,opacity:glass?.77:1})
  mat.customProgramCacheKey=()=>glass?'weathered-window':'weathered-body'
  mat.onBeforeCompile=p=>{
    p.uniforms.noise={value:textile()}
    p.vertexShader='varying vec3 localPoint;\n'+p.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nlocalPoint=position;')
    const paint=`
      float grit=texture2D(noise,uvs*3.81).r;
      float rust=smoothstep(.59,.79,texture2D(noise,uvs*.78).r*.5+grit*.53);
      float wear=smoothstep(.34,.81,texture2D(noise,uvs*vec2(2.61,.36)).r);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.118,.065,.037),rust*.71);
      diffuseColor.rgb*=.88+.42*wear+(grit-.5)*.91;
      float mud=1.-smoothstep(.08,1.3,localPoint.y+.75*(grit-.5));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.196,.142,.1),mud*wear*.62);
    `
    const reflection=`
      vec3 light=reflect(-normalize(vViewPosition),normalize(vNormal));
      float slope=smoothstep(-.13,.19,light.y+texture2D(noise,uvs*.83).r*.316);
      diffuseColor.rgb=mix(diffuseColor.rgb*.55,vec3(.45,.45,.412),slope*.77);
    `
    p.fragmentShader='uniform sampler2D noise;varying vec3 localPoint;\n'+p.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\nvec2 uvs=localPoint.xy+localPoint.z*vec2(.826,.17);'+(glass?reflection:paint))
  }
  return mat
}
function contact(){
  const shadow=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{axles:{value:new T.Vector2(...axles)}},
    vertexShader:`varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;
      uniform vec2 axles;
      void main(){
        vec2 offset=abs(p)-vec2(.52,1.5);
        float body=1.-smoothstep(.0,.88,length(max(offset,0.)));
        vec2 dist=abs(-p.y-axles);
        vec2 wheel=vec2((abs(p.x)-.846)*1.2,min(dist.x,dist.y));
        float tire=1.-smoothstep(.1,.41,length(wheel));
        gl_FragColor=vec4(.014,.011,.009,.49*body+.43*tire);
        #include <colorspace_fragment>
      }`
  })
  const plane=new T.Mesh(new T.PlaneGeometry(truck.width*1.6,truck.length*1.1),shadow)
  plane.rotation.x=-half
  plane.position.y=.009
  return plane
}
export function buildTruck(){
  const k=atelier(),glass=atelier()
  carriage(k)
  cab(k,glass)
  bonnet(k)
  bed(k)
  const group=new T.Group()
  group.name='街边货车'
  for(const kit of [k,glass]){
    const part=new T.Mesh(kit.close(),finish(kit===glass))
    part.castShadow=kit!==glass
    part.receiveShadow=true
    group.add(part)
  }
  group.add(contact())
  return group
}
