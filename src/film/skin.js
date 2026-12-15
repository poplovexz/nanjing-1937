import * as T from 'three'
import {lid} from './rest.js'
import {textile} from './surface.js'
import base from './portraits.webp?inline'
import faces from './identities.webp?inline'

function srgb(url){
  const map=new T.TextureLoader().load(url)
  map.anisotropy=4
  map.colorSpace=T.SRGBColorSpace
  return map
}
const scalp=srgb(base),texture=srgb(faces)
const shared=`
  varying vec3 tile,facePos,identityUV;
  varying vec2 gaze;
`
const deformation=`
  #include <begin_vertex>
  tile=portrait;
  facePos=position;
  identityUV=likeness;
  gaze=vec2(glance,expression.w);
  float fx=abs(position.x);
  float eye=1.-smoothstep(.008,.019,abs(fx-.029));
  float eyelid=(1.-smoothstep(.012,.018,abs(fx-.029)))*(1.-smoothstep(.006,.014,abs(position.y)))*smoothstep(.072,.087,position.z);
  if(portrait.z>.5){
    float eyebrow=eye*(1.-smoothstep(.002,.018,abs(position.y-.014)))*smoothstep(.073,.086,position.z);
    transformed.y+=eyebrow*expression.z*(fx-.036)*.18;
    transformed.y-=eyelid*expression.x*(position.y+.002);
    transformed.x+=sign(position.x)*smoothstep(.021,.063,fx)*.0036*expression.w;
    transformed.z+=eyelid*expression.x*.002;
    float lip=(1.-smoothstep(.01,.036,fx))*smoothstep(.054,.077,-position.y);
    transformed.y-=lip*expression.y*.006;
  }else if(likeness.z<-.5){
    transformed.z-=expression.x*.032;
  }
`
const pigment=`
  #include <color_fragment>
  vec2 local=facePos.xy+vec2(facePos.z*.8,facePos.z*.413);
  vec2 patches=local*3.1+gaze.y*.37;
  float dust=texture2D(patina,patches).r;
  float fleck=texture2D(patina,local*13.7).r;
  if(identityUV.z<-.5){
    vec2 p=identityUV.xy*1000.;
    vec2 relative=p-vec2(gaze.x*1.98+gaze.y*.44,.38+gaze.x*.42);
    float iris=length(relative);
    float spoke=sin(49.*atan(relative.y,relative.x)+iris*2.7);
    vec3 amber=vec3(.058,.026,.012)*(.92+.22*spoke-.06*relative.y);
    vec3 irisColor=mix(amber,vec3(.006,.004,.003),smoothstep(3.6,5.15,iris));
    irisColor=mix(vec3(.003),irisColor,smoothstep(1.93,2.65,iris));
    float rim=1.-smoothstep(4.93,5.45,iris);
    vec3 sclera=vec3(.366,.297,.258);
    float occlusion=(1.-.54*smoothstep(-1.,3.1,p.y))*(1.-.61*smoothstep(6.,13.,abs(p.x)));
    diffuseColor.rgb=mix(sclera,irisColor,rim)*occlusion;
    diffuseColor.rgb+=vec3(.021,.023,.027)*rim*smoothstep(-1.,.9,p.y);
    diffuseColor.rgb+=vec3(.42,.4,.37)*(1.-smoothstep(.15,.66,length(relative-vec2(-1.68,1.26))));
  }else if(tile.z>.02){
    vec2 baseUV=tile.xy;
    #ifdef RECLINING
      // Unmapped neck vertices have zero UV weight. Renormalise across the
      // atlas boundary so no triangle samples the other portraits.
      baseUV/=tile.z;
    #endif
    vec3 wrap=texture2D(scalp,baseUV).rgb/vec3(.65,.414,.29);
    #ifdef RECLINING
      float cheek=smoothstep(-.109,-.067,facePos.y)+smoothstep(.028,.085,facePos.z);
      wrap=mix(vec3(1.),wrap,smoothstep(.55,1.,tile.z)*clamp(cheek,0.,1.));
    #endif
    vec3 photo=texture2D(identities,identityUV.xy).rgb;
    vec3 edge=diffuseColor.rgb*clamp(wrap,.19,1.42);
    vec3 relief=pow(max(photo,vec3(.001)),vec3(.91))*vec3(1.02,1.,.99);
    float shade=clamp(dot(diffuseColor.rgb,vec3(1.,1.2,1.1)),.36,1.02);
    diffuseColor.rgb=mix(edge,relief*(.43+.66*shade),identityUV.z);
    #ifdef RECLINING
      float u=(abs(facePos.x)-.0285)/lidCurve.x;
      float crease=facePos.y-lidCurve.y-lidCurve.z*u*u-lidCurve.w*u;
      float cover=(1.-smoothstep(.79,1.15,abs(u)))*smoothstep(.079,.09,facePos.z);
      float upper=1.-smoothstep(.001,.005,abs(crease-.0025));
      float lashes=1.-smoothstep(.00018,.0011+fwidth(crease),abs(crease));
      diffuseColor.rgb=mix(diffuseColor.rgb,edge*.88,cover*upper*.72);
      diffuseColor.rgb*=1.-.52*cover*lashes;
    #endif
    diffuseColor.rgb*=clamp(.99+.18*(dust-.5)+.12*(fleck-.5),.88,1.08);
  #ifdef RECLINING
  }else if(facePos.y<-.075&&facePos.z>-.05){
    float depth=smoothstep(.055,.145,-facePos.y);
    diffuseColor.rgb*=1.+(.29*(dust-.5)+.21*(fleck-.5))*depth;
  #endif
  }else if(facePos.y>.016){
    float worn=smoothstep(.029,.095,length(facePos.xz));
    float scratch=smoothstep(.62,.78,texture2D(patina,local*vec2(2.,18.)).r);
    diffuseColor.rgb*=1.+worn*((dust-.51)*.96+(fleck-.5)*.92+scratch*.44);
  }
`
export function skinMaterial({reclining=false}={}){
  const mat=new T.MeshStandardMaterial({roughness:.79,vertexColors:true,side:T.DoubleSide})
  if(reclining)mat.defines={RECLINING:1}
  mat.customProgramCacheKey=()=>reclining?'portrait-resting':'portrait-atlas'
  mat.onBeforeCompile=program=>{
    Object.assign(program.uniforms,{scalp:{value:scalp},patina:{value:textile()},identities:{value:texture}})
    if(reclining)program.uniforms.lidCurve={value:new T.Vector4(lid.span,lid.line,lid.bow,lid.corner)}
    program.vertexShader=shared+'attribute vec3 portrait,likeness;attribute vec4 expression;attribute float glance;\n'+
      program.vertexShader.replace('#include <begin_vertex>',deformation)
    program.fragmentShader=shared+'uniform vec4 lidCurve;uniform sampler2D scalp,patina,identities;\n'+
      program.fragmentShader.replace('#include <color_fragment>',pigment)
  }
  return mat
}
