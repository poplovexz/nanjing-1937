import {atelier,tailoring,p,small,cyl,sphere,cube} from './needle.js'
import {stageProp} from './wardrobe.js'
import {makeHead,headStyles} from './portrait.js'
import {insignia,pack} from './uniform.js'
import {hand,shoe,legWrap,bundle} from './accessories.js'
import * as T from 'three'

function torso(military,winter=false){
  const k=atelier(),{add,line,close}=k
  const color=military?p.uniform:p.coat
  const profile=[[-.164,.192,.157],[-.159,.218,.172],[-.138,.221,.173],[-.098,.221,.172],
    [-.045,.216,.169],[.038,.205,.151],[.092,.173,.142],[.113,.172,.144],[.132,.174,.139],[.155,.17,.138],
    [.179,.178,.144],[.197,.179,.142],[.236,.176,.144],[.288,.183,.148],[.355,.191,.149],
    [.399,.202,.146],[.433,.215,.137],[.455,.215,.123],[.474,.196,.108],
    [.494,.148,.094],[.514,.103,.083],[.531,.065,.064],[.532,.025,.02]]
  const shell=tailoring(profile,winter?.031:military?.012:.019,40)
  const cloth=shell.attributes.position
  for(let i=0;i<cloth.count;i++){
    const x=cloth.getX(i),y=cloth.getY(i),z=cloth.getZ(i)
    const pinch=Math.exp(-(((y-.12)/.14)**2))
    const bias=Math.sin(19*x+4*y+z*17)
    const drape=.027*pinch*Math.cos(73*y+3*bias)+.013*Math.sin(32*y+2*bias)
    cloth.setXYZ(i,x*(1+drape),y+.004*bias,z*(1+drape))
  }
  shell.computeVertexNormals()
  add(shell,(x,y,z)=>{
    const waist=Math.exp(-(((y-.154)/.084)**2))
    const pressure=Math.sin(126*y+22*x+Math.sin(29*x+z*14))
    const fold=Math.cos(79*x+18*z+y*9)
    const neck=Math.exp(-(x*x+z*z)/.01)*Math.max(0,y-.43)
    return new T.Color(color).multiplyScalar(.92+.12*waist*pressure+.032*fold-neck*2.68)
  })

  if(!military)add(cyl,color,[0,.526,0],[.081,.058,.083])
  if(winter){
    for(let i=0;i<3;i++){
      const y=.069-i*.023
      line([[-.136,y,.12],[-.051,y+.015,.152],[.054,y-.004,.146],[.139,y+.004,.111]],.003,0xdad2cd)
    }
    const scarf=[[.466,.083,.094],[.485,.109,.102],[.5,.116,.103],[.506,.106,.099],
      [.513,.114,.111],[.529,.112,.105],[.539,.1,.101],[.551,.111,.109],
      [.565,.098,.099],[.568,.082,.081],[.531,.071,.07]]
    add(tailoring(scarf,.03,40),0xbdb4a8,[0,0,0],[1,1,1],[0,0,.042])
    k.ribbon([[.063,.525,.075],[.093,.494,.109],[.126,.441,.126],[.135,.387,.128],
      [.148,.34,.118],[.139,.305,.115],[.142,.272,.123]],
      .061,.016,0xc0b8ab,[1,0,0],0xf1dfc8)
  }
  if(military){
    insignia(k)
  }else{
    line([[0,.538,.081],[.006,.49,.091],[.039,.43,.139],[.095,.361,.132],[.105,.22,.12],[.11,.125,.113],[.12,-.14,.142]],.003,p.stitch)
    for(let i=0;i<4;i++){
      const y=.33-.108*i
      line([[.077,y,.137],[.104,y-.002,.13],[.129,y,.114]],.0034,0xdfd4c8)
      line([[.099,y,.14],[.072,y+.006,.145],[.069,y,.145],[.073,y-.006,.145],[.099,y,.14]],.0018,p.stitch)
      add(small,p.stitch,[.098,y,.139],[.008,.006,.006])
    }
  }
  return close()
}
function limb(type){
  const {add,close}=atelier()
  const arms=type.includes('arm'),hem=type==='calf'||type==='forearm'
  const profile=hem?
    [[-.03,.25],[.005,.795],[.044,.826],[.086,.814],[.11,.886],[.184,.895],[.21,.943],
      [.238,.91],[.27,.87],[.378,.95],[.427,.91],[.489,1],[.598,1.069],[.7,1.053],[.81,.993],
      [.86,1.015],[.925,1.066],[1,1.02],[1.105,.824],[1.17,.324],[1.18,.03]]:
    [[-.187,.023],[-.15,.681],[-.05,.932],[0,.96],[.062,1.01],[.14,.946],[.22,1.026],[.268,.996],
      [.285,.929],[.346,.99],[.477,1.044],[.566,1.01],[.61,1.053],[.731,1.097],[.83,1.111],
      [.943,1.145],[1,1.122],[1.099,1.05],[1.176,.831],[1.219,.58],[1.24,.245],[1.245,0]]
  if(type==='arm')profile.splice(-6,6,[1,1.093],[1.085,.994],[1.14,.776],[1.177,.51],[1.19,.13],[1.19,0])
  const shell=tailoring(profile.map(([y,r])=>[y,r,r*1.035]),arms?.034:.038,25)
  const ring=shell.attributes.position
  for(let i=0;i<ring.count;i++){
    const x=ring.getX(i),y=ring.getY(i),z=ring.getZ(i)
    const drift=Math.sin(x*1.9+y*5-z*3.6)
    const bunch=Math.exp(-(((y-(hem?.77:.12))/.37)**2))
    const fold=bunch*(.039*Math.sin(28*y+drift*2)+.026*Math.cos(37*y+2.8*z))
    ring.setXYZ(i,x*(1+fold),y+.013*drift*bunch,z*(1+fold))
  }
  shell.computeVertexNormals()
  add(shell,(x,y,z)=>new T.Color(p.coat).multiplyScalar(.944+.07*Math.sin(69*y+2.28*x+Math.cos(4*z))*.92))
  if(hem)add(tailoring([[-.008,.601,.62],[.002,.864,.88],[.023,.881,.899],[.094,.888,.906],
    [.103,.898,.916],[.112,.897,.924]],.012),0xe1d9ce)
  return close()
}
function prop(type){
  const {add,line,close}=atelier()
  if(type==='bowl'){
    add(tailoring([[-.065,.061,.061],[-.058,.083,.083],[0,.125,.125],[.044,.136,.136],[.053,.127,.127],[.016,.121,.121]],0),0xd2cebd)
    add(cyl,0xaea487,[0,.016,0],[.123,.007,.123])
  }else if(type==='roll'){
    bundle({add,line})
  }else if(type==='apron'){
    add(tailoring([[-.31,.25,.175],[-.17,.227,.154],[.014,.202,.145],[.144,.181,.137]],.019),p.coat)
  }else if(type==='band')add(cyl,0xf4ecdb,[0,0,0],[.095,.112,.095])
  else if(type==='pen')add(cyl,0x302621,[0,0,0],[.007,.181,.007],[.35,0,.17])
  else if(type==='gauze'){
    for(let j=0;j<3;j++){
      add(cube,j===1?0xcdc7b9:0xede9db,[0,j*.008,0],[.089,.006,.079],[.027*j,j*.065,0])
      add(cyl,0xe0dbd2,[0,.008*j,.039],[.0045,.089,.0045],[0,0,Math.PI/2])
    }
  }
  else if(type==='ladle'){
    add(cyl,0x604837,[0,-.128,.115],[.015,.48,.015],[-.78,0,0])
    add(sphere,0x706764,[0,-.298,.287],[.092,.056,.084])
  }
  return close()
}
export function costumes(extended=false){
  const extras=extended?{winter:torso(false,true)}:{}
  for(const style of headStyles)extras[style]=makeHead(style)
  if(extended)for(const name of ['roll','bowl','apron','band','pen','gauze','ladle'])extras[name]=prop(name)

  return {...extras,prop:stageProp(),pack:pack(),jacket:torso(false),coat:torso(true),
    arm:limb('arm'),forearm:limb('forearm'),thigh:limb('thigh'),calf:limb('calf'),
    left:hand(-1,false),right:hand(1,false),leftGrip:hand(-1,true),rightGrip:hand(1,true),
    leftWide:hand(-1,true,true),rightWide:hand(1,true,true),
    boot:legWrap(),shoe:shoe(false),leather:shoe(true)}
}
