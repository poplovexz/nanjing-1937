import {atelier,tailoring,p,cyl,sphere,cube} from './needle.js'
import {limb} from './trouser.js'
import {sleeves} from './sleeves.js'
import {smock} from './smock.js'
import {stageProp} from './wardrobe.js'
import {makeHead,headStyles} from './portrait.js'
import {insignia,pack} from './uniform.js'
import {hand,shoe,legWrap,bundle} from './accessories.js'
import {jacket,scarf} from './jacket.js'

function torso(military,winter=false){
  const k=atelier()
  const profile=[[-.164,.192,.157],[-.159,.218,.172],[-.138,.221,.173],[-.098,.221,.172],
    [-.045,.216,.169],[.038,.205,.151],[.092,.173,.142],[.113,.172,.144],[.132,.174,.139],[.155,.17,.138],
    [.179,.178,.144],[.197,.179,.142],[.236,.176,.144],[.288,.183,.148],[.355,.191,.149],
    [.399,.202,.146],[.433,.215,.137],[.455,.215,.123],[.474,.196,.108],
    [.494,.148,.094],[.514,.103,.083],[.531,.065,.064],[.532,.025,.02]]
  jacket(k,profile,military,winter)
  if(winter)scarf(k)
  if(military)insignia(k)
  return k.close()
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
  const extras=extended?{winter:torso(false,true),smock:smock()}:{}
  for(const style of headStyles)extras[style]=makeHead(style)
  if(extended)for(const name of ['roll','bowl','apron','band','pen','gauze','ladle'])extras[name]=prop(name)

  return {...extras,prop:stageProp(),pack:pack(),jacket:torso(false),coat:torso(true),
    sleeves:sleeves(),arm:limb('arm'),forearm:limb('forearm'),thigh:limb('thigh'),calf:limb('calf'),
    left:hand(-1,false),right:hand(1,false),leftGrip:hand(-1,true),rightGrip:hand(1,true),
    leftWide:hand(-1,true,true),rightWide:hand(1,true,true),
    boot:legWrap(),shoe:shoe(false),leather:shoe(true)}
}
