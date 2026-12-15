import * as T from 'three'
import {ramp,soundCues} from './score.js'
import {textile} from './surface.js'

// Recorded beats of the sequence. Their distribution across anonymous figures
// is illustrative. Compute from time on each frame so scrubbing is reversible.
const timing={lead:.69,hold:.17,recover:1.1,shock:.084,release:.34,glow:.125,haze:1.19}
const count=8
const rows=Array.from({length:count},(_,i)=>soundCues.filter((_,n)=>n%count===i))
export function response(t,moments){
  if(!moments?.length)return
  const start=moments[0],last=moments.at(-1)
  if(t<start-timing.lead||t>last+timing.haze)return
  const age=t-(moments.findLast(v=>v<=t)??Infinity)
  const hold=ramp(start-timing.lead,start-.06,t)*ramp(last+timing.recover,last+timing.hold,t)
  const jolt=ramp(0,timing.shock,age)*ramp(timing.release,timing.shock,age)
  const glow=age>=0?1-ramp(.017,timing.glow,age):0
  const haze=ramp(0,.145,age)*ramp(timing.haze,.2,age)
  return {hold,jolt,glow,haze,drift:ramp(0,timing.haze,age)}
}
export const shoreBeat=(t,i)=>response(t,rows[i])

// Restrained, local atmospheric accents. No screen-wide flash or visitor action.
export function atmosphereCues(scene){
  const pool=[]
  let used=0
  function create(){
    const mat=new T.ShaderMaterial({
      uniforms:{alpha:{value:new T.Vector3()},grain:{value:textile()}},
      vertexShader:`
        varying vec2 coord;
        void main(){
          coord=uv-.5;
          vec4 local=modelViewMatrix*vec4(0.,0.,0.,1.);
          local.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
          gl_Position=projectionMatrix*local;
        }`,
      fragmentShader:`
        varying vec2 coord;
        uniform vec3 alpha;
        uniform sampler2D grain;
        void main(){
          float n=texture2D(grain,coord*.41+vec2(alpha.z,.32*alpha.z)).r;
          float d=length(coord);
          float fog=alpha.y*(1.-smoothstep(.056,.45,d+.29*(n-.51)));
          float glow=alpha.x*(1.-smoothstep(.023,.41,d+.16*(n-.54)));
          float core=1.-smoothstep(.011,.124,d);
          vec3 warm=mix(vec3(1.,.366,.087),vec3(1.,.95,.74),core);
          vec3 colour=mix(vec3(.47,.43,.38)*(.52+n),warm,glow);
          gl_FragColor=vec4(colour,min(.965,glow+.46*fog));
          #include <colorspace_fragment>
        }`,
      transparent:true,depthWrite:false
    })
    const puff=new T.Mesh(new T.PlaneGeometry(),mat)
    puff.name='历史情境 · 烟尘'
    puff.frustumCulled=false
    scene.add(puff)
    return puff
  }
  return {
    clear(){for(let i=0;i<used;i++)pool[i].visible=false;used=0},
    show(center,cue,id){
      if(!cue||cue.glow+cue.haze<.01)return
      const puff=pool[used]??(pool[used]=create())
      used++
      const {glow,haze,drift}=cue
      puff.visible=true
      puff.position.copy(center)
      puff.position.x+=Math.sin(id)*drift*.32
      puff.position.y+=drift*.56
      puff.scale.setScalar(.65+drift*1.36)
      puff.material.uniforms.alpha.value.set(glow,haze,drift*.12+id*.81)
    }
  }
}
