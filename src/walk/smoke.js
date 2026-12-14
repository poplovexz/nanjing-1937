import {arsonSites} from './loot.js'
import * as T from 'three'
import {randomSeries,ramp} from '../film/score.js'
import {cloudNoise} from '../film/air.js'

const vertexShader=`
uniform float tick,shore;
attribute vec4 source;
attribute vec4 seed;
attribute float growth;
varying vec2 planar;
varying float progress,heat,salt,fog,level;
void main(){
 bool flame=seed.w>.5;
 float k=fract(seed.x+tick*(flame?.72+seed.z*.33:.062+.034*seed.z));
 vec3 pos=source.xyz;
 float scale=abs(source.w)*growth;
 level=source.w<0.?shore:growth;
 pos.x+=(seed.y-.5)*scale*2.+k*k*(flame?.3:8.)*scale;
 pos.z+=(seed.z-.5)*scale*3.1+sin(seed.y*31.+k*6.)*.39*scale;
 pos.y+=k*(flame?1.95+seed.y*1.8:14.+seed.y*9.)*scale;
 vec4 v=modelViewMatrix*vec4(pos,1.);
 vec2 sz=flame?vec2(1.06,1.84)*(1.15-k*.67):vec2(1.65+7.5*k);
 v.xy+=position.xy*sz*scale;
 planar=position.xy;
 heat=seed.w; salt=seed.y;
 progress=k;
 fog=exp(-.000056*v.z*v.z);
 gl_Position=projectionMatrix*v;
}`
const fragmentShader=`
varying vec2 planar;
varying float progress,heat,salt,fog,level;
${cloudNoise}
void main(){
 vec2 p=planar;
 float m=cloud(p*4.5+vec2(salt*48.,progress*3.4));
 float a=(1.-smoothstep(.03,.49,length(p)+.25*(.55-m)))*level;
 if(heat>.5)a*=smoothstep(.17,.64,m+.15-progress*.26);
 float k=progress;
 vec3 c=mix(vec3(.038,.032,.031),vec3(.165,.162,.157),m*k);
 if(heat>.5){
   c=mix(vec3(1.,.76,.21),vec3(1.,.072,.003),smoothstep(.11,.81,k+.22-m*.25));
   a*=sin(k*3.14)*1.39;
 }else{
   a*=smoothstep(.0,.09,k)*(1.-k)*(.58+.3*m);
 }
 gl_FragColor=vec4(mix(vec3(.36,.34,.31),c,fog),a*fog);
 #include <colorspace_fragment>
}`
export function fire(scene,flames){
  const rnd=randomSeries()
  const source=[],seed=[]
  const fires=flames.map(([x,z])=>[x,.37,z,.75+rnd()*.84])
  fires.push([-4,-.69,-79,-.46],[1,-.94,-81,-.56],[9,-.79,-80,-.53],[16,-.68,-79,-.55])
  const sites=arsonSites()
  const particles=48
  const first=fires.length*particles
  for(const site of sites)fires.push(site.origin)
  const growth=new Float32Array(fires.length*particles).fill(1)
  const burn=new T.InstancedBufferAttribute(growth,1).setUsage(T.DynamicDrawUsage)
  for(const origin of fires)for(let i=0;i<particles;i++){
    source.push(...origin)
    seed.push(rnd(),rnd(),rnd(),i<19?0:1)
  }
  const g=new T.InstancedBufferGeometry()
  const quad=new T.PlaneGeometry()
  g.setIndex(quad.index)
  g.setAttribute('position',quad.attributes.position)
  const positions=new T.InstancedBufferAttribute(new Float32Array(source),4).setUsage(T.DynamicDrawUsage)
  g.setAttribute('source',positions)
  g.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(seed),4))
  g.setAttribute('growth',burn)
  g.instanceCount=seed.length/4
  const tick={value:0},shore={value:0}
  const smoke=new T.Mesh(g,new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{tick,shore},transparent:true,depthWrite:false}))
  smoke.renderOrder=2
  smoke.frustumCulled=false
  scene.add(smoke)
  const glows=Array.from({length:3},()=>{
    const light=new T.PointLight(0xff762d,12,9,1.74)
    scene.add(light)
    return light
  })
  return (time,river,eye,elapsed)=>{
    let moving=false
    for(const [i,site] of sites.entries()){
      const begin=first+i*particles
      const value=site.strength(elapsed)
      if(site.moving&&value>0){
        const [x,y,z]=site.moving(site.time(elapsed))
        for(let j=begin;j<begin+particles;j++)positions.setXYZ(j,x,y,z)
        site.origin.splice(0,3,x,y,z)
        moving=true
      }
      growth.fill(value,begin,begin+particles)
      site.origin[4]=value*Math.min(1,site.origin[3])
    }
    if(moving)positions.needsUpdate=true
    burn.needsUpdate=true
    tick.value=time
    shore.value=ramp(38.75,40.5,river)
    const distance=([x,y,z])=>(x-eye.x)**2+(z-eye.z)**2
    const lit=fires.filter(f=>f[4]!==0).sort((a,b)=>distance(a)-distance(b))
    for(const [i,l] of glows.entries()){
      const [x,y,z,k,brightness=1]=lit[i]
      l.position.set(x,y+1.51,z)
      l.intensity=brightness*(k<0?shore.value:1)*(24+Math.sin(time*13+z)*3+Math.cos(time*15.2+x)*4)
    }
  }
}
