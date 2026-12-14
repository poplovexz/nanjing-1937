import * as T from 'three'
import {randomSeries,ramp,events} from './score.js'

export const cloudNoise=`
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 a=floor(p),b=fract(p);
 b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
}
float cloud(vec2 p){
 return .54*noise(p)+.26*noise(p*2.28)+.13*noise(p*5.21)+.07*noise(p*12.23);
}`
const vertexShader=`
varying vec3 pos;
void main(){
  pos=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`
export function atmosphericMaterial(fragment,clock,eventTime=clock){
  return new T.ShaderMaterial({vertexShader,uniforms:{clock,eventTime},depthWrite:true,side:T.DoubleSide,
    fragmentShader:`varying vec3 pos;
      uniform float clock,eventTime;
      ${cloudNoise}
      void main(){
        vec3 ray=normalize(pos-cameraPosition);
        vec3 sun=normalize(vec3(.34,.14,1.));
        float d=length(ray-sun);
        ${fragment}
        #include <colorspace_fragment>
      }`})
}
export const sky=`
  vec2 p=ray.xz/max(.086,ray.y+.081);
  float m=cloud(p*.96+vec2(clock*.023,0.));
  vec3 c=mix(vec3(.66,.647,.60),vec3(.107,.151,.193),smoothstep(-.1,.62,ray.y));
  c+=vec3(.39,.34,.28)*(m-.41);
  c+=vec3(1.,.76,.47)*(.009/(.011+d*d)+.91*(1.-smoothstep(.019,.023,d)))*(.3+m);
  float dist=atan(ray.x,ray.z)*6.;
  float ridge=.034+.078*cloud(vec2(dist,5.));
  c=mix(vec3(.39,.415,.435),c,smoothstep(ridge-.003,ridge+.001,ray.y));
  c=mix(vec3(.26,.307,.341),c,smoothstep(.004,.006,ray.y-.068*cloud(vec2(dist*1.35,1.))));
  gl_FragColor=vec4(c,1.);
`
const waves=`
  vec2 p=pos.xz*vec2(.68,3.51);
  float a=cloud(p+vec2(.11,-.55)*clock);
  float b=noise(p*vec2(2.5,3.6)+vec2(.1,.9)*clock);
  float crest=smoothstep(.61,.88,a*.8+b*.38);
  vec3 c=mix(vec3(.049,.08,.091),vec3(.297,.351,.377),a*.73+crest*.69);
  float wake=length(pos.xz-vec2((eventTime-50.)*.065,5.7));
  c*=1.-.62*(1.-smoothstep(.12,.28,wake))*step(50.,eventTime);
  c+=.044*step(50.,eventTime)*sin(wake*72.-clock*5.)*exp(-wake*2.4);
  float dx=abs(ray.x-sun.x);
  c+=vec3(1.,.76,.47)*smoothstep(.77,.02+dx*.3,dx)*pow(crest,4.)*.49;
  c=mix(c,vec3(.52,.54,.54),smoothstep(4.,125.,distance(cameraPosition,pos)));
  gl_FragColor=vec4(c,1.);
`

function vapor(scene,smouldering){
  const rng=randomSeries()
  const n=smouldering?76:36
  const pos=[],rate=[],size=[],shade=[]
  for(let i=0;i<n;i++){
    const x=smouldering?rng()*25-13:rng()*70-40
    const z=smouldering?-(1+rng()*4):-17-rng()*6
    pos.push(x,smouldering?.32:3.3,z)
    rate.push(rng())
    size.push(rng()*2.5+2)
    shade.push(rng())
  }
  const particles=new T.InstancedBufferGeometry()
  const quad=new T.PlaneGeometry(1,1)
  particles.setAttribute('position',quad.attributes.position)
  particles.setIndex(quad.index)
  particles.instanceCount=n
  for(const [key,v,dim] of [['origin',pos,3],['phase',rate,1],['radius',size,1],['shade',shade,1]])
    particles.setAttribute(key,new T.InstancedBufferAttribute(Float32Array.from(v),dim))
  const mat=new T.ShaderMaterial({
    uniforms:{elapsed:{value:0},intensity:{value:0},ground:{value:Number(smouldering)}},
    transparent:true,depthWrite:false,
    vertexShader:`
      uniform float elapsed;
      attribute float phase,radius,shade;
      attribute vec3 origin;
      varying float life,kind;
      varying vec2 coord;
      void main(){
        float k=fract(phase+elapsed*(.078+.034*shade));
        life=k;
        kind=shade;
        coord=position.xy;
        vec3 a=origin+vec3(k*k*4.,k*6.2,.24*sin(k*4.2));
        vec4 view=modelViewMatrix*vec4(a,1.);
        view.xy+=position.xy*(.49+k)*radius*1.4;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      uniform float intensity,elapsed,ground;
      varying float life,kind;
      varying vec2 coord;
      ${cloudNoise}
      void main(){
        vec2 p=coord;
        float m=cloud(p*4.+vec2(kind*51.,life*2.));
        float inside=1.-smoothstep(.06,.5,length(p)+.22*(.52-m));
        float alpha=inside*(.4+m)*(1.-life)*intensity*min(1.,life*12.);
        vec3 soot=vec3(.046,.044,.044)*(kind+.5);
        vec3 c=mix(vec3(.63,.195,.047),soot,smoothstep(.03,.195,life+.05*m)+(1.-ground)*.0);
        gl_FragColor=vec4(mix(soot,c,ground),alpha*.87);
        #include <colorspace_fragment>
      }`
  })
  const cloud=new T.Mesh(particles,mat)
  cloud.frustumCulled=false
  scene.add(cloud)
  return t=>{
    mat.uniforms.elapsed.value=t
    mat.uniforms.intensity.value=smouldering?ramp(events.fire,46,t):.8
    cloud.visible=mat.uniforms.intensity.value>0
  }
}

export function atmosphere(scene,quay=false){
  const clock={value:0},eventTime={value:0}
  const dome=new T.Mesh(new T.SphereGeometry(230,52,30),atmosphericMaterial(sky,clock))
  scene.add(dome)
  if(quay){
    const water=new T.Mesh(new T.PlaneGeometry(320,155),atmosphericMaterial(waves,clock,eventTime))
    water.rotation.x=-Math.PI/2
    water.position.set(0,-.132,77)
    scene.add(water)
  }
  scene.fog=new T.FogExp2(0xa7a9a9,quay?.019:.028)
  const smoke=vapor(scene,quay)
  return (t,waterTime=t)=>{clock.value=waterTime;eventTime.value=t;smoke(t)}
}
