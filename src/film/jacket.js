import {p,small,tailoring} from './needle.js'
import {bell,pattern,piece,pleat,sample,shade} from './sewing.js'
import {mix,ramp,tau} from './score.js'

const cut={
  edge:0xc3b29e,braid:0xe8dfca,knot:0xbeb3a0,scarf:0xcec7bb,
  knots:[.334,.24,.145,.046,-.061],
  flap:[[-.153,.54],[.036,.59],[.326,.55],[.389,.39],[.445,.12],[.503,.025]],
  hem:-.16,shoulder:.531,rows:49,sides:52,
  collar:[[.476,.093,.091],[.494,.094,.098],[.512,.087,.094],
    [.539,.083,.09],[.546,.08,.087],[.546,.073,.081],[.49,.071,.068]]
}
const facing=pattern(cut.flap)
function fold(y,a,winter){
  const x=Math.sin(a),z=Math.cos(a)
  const shoulder=.0062*pleat(y-.405+.064*Math.abs(x)+.029*x,.013)
    +.0046*pleat(y-.318+.114*(1-Math.abs(x)),.021)
  const pull=.006*pleat(y-.191+.048*Math.sin(a*2)-.024*x,.018)
    -.004*pleat(y-.097-.03*Math.cos(a*3),.016)
  const drop=.005*Math.sin(a*11+y*3)+.0026*Math.sin(a*17-13*y)
  const pinch=.0039*Math.sin(a*15+2.8*y)*bell((y-.113)/.089)
  const loft=winter?.0035*pleat(y-.34+.019*x,.018):0
  const bunch=(shoulder*(.28+Math.abs(x))+.7*pull+pinch+loft)*ramp(.498,.435,y)
  const creases=drop*ramp(.335,.036,y)+.0023*Math.sin(7*a-3*y)
  const lapel=bell((x-.54)/.136)*ramp(.45,.304,y)*ramp(.3,.78,z)
  return bunch+creases-.003*lapel
}
export function jacket(k,profile,military,winter){
  const section=pattern(profile)
  const color=military?p.uniform:p.coat
  const level=u=>mix(cut.hem,cut.shoulder,u)
  function shell(y,a,offset=0){
    const [rx,rz]=section(y)
    const pressure=military?.59:1
    const r=fold(y,a,winter)*pressure+offset
    const sag=.006*ramp(.052,-.134,y)*Math.sin(4*a+.54)
    return [(rx+r)*Math.sin(a),y+sag,(rz+r)*Math.cos(a)]
  }
  piece(k,cut.rows,cut.sides,(u,v)=>shell(level(u),v*tau),(u,v)=>{
    const y=level(u),a=v*tau
    const shadow=.24*bell((y-.489)/.045)+.095*bell((y-.133)/.08)
    const ridge=fold(y,a,winter)*(military?12:19)
    const seam=.108*bell(Math.sin(a*2)/.09)
    return shade(color,.992+ridge-shadow-seam)
  },true)
  for(const a of [Math.PI/2,Math.PI,-Math.PI/2]){
    k.line(sample(23,t=>shell(mix(cut.hem,.476,t),a,.001)),.0016,shade(color,.69))
  }
  k.line(sample(58,t=>shell(cut.hem+.008,t*tau,.002)),.002,shade(color,.75))
  if(military)return
  k.add(tailoring(cut.collar,.004,36),color)
  const flap=(t,v,offset=0)=>{
    const y=mix(cut.hem,.502,t),[a]=facing(y)
    const ease=.004+.003*Math.sin(Math.PI*v)
    return shell(y,a+(v-.66)*.184,ease+offset)
  }
  piece(k,39,5,flap,(u,v)=>shade(color,.87+.13*Math.sin(v*Math.PI)))
  piece(k,39,2,(u,v)=>flap(u,1,-.008*v),shade(color,.51))
  k.line(sample(38,t=>flap(t,1)),.0027,cut.edge)
  k.line(sample(38,t=>flap(t,.84,.0007)),.0011,cut.braid)
  for(const y of cut.knots){
    const [a]=facing(y)
    const row=(x,dy=0,r=.01)=>shell(y+dy,a+x,r)
    k.line([row(.206),row(.119,.002),row(.019),row(-.173,-.003)],.0033,cut.edge)
    k.line([row(.065,.001),row(-.145,.009),row(-.204,.003),row(-.189,-.006),row(-.068,-.005),
      row(.026,0,.012)],.0022,cut.braid)
    k.add(small,cut.knot,row(.003,0,.014),[.008,.0064,.008])
    k.line([row(-.031,-.003,.018),row(.004,0,.021),row(.026,.003,.018)],.0015,cut.braid)
  }
}
export function scarf(k){
  const roll=[[.46,.079,.091],[.48,.118,.112],[.49,.121,.119],[.504,.113,.111],
    [.514,.119,.12],[.529,.112,.113],[.538,.108,.106],[.55,.112,.115],
    [.562,.104,.108],[.568,.082,.088],[.531,.071,.07]]
  k.add(tailoring(roll,.017,44),(x,y,z)=>shade(cut.scarf,.91+.15*Math.sin(241*y+8*x-3*z)),
    undefined,undefined,[0,0,.057])
  const track=pattern([[0,.058,.53,.103],[.17,.101,.477,.13],[.37,.132,.429,.134],
    [.57,.137,.363,.132],[.82,.147,.296,.123],[1,.136,.248,.132]])
  function end(t,v){
    const [x,y,z]=track(t),d=v-.5
    return [x+.064*d,y+.011*d+.003*Math.sin(8*v)*t,z-.031*d+.004*Math.cos(11*v+3*t)]
  }
  piece(k,17,16,end,(u,v)=>shade(cut.scarf,.94+.1*Math.sin(14*v+u*3)))
  for(const v of [0,1])k.line(sample(17,u=>end(u,v)),.0025,cut.edge)
  for(let j=0;j<12;j++){
    const [x,y,z]=end(1,(j+.5)/12)
    k.line([[x,y,z],[x-.002,y-.009,z+.003],[x-.005,y-.021-.004*Math.sin(j*2),z+.006]],.0016,cut.scarf)
  }
}
