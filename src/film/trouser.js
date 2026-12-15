import {atelier,p} from './needle.js'
import {mix,ramp,tau} from './score.js'
import {bell,pattern,piece,pleat,shade} from './sewing.js'

// Circumference along a joint, in units of its nominal radius. Stitching is
// sampled in the same local space as the folds and moves with the limb.
const cuts={
  arm:[[-.172,.08],[-.136,.62],[-.056,.86],[.042,.945],[.26,.98],
    [.47,1.004],[.84,1.086],[1,1.06],[1.099,.977],[1.166,.74],[1.211,.37],[1.225,.04]],
  forearm:[[-.007,.57],[.004,.81],[.125,.84],[.17,.934],[.38,.97],[.72,1.046],
    [.925,1.04],[1,.99],[1.103,.76],[1.154,.46],[1.179,.04]],
  thigh:[[-.186,.02],[-.144,.67],[-.064,.9],[.16,.97],[.45,.998],[.84,1.084],
    [1,1.104],[1.122,.968],[1.21,.574],[1.244,.06]],
  calf:[[-.02,.59],[.012,.82],[.083,.865],[.229,.93],[.47,.98],[.63,1.05],
    [.958,.985],[1.08,.87],[1.152,.503],[1.18,.06]]
}
const design={
  upper:[[.074,.072,.043,.067],[.186,-.081,.038,.083],[.294,.062,.057,-.046],
    [.588,-.084,.061,.023],[.799,.049,.035,.039]],
  lower:[[.184,.039,.031,.062],[.253,-.074,.034,.055],[.406,.059,.048,-.033],
    [.69,-.095,.044,.056],[.81,.084,.043,-.083],[.91,-.054,.041,.078]],
  cuff:[[-.008,.616],[0,.852],[.019,.88],[.035,.872],[.099,.88],[.115,.899],
    [.123,.898],[.129,.849],[.128,.77]],
  rows:37,columns:24,piping:0xc9bcab,facing:0xf3ebdc
}
function bend(y,a,lower,arm){
  const cuts=lower?design.lower:design.upper
  const angle=a+(arm?.13:1.2)
  const b=lower?.8:.16
  const focus=bell((y-b)/.304)
  let tuck=0
  for(const [center,slope,width,amount] of cuts){
    const d=angle+center*12
    const arc=y-center-slope*Math.cos(d)-.018*Math.sin(2*d)
    tuck+=amount*pleat(arc,width)*(.58+.42*Math.sin(angle+center*21))
  }
  const grain=.024*Math.cos(6*angle+2*y)+.016*Math.cos(9*angle-3*y)
  const strain=.023*Math.sin(4*angle+8*y)
  const knee=!arm&&lower?.057*pleat(y-.13-.067*Math.cos(a*2),.038):0
  const taper=ramp(lower?.126:-.072,.2,y)*ramp(1.12,.97,y)
  return (grain+tuck+strain*focus+knee)*taper
}
export function limb(type){
  const k=atelier(),arm=type.includes('arm'),lower=type==='calf'||type==='forearm'
  const profile=cuts[type],width=pattern(profile)
  const level=u=>mix(profile[0][0],profile.at(-1)[0],u)
  const place=(y,a,r)=>[r*Math.sin(a),y,r*1.025*Math.cos(a)]
  const local=(y,a,h=0)=>place(y,a,width(y)[0]+bend(y,a,lower,arm)+h)
  const {rows,columns,piping,facing}=design
  piece(k,rows,columns,(u,v)=>local(level(u),tau*v),(u,v)=>{
    const y=level(u),a=tau*v
    const seam=.13*bell(Math.cos(a)/.087)
    const contact=lower?.19*bell((y-.127)/.032):.082*bell((y-.84)/.062)
    return shade(p.coat,.955+1.96*bend(y,a,lower,arm)-seam-contact)
  },true)
  for(const d of [-1,1]){
    // A flat, narrow ridge in joint space avoids scaled tube end caps.
    piece(k,26,2,(u,v)=>{
      const y=mix(lower?.11:.035,arm&&!lower?.905:.99,u)
      return local(y,d*Math.PI/2+(v-.5)*.052,.006+.013*Math.sin(Math.PI*v))
    },(u,v)=>shade(piping,v===.5?1.29:.86))
  }
  if(lower){
    const band=design.cuff
    const point=(y,a,r)=>place(y+.005*Math.sin(a*2),a,r+.009*Math.cos(3*a))
    piece(k,band.length-1,columns,(t,v)=>{
      const [y,r]=band[Math.round(t*(band.length-1))]
      return point(y,v*tau,r)
    },(t,v)=>shade(facing,t<.1||t>.8?.57:.969+.04*Math.sin(v*tau*3)),true)
    for(const [y,r] of [band[2],band[4]]){
      piece(k,2,columns,(u,v)=>point(y+.008*(u-.5),tau*v,r+.011*Math.sin(Math.PI*u)),
        (u,v)=>shade(piping,.82+.19*Math.sin(Math.PI*u)),true)
    }
  }
  return k.close()
}
