import * as T from 'three'
import {qinhuai as q} from '../landmarks/qinhuai.js'
import {riverLayer} from './districts.js'
import {city,heightAt} from './terrain.js'
import {atmosphericMaterial,sky,cloudNoise} from '../film/air.js'
const seaLevel=heightAt(0,city.quay[1])-.14
const reflectionLayer=1
const waterVertex=`
uniform mat4 reflection;
uniform float clock;
varying vec4 uvMirror;
varying vec3 surface;
void main(){
 vec4 pos=modelMatrix*vec4(position,1.);
 vec2 p=pos.xz;
 pos.y+=.032*sin(dot(p,vec2(.92,1.6))+clock*1.16)+.023*cos(p.y*3.7+clock*1.9+.41*p.x)
       +.021*sin(.18*p.x+.72*p.y+clock*.73);
 surface=pos.xyz;
 uvMirror=reflection*pos;
 gl_Position=projectionMatrix*viewMatrix*pos;
}`
const waterFrag=`
uniform sampler2D mirror;
uniform float clock;
uniform float bank;
varying vec4 uvMirror;
varying vec3 surface;
${cloudNoise}
float swell(vec2 uv){
  vec2 r=uv*vec2(.59,1.59);
  vec2 src=r+vec2(clock*.24,clock*-.52);
  float wind=noise(r*.46-clock*.11);
  return noise(src+wind*1.84)*.57+noise(r.yx*2.46+wind*2.+clock*.57)*.26+
    noise(r*5.24+src*.14+clock*.57)*.13+noise(uv*13.1-clock*.29)*.064;
}
void main(){
 vec2 uv=surface.xz;
 float h=swell(uv);
 float depth=distance(cameraPosition,surface);
 float eps=.018+.001*min(35.,depth);
 vec2 grad=(vec2(swell(uv+vec2(eps,0)),swell(uv+vec2(0,eps)))-h)/eps;
 vec3 n=normalize(vec3(-grad.x*.137,1.,-grad.y*.139));
 vec3 eye=normalize(cameraPosition-surface);
 vec3 r=reflect(-eye,n);
 vec3 sun=normalize(vec3(.28,.22,-1.));
 float fresnel=.11+.74*pow(1.-max(0.,dot(n,eye)),3.);
 vec2 coords=uvMirror.xy/uvMirror.w*.5+.5;
 vec2 jitter=n.xz*vec2(.046,.095)*min(1.,10./depth);
 vec3 reflected=texture2D(mirror,clamp(coords+jitter,.004,.996)).rgb;
 vec3 deep=mix(vec3(.026,.054,.061),vec3(.115,.139,.126),h);
 vec3 c=mix(deep,reflected,fresnel);
 float sunlit=max(0.,dot(sun,r));
 c+=vec3(.97,.74,.51)*(.7*pow(sunlit,240.)+.12*pow(sunlit,26.));
 float foam=smoothstep(.49,.73,h)*exp(-abs(uv.y-bank)*1.95);
 c+=vec3(.69,.71,.65)*foam;
 c=mix(c,vec3(.49,.485,.462),smoothstep(33.,132.,depth));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`
function boat(kit,length){
  const {box,beam}=kit
  const wood=0x473022,soot=0x312a25
  for(let j=0;j<26;j++){
    const f=j/25,u=f*2-1,x=length*(f-.5)
    const height=.5+.47*u**4
    const wide=1.23-.985*Math.pow(Math.abs(u),3)
    box(soot,[x,height-.47,0],[length/24.7,.91,wide*1.8])
    for(const s of [-1,1])for(let row=0;row<5;row++){
      box(row%2?wood:0x5e4938,[x,height-.165*row,(wide-.034*row)*s],[length/24,.151,.115],[s*.19,0,0])
    }
  }
  for(let j=0;j<=16;j++){
    const a=Math.PI*j/16
    box(j%4?0x857453:0x453829,[1.25,.5+1.62*Math.sin(a),Math.cos(a)],[length*.43,.079,.309],[a,0,0])
  }
  beam(soot,[-2,0,0],[-2,5.31,0],.068)
  for(const s of [-1,1])beam(soot,[-2,5.3,0],[length*.45*s,.86,0],.016)
  beam(wood,[-length*.22,.86,.74],[-length*.39,-.33,2.84],.052)
}
export function waterside(scene,blocks){
  const [x,z]=city.quay
  const clock={value:0}
  const dome=new T.Mesh(new T.SphereGeometry(308,44,26),atmosphericMaterial(
    sky.replace('.66,.647,.60','.61,.597,.55').replace('.107,.151,.193','.13,.177,.209'),clock))
  dome.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('.34,.14,1.','.28,.22,-1.')
      .replace('atan(ray.x,ray.z)*6.','ray.x*6. + ray.z*3.5')
  }
  dome.layers.enable(reflectionLayer)
  dome.layers.enable(riverLayer)
  scene.add(dome)
  const land=blocks.kit(4203)
  for(let i=0;i<=city.edge-z;i++){
    const y=heightAt(0,z+i)
    land.panel('rubble',[0,y-.21,z+i],[340,.42,1.001],0x999899)
    land.box(0x635e56,[0,y-.082,z+i-.46],[340,.162,.09])
    for(let j=0;j<55;j++){
      const r=land.between(.035,.14)
      land.stone(0x726356,[land.between(-61,61),y+.014,z+i+land.between(-.38,.38)],[r,.043,r*.81])
    }
  }
  const dockX=-16
  for(const dx of [dockX,29]){
    for(let i=0;i<43;i++){
      land.panel('wood',[dx,seaLevel+.23+i*.006,z-i*.223],[2.71,.18,.212])
    }
    land.box(0x362e27,[dx,seaLevel+.22,z-11],[12,.7,3.1])
    for(let j=0;j<15;j++)land.panel('wood',[dx,seaLevel+.58,z-9.52-j*.212],[12,.08,.204])
    for(const s of [-1,1]){
      for(let i=0;i<=9;i++){
        const centre=dx+s*1.29,h=seaLevel+.21+.028*i
        land.beam(0x332f2c,[centre,h-.66,z-i],[centre,h+1.17,z-i],.069)
        if(i===9)break
        for(const dir of [1,-1]){
          land.beam(0x4b443d,[centre,h+.54+.43*dir,z-i],[centre,h+.57-.43*dir,z-i-1],.032)
        }
        land.beam(0x372f27,[centre,h+1.16,z-i],[centre,h+1.19,z-i-1],.061)
      }
    }
  }
  for(let i=-10;i<11;i++){
    const a=i*5.2+2
    if(Math.abs(a-dockX)<2||Math.abs(a-29)<2)continue
    land.beam(0x443124,[a,seaLevel-.54,z-.7],[a,seaLevel+1.53,z-.7],.15)
    for(let j=0;j<7;j++)land.add('ring',0x917357,[a,seaLevel+.81+.043*j,z-.7],[.172,.172,.172],[Math.PI/2,0,0])
  }
  const dock=blocks.store(land,'江岸与木栈桥')
  dock.traverse(m=>m.layers.enable(reflectionLayer))
  const boats=[[-24,-98,10.6,.24],[21,-105,9.3,-.46],[-42,-115,14,.12],[44,-121,12,.61]].map(([bx,bz,len,angle],i)=>{
    const k=blocks.kit(i)
    boat(k,len)
    const g=blocks.store(k,'木船')
    g.traverse(m=>m.layers.enable(reflectionLayer))
    g.position.set(bx,seaLevel,bz)
    g.rotation.y=angle
    return g
  })
  const capture=new T.WebGLRenderTarget(768,432,{type:T.HalfFloatType})
  const mirrored=new T.PerspectiveCamera()
  const reflection={value:new T.Matrix4()}
  const surface=bank=>new T.ShaderMaterial({vertexShader:waterVertex,fragmentShader:waterFrag,
    uniforms:{mirror:{value:capture.texture},clock,reflection,bank:{value:bank}}})
  const sea=new T.Mesh(new T.PlaneGeometry(400,205,260,144),
    surface(z-.43))
  sea.rotation.x=-Math.PI/2
  sea.position.set(0,seaLevel,z-.395-102.5)
  scene.add(sea)
  // The canal and the Yangtze are separate water planes. Reuse the
  // reflection buffer when only one is visible at street level.
  const canal=new T.Mesh(new T.PlaneGeometry(q.east-q.west,q.opposite-q.bank,74,38),surface(q.bank))
  canal.rotation.x=-Math.PI/2
  canal.position.set((q.east+q.west)/2,q.water,(q.bank+q.opposite)/2)
  scene.add(canal)
  const direction=new T.Vector3()
  return (t,camera,renderer,above)=>{
    clock.value=t
    dome.position.copy(camera.position)
    boats.forEach((b,i)=>{b.position.y=seaLevel+.052*Math.sin(t*1.62+i);b.rotation.z=.019*Math.sin(t*1.11+i);b.rotation.x=.043*Math.cos(t*1.53+i)})
    const south=camera.position.z>(q.bank+z)/2+25
    sea.visible=above||!south
    canal.visible=above||south
    mirrored.copy(camera)
    mirrored.layers.set(south?riverLayer:reflectionLayer)
    mirrored.position.y=2*(south?q.water:seaLevel)-camera.position.y
    camera.getWorldDirection(direction)
    direction.y*=-1
    mirrored.lookAt(direction.add(mirrored.position))
    mirrored.updateMatrixWorld()
    reflection.value.multiplyMatrices(mirrored.projectionMatrix,mirrored.matrixWorldInverse)
    const shadows=renderer.shadowMap.enabled
    renderer.shadowMap.enabled=false
    renderer.setRenderTarget(capture)
    renderer.render(scene,mirrored)
    renderer.setRenderTarget(null)
    renderer.shadowMap.enabled=shadows
  }
}
