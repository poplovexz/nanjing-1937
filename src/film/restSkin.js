import * as T from 'three'
import {textile} from './surface.js'
import matron from './resting-matron.webp?inline'
import group from './resting-faces.webp?inline'

const loader=new T.TextureLoader()
const map=async url=>{
  const image=await loader.loadAsync(url)
  image.colorSpace=T.SRGBColorSpace
  image.anisotropy=8
  return image
}
// A deep link can pause after a single frame. Decode both atlases once
// before any ward can construct its material, including the offline viewer.
const [atlas,primary]=await Promise.all([map(group),map(matron)])
const shared=`
  varying vec3 localSkin,atlasUV,faceKind;
`
const pigment=`
  #include <color_fragment>
  vec3 p=localSkin;
  vec2 pattern=vec2(p.x+.73*p.z,p.y+.43*p.z);
  float grain=texture2D(noiseMap,pattern*4.9).r-.5;
  float pore=texture2D(noiseMap,vec2(p.x-.61*p.z,p.y+.59*p.z)*17.).r-.5;
  float onSkin=step(.5,faceKind.z);
  float ageing=faceKind.x;
  float nose=(1.-smoothstep(.008,.023,abs(p.x)))*smoothstep(.088,.107,p.z);
  float lip=(1.-smoothstep(.014,.023,abs(p.x)))*(1.-smoothstep(.004,.013,abs(p.y+.064)))*smoothstep(.075,.09,p.z);
  float wet=onSkin*max(nose,lip*.72);
  float ear=onSkin*smoothstep(.058,.073,abs(p.x))*(1.-smoothstep(.02,.047,p.z));
  vec3 a=texture2D(restAtlas,atlasUV.xy).rgb;
  vec3 b=texture2D(restPrimary,atlasUV.xy).rgb;
  vec3 albedo=mix(a,b,step(1.5,faceKind.z));
  float mask=clamp(atlasUV.z,0.,1.);
  float detail=dot(albedo,vec3(.24,.64,.12));
  float strand=texture2D(noiseMap,vec2(p.x*31.-p.y*5.,p.y*1.4)).r-.5;
  float side=abs(p.x)/.066;
  float boundary=.055-.052*pow(min(side,1.),3.91)-.0022*cos(177.*p.x)-.002*sin(97.*p.x);
  float hairline=smoothstep(-.009,.008,p.y-boundary+.014*grain+.029*strand)*smoothstep(.019,.041,p.z);
  if(onSkin>.5){
    vec3 foundation=diffuseColor.rgb;
    vec3 scan=albedo*vec3(.96,.978,1.03);
    scan=mix(vec3(dot(scan,vec3(.27,.6,.13))),scan,.92);
    diffuseColor.rgb=mix(foundation*vec3(.93,.96,.98),scan,mask);
    float orbital=length(vec2((abs(p.x)-.028)/.021,p.y/.012));
    float ao=mix(clamp(faceKind.y,.22,1.),.958,(1.-smoothstep(.8,1.25,orbital))*smoothstep(.071,.084,p.z));
    diffuseColor.rgb*=vec3(pow(ao,.92),pow(ao,1.21),pow(ao,1.26));
    // Short transitional hairs on the skin just below the swept locks.
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.016,.012,.01)*(.8+strand),hairline*.98);
    float throat=smoothstep(.081,.121,-p.y)*(1.-smoothstep(.157,.19,-p.y));
    float arc=p.y+.009*cos(34.*p.x)+.003*sin(53.*p.z)+grain*.0006;
    float fold=exp(-pow(abs(arc+.121)*930.,2.))+.51*exp(-pow(abs(arc+.143)*810.,2.));
    diffuseColor.rgb*=1.-throat*(.055+.086*fold+.024*sin(157.*p.x));
    diffuseColor.rgb*=1.+(.32-.17*mask)*grain+.16*pore;
  }else{
    float comb=sin(p.x*1380.+p.y*434.+p.z*710.+grain*2.);
    diffuseColor.rgb*=clamp(.91+1.6*grain+.94*pore+.068*comb,.46,1.73);
    if(faceKind.z<-.5){
      float a=faceKind.y;
      float growth=faceKind.x;
      float roots=texture2D(noiseMap,vec2(a*.9,growth*.24)).r;
      float locks=texture2D(noiseMap,vec2(a*3.38,growth*.6)).r;
      float coverage=smoothstep(-.008,.127,growth+.17*(roots-.52)+.13*(locks-.5)+pore*.15);
      float temple=smoothstep(.01,.038,p.z);
      vec3 pigment=mix(vec3(.332,.19,.128)*(.84+grain*.54),vec3(.016,.012,.01)*(.8+strand),hairline);
      diffuseColor.rgb=mix(diffuseColor.rgb,pigment,temple*(1.-coverage));
      diffuseColor.rgb*=.67+.7*locks;
    }
  }
`
const relief=`
  #include <normal_fragment_maps>
  // DoubleSide reverses interpolated normals on the folded inner rim.
  // The closed lid and its underlying socket share one smooth normal field.
  float rim=length(vec2((abs(localSkin.x)-.028)/.023,localSkin.y/.014));
  if(onSkin>.5&&rim<1.06&&localSkin.z>.076&&dot(normal,vViewPosition)<0.)normal=-normal;
  // Derivative tangent frame in view space. Fade the pore normal below
  // pixel resolution and preserve the geometric normal at silhouettes.
  vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
  float range=smoothstep(.00016,.00094,max(length(dx),length(dy)));
  float height=onSkin*(.000061*pore+.000048*grain+.00021*detail*mask);
  vec3 t1=cross(dy,normal),t2=cross(normal,dx);
  float det=dot(dx,t1);
  vec3 surfaceGrad=(dFdx(height)*t1+dFdy(height)*t2)*sign(det);
  normal=normalize(normal-(1.-range)*surfaceGrad/max(abs(det),1e-9));
`
const fill=`
  #include <lights_fragment_end>
  // Approximate diffuse transmission and broad reflection of the ward's
  // window. The light stays in room space when the visitor walks around.
  vec3 eyeDir=normalize(vViewPosition);
  vec3 windowDir=normalize(mat3(viewMatrix)*vec3(-.64,.78,-.36));
  float facing=clamp(dot(normal,eyeDir),0.,1.);
  float incidence=dot(normal,windowDir);
  float wrap=clamp((incidence+.46)/1.46,0.,1.);
  float edge=pow(1.-facing,3.);
  float sheen=clamp(dot(normal,normalize(windowDir+eyeDir)),0.,1.);
  if(onSkin>.5){
    vec3 scatter=vec3(.124,.075,.053)*wrap;
    scatter+=vec3(.103,.042,.028)*ear*(.64+.36*max(-incidence,0.));
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*scatter;
    float fresnel=.22+.78*edge;
    float broad=pow(sheen,14.)*.064+pow(sheen,63.)*(.042+.14*wet);
    reflectedLight.indirectSpecular+=vec3(1.,.917,.874)*fresnel*(broad+.028*edge*wrap);
  }else{
    reflectedLight.indirectSpecular+=vec3(.035,.033,.031)*(.5*edge+.41*pow(sheen,19.))*wrap;
  }
`
export function patientSkin(){
  const mat=new T.MeshStandardMaterial({roughness:.57,vertexColors:true,side:T.DoubleSide})
  const maps={restAtlas:{value:atlas},restPrimary:{value:primary},noiseMap:{value:textile()}}
  mat.customProgramCacheKey=()=> 'ward-dermis'
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,maps)
    shader.vertexShader=shared+'attribute vec3 portrait,likeness;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        faceKind=portrait;
        atlasUV=likeness;
        localSkin=position;
      `)
    shader.fragmentShader=shared+'uniform sampler2D restPrimary,restAtlas,noiseMap;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',pigment)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(.67,.56+.068*ageing-.17*wet+.13*grain,onSkin);
      `)
      .replace('#include <normal_fragment_maps>',relief)
      .replace('#include <lights_fragment_end>',fill)
  }
  return mat
}
