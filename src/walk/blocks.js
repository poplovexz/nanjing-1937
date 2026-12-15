import {qinhuai} from '../landmarks/qinhuai.js'
import {plot,drawCityGround,buildTemple} from './districts.js'
import {scenes} from './incidents.js'
import {streetWear} from './detail.js'
import {workshop,pi,ink} from '../workshop.js'
import {furnish} from '../parts.js'
import {city} from './terrain.js'
import {signMaker} from './fabric.js'
const palette={
  coal:0x282628,wood:0x47362c,rail:0x574437,brick:0xaaa196,tile:0x3c4146,
  stone:0x7e7770,lintel:0x42352b,soot:0x37302b,paper:0xb8a27e,
  woodwork:[0x493931,0x553831,0x5b493a,0x3c3730,0x503f37],
  glass:[0x252527,0x2e3133,0x5b5142,0x2d3030,0x37332e],
  shops:['米行','藥鋪','茶莊','綢緞','布莊','客棧','南貨','成衣','油坊','雜貨','糧棧','木行']
}
const p=palette
const white=0xffffff
function batch(seed,mark){
  const kit=workshop(seed)
  Object.assign(kit,furnish(kit),{signs:{}})
  kit.sign=(...args)=>mark(kit,...args)
  kit.panel=(name,xyz,dim,tint=white,rotation)=>kit.add(name,tint,xyz,dim,rotation)
  return kit
}

function shop(base,detail,w,d,h,burnt,store,incident){
  const z=d/2,beam=base.pick(p.woodwork),half=w/2
  const {box,panel,pick,between,random}=detail
  const facade=base.pick(['rubble','plaster','plaster','brick'])
  const wall=base.pick([0xb6b6af,0xbfbfbf,0xe0e1e0,0xf1e6cc,0xe0d4cb,0xfff5e4])
  const cornice=h*.51
  const front=z+.23
  if(!burnt){
    base.panel(facade,[0,h/2,-.19],[w,h,d-.39],wall)
    base.panel('brick',[0,.34,-.16],[w+.04,.68,d-.29],0xe5dad0)
    base.box(beam,[0,cornice,z-.14],[w,.24,1.16])
    for(const side of [-1,1])for(let i=0;i<9;i++){
      const wide=d*(1-i/9)
      base.box(0x766b61,[side*(half-.07),h+.09+i*.173,0],[.136,.185,wide])
    }
    base.box(p.tile,[0,h+.04,0],[w+.32,.24,d+1.1])
    for(const side of [-1,1]){
      const a=side*.346,reach=z+.73
      base.box(p.tile,[0,h+.82,side*reach*.5],[w+.13,.195,reach*1.06],[a,0,0])
      base.box(p.coal,[0,h+.02,side*reach],[w+.14,.12,.22])
      for(let k=0;k<w/.184;k++){
        const x=k*.184-half
        detail.beam(pick([p.tile,0x504c49,0x454644]),[x,h+1.737,0],[x,h+.105,side*reach],.065)
      }
    }
    base.box(p.coal,[0,h+1.694,0],[w+.14,.284,.22])
    for(let i=0;i<3;i++){
      const x=(i-1)*w*.309
      const wide=w*.271,tall=h*.28,y=store?h*.735:h*.56
      base.box(pick(p.glass),[x,y,z-.33],[wide,tall,.16])
      for(const s of [-1,1])box(beam,[x+wide*.5*s,y,z-.22],[.084,tall+.16,.135])
      for(let j=0;j<6;j++)box(beam,[x+wide*(j/5-.5),y,z-.203],[.032,tall,.06])
      for(let j=0;j<5;j++)box(beam,[x,y+tall*(j/4-.5),z-.189],[wide,.04,.06])
      box(p.stone,[x,y-tall*.5-.03,z-.17],[wide+.2,.123,.39])
      if(i===1||!store)continue
      panel('wood',[x,.98,z-.24],[wide,1.96,.19],pick([0xbda486,0xd2b39c,0xb5a79b]))
      for(let j=0;j<5;j++)box(beam,[x+wide*(j/4-.5),1.02,z-.11],[.05,2.04,.06])
      box(p.coal,[x,1.51,z-.108],[wide,.09,.09])
    }
    if(store){
      const trade=pick(p.shops)
      const sign=incident?.kind==='sack'?'綢緞':trade
      const boards=pick([true,false])
      if(incident){
        base.box(0x171412,[0,1.16,z-.256],[w*.32,2.32,.212])
        for(const side of [-1,1]){
          const x=side*w*.165
          box(beam,[x,1.15,z-.079],[.126,2.34,.16])
          if(incident.kind==='sack'){
            detail.pivot([x,0,z],-side*.37,()=>{
              panel('wood',[0,1.14,.456],[.098,2.28,.92],0xb79c82)
              for(const y of [.18,1.08,2.12])box(beam,[0,y,.456],[.134,.125,.94])
            })
          }
        }
      }else{
        base.panel('wood',[0,1.18,z-.22],[w*.3,2.36,.23],0xa39180)
        box(beam,[0,1.14,z-.083],[.072,2.28,.084])
        for(const s of [-1,1]){
          detail.add('ring',0xa18156,[s*.135,1.16,z-.02],[.066,.066,.066])
          box(beam,[s*w*.17,1.13,z-.079],[.12,2.31,.13])
        }
      }
      if(boards||incident)detail.sign(sign,[0,2.44,z+.041],1.82,.687,false)
      else detail.sign(sign,[half-.34,1.8,z+.425],.52,1.38,true,true)
      box(p.rail,[0,2.854,z+.14],[w-.11,.122,1.23],[.17,0,0])
      for(let j=0;j<w/.23;j++)box(pick([p.tile,p.coal,0x54504e]),[j*.23-half,2.95,z+.17],[.22,.103,1.23],[.16,0,0])
      if(random()<.47)detail.pivot([-half+.69,0,z+.41],pi/2,()=>{
        box(p.rail,[0,2.65,0],[1.44,.083,.106])
        detail.sign(pick(p.shops),[-.31,1.95,0],.52,1.06,true,random()>.5)
      })
    }else panel('wood',[0,1.15,z-.178],[w*.34,2.3,.26])
    for(const s of [-1,1])base.box(beam,[s*(half-.132),h*.5,z-.161],[.191,h,.28])
    box(beam,[0,h-.146,z+.264],[w,.29,.21])
    for(let j=0;j<w/.44;j++)box(beam,[j*.44-half,h-.24,z+.01],[.12,.22,1.26])
  }else{
    base.panel('brick',[0,h*.413,-z+.127],[w,h*.826,.27],0x878583)
    for(const s of [-1,1]){
      base.panel('rubble',[(half-.12)*s,h*.301,-.25],[.24,h*.602,d-.51],0x949295)
      for(let j=0;j<12;j++){
        const extent=between(.05,1.8)
        panel('brick',[(half-.12)*s,h*.602+extent/2,-z+.26+j*.606],[.24,extent,.612],0x716960)
      }
    }
    for(let j=0;j<24;j++){
      const x=between(-half,half)
      detail.beam(p.coal,[x,.16,between(-1,z)],[x+between(-1,1),between(.56,4.53),between(-2,z)],between(.12,.21),true)
      detail.stone(pick([p.soot,p.stone,ink.ochre]),[x,.18,between(-z,z)],[.44,between(.17,.58),.4])
    }
    base.box(p.coal,[0,h*.43,z-.23],[w,.27,.24],[0,0,.28])
    for(const s of [-1,1])base.box(p.coal,[s*(half-.14),h*.36,z-.26],[.21,h*.73,.22],[0,0,.046*s])
  }
  for(const s of [-1,1]){
    const x=s*(half-.32)
    box(burnt?p.coal:beam,[x,cornice*.5,front],[.17,cornice,.17])
    box(p.stone,[x,.22,front],[.29,.44,.29])
    for(let i=0;i<3;i++)box(beam,[x,cornice-.34+i*.123,front],[.224+.12*i,.122,.34+.21*i])
  }
  panel('rubble',[0,.076,z+.207],[w,.151,1.22])
  for(let i=0;i<(burnt?92:14);i++){
    const a=between(.04,.175)
    detail.stone(pick([p.stone,p.soot,0x8d6354,0x504f50]),[between(-half,half),.07,z+between(.86,burnt?3.79:1.61)],
      [a*1.32,a*.6,a],[between(-.8,.8),between(0,pi),between(-.33,.33)])
  }
}

function poles(k){
  for(const s of [-1,1]){
    let last
    for(let z=-68;z<=107;z+=15){
      const x=z===97&&s<0?-5.63:4.35*s
      if(s===1&&[37,67].includes(z))continue
      const dx=z===82&&s<0?1.43:k.between(-.18,.18)
      k.beam(p.rail,[x,0,z],[x+dx,8.2,z],.102)
      for(const y of [7.27,7.84]){
        k.box(p.wood,[x+dx,y,z],[1.84,.109,.134])
        for(const offset of [-.76,-.4,.4,.76])k.add('rod',0xbfb498,[x+dx+offset,y+.123,z],[.057,.192,.057])
      }
      if(last)for(const d of [-.76,-.4,.4,.76]){
        let a=[last.x+d,8,last.z]
        for(let i=1;i<=9;i++){
          const f=i/9
          const b=[last.x+(x+dx-last.x)*f+d,8-4.18*f*(1-f),last.z+(z-last.z)*f]
          k.beam(p.coal,a,b,.013)
          a=b
        }
      }
      last={x:x+dx,z}
    }
  }
}
function gate(k){
  const {panel,box}=k
  const z=city.gate
  for(const s of [-1,1]){
    const reach=105
    panel('brick',[s*(reach/2+city.gateGap),4.63,z],[reach,9.26,4.6])
    for(let i=0;i<62;i++)box(p.stone,[s*(i*1.61+5.5),9.94,z+2],[1.2,1.3,.62])
  }
  panel('brick',[0,8.4,z],[city.gateGap*2,2.14,4.6])
  for(let j=0;j<29;j++){
    const a=(j-14)*pi/29
    const x=5.6*Math.sin(a),y=2.04+5.6*Math.cos(a)
    box(0x716c68,[x,y,z],[.616,.59,4.82],[0,0,-a])
    if(Math.abs(x)<5.43)panel('brick',[x,(y+8.21)/2,z],[.64,8.21-y,4.59])
  }
  for(let tier=0;tier<2;tier++){
    const rise=9.4+tier*3.1,w=15-tier*4
    box(0x43342a,[0,rise+1.51,z],[w,3.02,5.2])
    for(const s of [-1,1]){
      for(let j=-3;j<=3;j++)box(0x1e201e,[j*w*.14,rise+1.5,z+s*2.61],[w*.095,1.53,.138])
      box(p.tile,[0,rise+3.7,z+s*2.03],[w+3.7,.32,4.63],[s*.34,0,0])
      for(let j=0;j<=8;j++)box(p.wood,[w*(j/8-.5),rise+1.5,z+s*3.25],[.165,3.2,.163])
    }
  }
}
export function buildStreets(scene,library,solid){
  const mark=signMaker(),near=[],flames=[]
  const kit=seed=>batch(city.seed+seed,mark)
  const store=(k,title,target=scene)=>{
    const g=k.finish(title,{...library,...k.signs})
    target.add(g)
    return g
  }
  const ground=kit(0)
  drawCityGround(ground)
  ground.panel('paving',[0,-.085,17],[12,.168,180],0xf1f0f1)
  for(const z of [80,55,29,3,-23,-49])ground.panel('paving',[0,-.094,z],[145,.157,8])
  const temple=buildTemple(kit,store,solid)
  for(const s of [-1,1])for(let i=0;i<2;i++){
    const x=s*(5.6+i*1.12)
    for(const [lo,hi] of city.grids){
      if(s<0&&lo===7||s>0&&[-19,59].includes(lo))continue
      ground.panel('rubble',[x,.027,(hi+lo)*.5],[1.108,.15,hi-lo],0xa5a19d)
    }
  }
  streetWear(ground)
  gate(ground)
  poles(ground)
  for(const s of [-1,1])solid(s*55.4,city.gate,100,4.61)
  for(const [x,z,yaw] of [[-18.8,88,.36],[3.8,82,1.4],[-4,25,2],[5.1,-31,1.1],[-12,3,.6],[20,55,-.53]])ground.cart(x,z,yaw,false)
  for(const z of [-68,-56,-31,-25,-2,8,24,33,51,76,86,104]){
    for(const s of [-1,1]){
      ground.tree(s*ground.between(5,6),z,ground.between(5.7,10))
    }
  }
  for(let n=0;n<17;n++){
    ground.tree(ground.between(-58,-22),ground.between(-56,-52),ground.between(5.86,11))
  }
  for(let n=0;n<690;n++){
    const x=ground.between(-62,-22),z=ground.between(-72,-52)
    const size=ground.between(.03,.23)
    ground.beam(ground.pick([0x584d3c,0x8f7757,0xba9967]),[x,0,z],[x+.084,size,z+.05],.01)
  }
  store(ground,'街道、城墙与电线')
  const vacant=(x,z)=>z===59&&x===10||z===7&&[-10,-24].includes(x)||z===-19&&[10,24].includes(x)||
    z===-66&&x<0&&x!==-10
  const shopfronts=scenes.filter(s=>s.kind==='arson'||s.kind==='sack')
  let seed=0
  for(const [a,b] of city.grids){
    for(const side of [-1,1]){
      const base=kit(++seed)
      for(const column of city.columns){
        const x=column*side,parcel=plot(x,a,b)
        if(!parcel||vacant(x,a))continue
        const [low,high]=parcel,mid=(low+high)/2
        const detail=kit(++seed)
        const count=Math.round((high-low)/city.blockWidth),span=(high-low)/count
        for(let i=0;i<count;i++){
          const z=low+(i+.5)*span
          const active=shopfronts.find(s=>Math.abs(s.z-z)<=span/2&&Math.abs(s.x-(x-side*city.depth/2))<4.1)
          const damaged=column===10&&low===84?i===0:base.random()<.21
          const burnt=damaged&&!active&&!(x>qinhuai.east&&low>qinhuai.arch)
          const highRise=base.random()>.29||low===84||!!active
          const h=highRise?base.between(5.9,7.6):base.between(3.61,4.44)
          if(burnt&&base.random()>.4||burnt&&low===84)flames.push([x-side*4.3,z])
          const origin=[x,0,z],yaw=-side*pi/2
          base.pivot(origin,yaw,()=>detail.pivot(origin,yaw,()=>shop(base,detail,span-.038,city.depth,h,burnt,highRise,active)))
        }
        solid(x,mid,city.depth+.74,high-low)
        near.push({x,z:mid,group:store(detail,'店铺细部')})
      }
      store(base,'街坊轮廓')
    }
  }
  const bg=kit(++seed)
  for(let i=0;i<890;i++){
    const x=bg.between(-220,220),z=bg.between(-73,203)
    if(Math.abs(x)<city.walls[1]+5&&z<115)continue
    const h=bg.between(3.1,9)
    bg.box(bg.pick([0x807468,0xa09584,0x777778]),[x,h*.5,z],[7.9,h,8.2])
    for(const s of [-1,1])bg.box(p.tile,[x,h+.75,z+s*2.21],[8.25,.23,4.84],[s*.34,0,0])
  }
  store(bg,'远处街坊')
  return {kit,store,flames,library,update(eye,above){
    temple.visible=above||eye.z>city.gate&&eye.x>city.walls[0]*.69
    for(const obj of near)obj.group.visible=!above&&Math.hypot(eye.x-obj.x,eye.z-obj.z)<city.limit
  }}
}
