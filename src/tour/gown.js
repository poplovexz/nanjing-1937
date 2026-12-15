import * as T from 'three'
import {atelier} from '../film/needle.js'
import {bell,fastener,pattern,piece,pleat,sample,shade,topstitch} from '../film/sewing.js'
import {mix,ramp,tau} from '../film/score.js'
import {linen} from '../bedding.js'

// Pattern measurements in metres from the centre of the bed. The collar,
// chest pocket and buttons are cut on the same curved front as the shirt.
const cut={
  centre:.108,
  profile:[[.024,.142,.08],[.169,.178,.098],[.23,.19,.113],[.32,.197,.12],
    [.413,.209,.115],[.463,.211,.109],[.494,.201,.099],[.529,.171,.085],
    [.553,.125,.075],[.571,.083,.067],[.579,.046,.056]],
  collar:[[0,.057,.568,.015,.006],[.14,.071,.548,.032,.015],[.34,.067,.505,.05,.019],
    [.61,.043,.465,.055,.012],[.85,.02,.429,.037,.006],[1,.003,.403,.025,.004]],
  placket:{width:.034,start:.204,end:.433,buttons:[.319,.389]},
  pocket:{x:-.108,top:.397,width:.084,height:.096},
  cloth:{edge:0x767b78,welt:0xb8b4a7,thread:0xefe6d4,shadow:0x938b78},
  resolution:{along:68,around:104}
}
const radius=pattern(cut.profile),lapel=pattern(cut.collar)
const {cloth}=cut
const stitchShade=.88
const bias=z=>.0027*Math.sin(z*28)-.003
function tension(x,z,phase){
  const width=Math.abs(x),side=Math.sign(x)
  const underarm=z-.317-side*.014-.009*Math.cos(phase+side)
  const fan=ramp(.015,.14,width)
  const diagonal=underarm+(width-.177)*.49
  const drape=pleat(diagonal,.013)*.0052+pleat(diagonal+.052-.14*width,.009)*.0037
    -pleat(underarm-(width-.179)*.69-.027,.013)*.004
  const shoulder=pleat(width-.102+(z-.45)*.35,.011)*.0048*bell((z-.476)/.068)
  const pooled=.004*pleat(z-.294-.026*Math.cos(x*22+phase),.013)
  const chest=.0031*Math.sin(x*68+z*7+phase)*bell((z-.317)/.13)
  return fan*drape+shoulder+pooled+chest+.0011*Math.sin(x*144-z*35+phase)
}
function form(spec,phase){
  const shift=spec.head-linen.bed.head
  const height=(x,z,cos)=>{
    const [rx,ry]=radius(z)
    const n=cos??Math.sqrt(Math.max(0,1-(x/rx)**2))
    return cut.centre+ry*n+tension(x,z,phase)*ramp(0,.45,n)
  }
  const front=(x,z,offset=0)=>[x,height(x,z)+offset,z+shift]
  const body=(u,v)=>{
    const z=mix(cut.profile[0][0],cut.profile.at(-1)[0],u)
    const x=radius(z)[0]*Math.sin(tau*v)
    return [x,height(x,z,Math.cos(tau*v)),z+shift]
  }
  return {front,body}
}
function collar(k,front,shirt){
  const fold=new T.Color(shirt).lerp(new T.Color(cloth.thread),.26)
  for(const side of [-1,1]){
    // The two leaves roll over and overlap at the centre of the placket.
    const leaf=(u,v,h=0)=>{
      const [x,z,w,rise]=lapel(u)
      const f=ramp(.17,.85,u),overlap=ramp(.57,1,u)
      const normalX=mix(.92,.68,f),normalZ=mix(-.18,.74,f)
      const across=(v-.5)*w
      const atX=side*(x+normalX*across)+bias(z)*overlap
      const atZ=z-normalZ*across
      const shape=.0027+rise*(.36+.58*Math.sin(v*Math.PI))+.0018*Math.sin(v*Math.PI)
        +overlap*(side>0?.007:.003)-.0024*bell((v-.98)/.07)
      return front(atX,atZ,shape+h)
    }
    piece(k,36,14,leaf,(u,v)=>shade(fold,.97+.06*Math.sin(Math.PI*v)-.15*bell((v-.13)/.07)))
    for(const edge of [0,1]){
      piece(k,36,2,(u,v)=>leaf(u,edge,-v*(lapel(u)[3]+.013)),(u,v)=>shade(fold,.74-.25*v))
      k.line(sample(32,t=>leaf(t,edge,.0001)),.00145,edge===1?cloth.edge:cloth.welt)
    }
    topstitch(k,t=>leaf(t,.88,.00065),cloth.thread)
    piece(k,10,2,(u,v)=>leaf(1,u,-v*.008),cloth.welt)
  }
}
function closure(k,front,shirt){
  const {width,start,end,buttons}=cut.placket
  const lift=(x,z)=>.0053+.0012*Math.sin(z*97)-.0018*bell((Math.abs(x)-width*.4)/.002)
  const band=(t,v,y=0)=>{
    const z=mix(start,end,t),x=width*(v-.5)
    return front(bias(z)+x,z,lift(x,z)+y)
  }
  piece(k,38,12,band,(t,v)=>shade(shirt,.99+.035*Math.sin(t*27)-.24*bell((v-.94)/.054)))
  for(const side of [0,1]){
    piece(k,38,2,(t,v)=>band(t,side,-v*.008),(t,v)=>shade(shirt,.76-.24*v))
    k.line(sample(28,t=>band(t,side)),.0009,cloth.welt)
    topstitch(k,t=>band(t,mix(.1,.9,side),.0006),cloth.thread)
  }
  for(const z of buttons){
    const t=(z-start)/(end-start)
    const origin=band(t,.5,.0017)
    const buttonhole=sample(8,s=>band(t+(s-.5)*.084,.5,.00045))
    k.line(buttonhole,.0014,cloth.shadow)
    const slope=(band(t-.01,.5)[1]-band(t+.01,.5)[1])/((end-start)*.02)
    fastener(k,origin,Math.atan(slope))
  }
}
function pocket(k,front,shirt){
  const {x,top,width,height}=cut.pocket
  const patch=(u,v,h=0)=>{
    const taper=1-.26*ramp(.81,1,u)
    const across=(v-.5)*width*taper
    const fold=.004+.003*Math.sin(Math.PI*v)+.003*bell((u-.04)/.065)
    return front(x+across,top-u*height+.003*Math.cos(v*Math.PI),fold+h)
  }
  piece(k,21,14,patch,(u,v)=>shade(shirt,.94+.057*Math.sin(v*Math.PI)-.16*bell((u-.135)/.021)))
  for(const d of [0,1]){
    piece(k,21,2,(u,v)=>patch(u,d,-.01*v),shade(shirt,.72))
    topstitch(k,t=>patch(t,mix(.04,.96,d),.0005),cloth.thread)
  }
  piece(k,14,2,(v,u)=>patch(1,v,-u*.012),shade(shirt,.71))
  topstitch(k,t=>patch(.97,t,.0005),cloth.thread)
  piece(k,14,2,(v,u)=>patch(0,v,-u*.012),shade(shirt,.53))
  k.line(sample(20,v=>patch(0,v)),.0014,shade(shirt,stitchShade))
  topstitch(k,t=>patch(.12,t,.0006),cloth.thread)
}
export function gown(spec,shirt,phase){
  const k=atelier(),{body,front}=form(spec,phase)
  const {along,around}=cut.resolution
  piece(k,along,around,body,(u,v)=>{
    const [x,,s]=body(u,v),z=s-(spec.head-linen.bed.head),w=Math.abs(x)
    const lapelShadow=.24*bell((w-.074+(z-.482)*-.69)/.021)*bell((z-.48)/.069)
    const placket=.19*bell((Math.abs(x-bias(z))-.019)/.005)*ramp(.46,.414,z)
    const depth=.22*ramp(.139,.198,w)+.24*ramp(.327,.254,z)+.24*ramp(.5,.572,z)
    return shade(shirt,.973+11*tension(x,z,phase)-lapelShadow-placket-depth)
  },true)
  closure(k,front,shirt)
  collar(k,front,shirt)
  pocket(k,front,shirt)
  return k.close()
}
