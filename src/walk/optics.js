import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// Distances are in scene metres. Zooming the existing lens enables close focus.
export const lens={
  contactRadius:.19,contrast:1.073,occlusion:.72,focusStart:.92,focusFull:.66,
  iris:3.5,samples:2,exportSamples:0
}
const vertexShader=`
  varying vec2 screenUV;
  void main(){
    screenUV=uv;
    gl_Position=vec4(position.xy,0.,1.);
  }`
const fragmentShader=`
  varying vec2 screenUV;
  uniform sampler2D image,depth;
  uniform vec2 pixel,clip;
  uniform float focal,nearFocus,scale,contactRadius,contrast,occlusion;
  const float golden=2.39996323;
  float rangeAt(vec2 coord){
    float d=texture2D(depth,coord).x;
    return clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
  }
  // Paired taps cancel the slope of walls, floors and other receding surfaces.
  float shade(vec2 coord,float z){
    float reach=clamp(contactRadius*focal/z,3.,36.);
    float sum=0.;
    float spread=z/focal;
    for(int i=0;i<6;i++){
      float n=float(i);
      float angle=n*golden;
      float r=reach*(.121+.159*n);
      vec2 offset=pixel*vec2(cos(angle),sin(angle))*r;
      vec2 delta=z-vec2(rangeAt(coord+offset),rangeAt(coord-offset));
      vec2 slope=delta*inversesqrt(delta*delta+vec2(spread*spread*r*r));
      vec2 attenuate=1.-smoothstep(vec2(.01),vec2(contactRadius*1.44),abs(delta));
      sum+=max(0.,dot(attenuate,slope)-.09);
    }
    return 1.-occlusion*min(.65,sum/6.)*(1.-smoothstep(9.,29.,z));
  }
  vec3 focus(vec3 base,vec2 uv,float z){
    float subject=rangeAt(vec2(.5));
    float radius=nearFocus*scale*clamp((z-subject)*1.85/z,0.,1.)*(1.-smoothstep(3.,9.,subject));
    if(radius<.6)return base;
    vec3 color=base;
    float weight=1.;
    for(int i=1;i<=12;i++){
      float f=float(i);
      vec2 at=uv+pixel*radius*sqrt(f/12.)*vec2(cos(f*golden),sin(f*golden));
      float blend=smoothstep(subject-.09,subject+.13,rangeAt(at));
      color+=texture2D(image,at).rgb*blend;
      weight+=blend;
    }
    return color/weight;
  }
  void main(){
    vec2 uv=screenUV;
    float z=rangeAt(uv);
    vec3 color=texture2D(image,uv).rgb;
    if(nearFocus>0.)color=focus(color,uv,z);
    if(z<29.)color*=shade(uv,z);
    // Cooler skylight in shadows, warm sun on the high values. Work in linear space.
    float luma=dot(color,vec3(.2126,.7152,.0722));
    color*=mix(vec3(.93,.984,1.11),vec3(1.055,1.018,.965),smoothstep(.015,.36,luma));
    color=pow(max(color/.2,vec3(0.)),vec3(contrast))*.2;
    color+=vec3(.0024,.0028,.0036);
    vec2 ray=uv-.5;
    color*=1.-.19*smoothstep(.068,.5,dot(ray,ray));
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`
export function optics(renderer){
  const size=new T.Vector2()
  const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:lens.samples})
  const uniforms={
    image:{value:target.texture},depth:{value:target.depthTexture},pixel:{value:new T.Vector2()},
    clip:{value:new T.Vector2()},focal:{value:0},scale:{value:0},nearFocus:{value:0},
    contactRadius:{value:lens.contactRadius},contrast:{value:lens.contrast},occlusion:{value:lens.occlusion}
  }
  const screen=new FullScreenQuad(new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
    depthTest:false,depthWrite:false}))
  return (scene,camera,zoom,capture)=>{
    const {x,y}=renderer.getDrawingBufferSize(size)
    target.samples=capture?lens.exportSamples:Math.min(renderer.capabilities.maxSamples,lens.samples)
    target.setSize(x,y)
    uniforms.pixel.value.set(1/x,1/y)
    uniforms.clip.value.set(camera.near,camera.far)
    uniforms.focal.value=.5*y*camera.projectionMatrix.elements[5]
    uniforms.nearFocus.value=T.MathUtils.smoothstep(1-zoom,1-lens.focusStart,1-lens.focusFull)
    uniforms.scale.value=lens.iris*y/720
    renderer.setRenderTarget(target)
    try{renderer.render(scene,camera)}
    finally{renderer.setRenderTarget(null)}
    screen.render(renderer)
  }
}
