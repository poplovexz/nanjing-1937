import * as T from 'three'
import {bracket,roof,timber as p} from './roof.js'

// North bank faces south (+Z). The projection compresses the distances
// from the commercial street and between the gates of the temple.
export const qinhuai={
  axis:31,arch:79,gate:72,hall:63.5,bank:86,opposite:100,
  west:14.35,east:49.58,water:-.79,bridge:16.86,span:4.64,
  timber:0x502f24,ochre:0x997143,stone:0xaaa296,shade:0x514438,wall:0x9f5543,
  panels:['南貨','布莊','素菜','中將湯','眼藥','茶莊','綢緞']
}
const q=qinhuai,sides=[-1,1],pi=Math.PI
function plaque(k,words,pos,w,h,light=false){
  k.box(light?p.slab:p.beam,pos,[w+.254,h+.2,.147])
  if(k.sign)k.sign(words,[pos[0],pos[1],pos[2]+.091],w,h,false,light)
}
function gatehouse(k,solid){
  const bays=[[-4.17,3.37,5.21],[0,4.97,8.18],[4.17,3.37,5.21]]
  const wood=q.timber
  for(const x of [-5.84,-2.49,2.49,5.84]){
    const high=Math.abs(x)<3,height=high?8.22:5.25
    k.add('rod',wood,[x,height/2,0],[.182,height,.182])
    for(const t of sides){
      const z=t*(high?2.14:1.75)
      k.beam(wood,[x,.25,z],[x,height-.85,0],.107)
      k.box(q.stone,[x,.27,z],[.48,.56,.5])
      solid(x,z/2,.34,Math.abs(z)+.32)
    }
    k.box(q.stone,[x,.5,0],[.65,1.01,.68])
    for(const y of [.93,height-1.1,height-1.91])k.add('rod',p.edge,[x,y,0],[.206,.106,.206])
  }
  for(const [x,w,h] of bays){
    const large=!x,d=large?2.43:1.83
    roof(k,[x,h,0],w+(large?2.67:1.18),d,large?1.37:1.06,'pavilion')
    const lower=large?4.12:2.95
    k.box(wood,[x,(h+lower-.71)/2,0],[w-.23,h-lower-.71,.176])
    for(const y of [lower,lower+.27,h-1.06,h-.67]){
      k.box(p.beam,[x,y,0],[w+.43,.228,.35])
      k.box(q.ochre,[x,y+.07,0],[w+.24,.021,.37])
    }
    const n=large?9:6
    for(let j=0;j<n;j++){
      const u=x+(j/(n-1)-.5)*w
      bracket(k,u,h-.64,0,.84,wood)
      k.box(wood,[u,h-.26,0],[.18,.25,d*.91])
    }
    for(let j=1;j<n;j++){
      const u=x+(j/n-.5)*w
      k.box(0x663f2d,[u,lower+.81,0],[.23,.51,.23],[0,0,.55])
      for(const v of [lower+.52,h-1.37])k.box(q.ochre,[u,v,0],[.26,.062,.245])
    }
    for(const s of sides){
      k.beam(wood,[x+w*s*.47,lower-1,0],[x+w*s*.22,lower,0],.19,true)
      if(large)k.pivot([0,0,0],s>0?0:pi,()=>plaque(k,'天下文樞',[x,6.02,.178],3.29,1.26,true))
    }
  }
}
function lingxing(k,solid){
  const stone=q.stone
  for(const x of [-6,-2.5,2.5,6]){
    const height=Math.abs(x)<3?6.34:5.2
    k.box(stone,[x,height/2,0],[.36,height,.39])
    k.box(p.slab,[x,.49,0],[.71,.98,.93])
    k.box(stone,[x,height-.22,0],[.65,.17,.74])
    k.ball(stone,[x,height+.12,0],[.238,.34,.238])
    for(const t of sides)k.add('rod',stone,[x,.69,t*.54],[.39,.29,.39],[0,0,pi/2])
    solid(x,0,.83,1.64)
  }
  for(const s of [-1,0,1]){
    const x=s*4.25,w=s?3.5:5,h=s?4.35:5.33
    for(const y of [h-1.06,h])k.box(stone,[x,y,0],[w+.42,.28,.38])
    for(let i=1;i<8;i++)k.box(p.slab,[x+w*(i/8-.5),h-.55,0],[.18,.89,.23])
    if(!s)plaque(k,'櫺星門',[0,h-.55,.19],2.34,.86,true)
  }
}
function courtyard(k,solid){
  const width=16.8,d=8,top=6.24
  const {box,beam}=k
  box(q.wall,[0,2.82,0],[width,5.63,d])
  box(p.slab,[0,.44,0],[width+2,.87,d+2.37])
  for(let j=0;j<5;j++)box(p.slab,[0,.08*j,d*.5+2.53-j*.309],[6.64,.163*(j+1),.35])
  box(p.beam,[0,top-.68,0],[width+.7,1.13,d+2.11])
  for(let i=-3;i<=3;i++){
    const x=i*2.32
    box(i%2?p.frame:0x221e1a,[x,2.97,d/2],[2.16,4.17,.206])
    for(let j=-3;j<=3;j++)if(k.random()>.22)
      box(p.beam,[x+j*.29,3.55,4.129],[.059,k.between(1.52,2.82),.089])
    box(q.timber,[x,1.68,4.09],[2.11,1.61,.14])
    for(const y of [2.52,4.76])box(q.timber,[x,y,4.185],[2.29,.11,.109])
  }
  for(let i=-4;i<=4;i++)k.add('rod',p.red,[i*2.05,3.2,4.86],[.179,5.04,.179])
  for(let i=-9;i<=9;i++)bracket(k,i*.97,top-.71,4.91)
  roof(k,[0,top,0],width+3.73,d+4.62,3.39,'hall')
  plaque(k,'大成殿',[0,5.34,5.28],2.67,.99)
  solid(0,0,width+1.98,d+2.44)
  solid(0,d/2+1.67,6.61,1.95)
  for(const a of sides){
    const x=a*11.53
    k.box(q.wall,[x,1.73,8.5],[9.7,3.47,.58])
    roof(k,[x,3.54,8.5],10.07,1.19,.71,'gallery')
    solid(x,8.5,9.7,.61)
    k.box(q.wall,[a*10.65,1.64,2.43],[.55,3.28,11.87])
    solid(a*10.65,2.43,.55,11.87)
    for(let i=0;i<13;i++){
      const z=i*.92-3.1
      if(i%3)beam(q.shade,[x,z*.11+.21,z],[x+a*1.62,4.48,z+.81],.117)
      for(let j=0;j<5;j++)k.stone(k.pick([p.ash,q.shade,p.slab,p.beam]),
        [x+a*k.between(0,2.4),.14,z+k.between(0,1)],[.34,k.between(.11,.44),.264])
    }
  }
}
function railing(k,x,z,length,angle=0){
  const bays=Math.round(length/2.12),pitch=length/bays
  const panel=k.geometry('perforatedStone',()=>{
    const border=new T.Shape()
    border.moveTo(-1,0);border.lineTo(1,0);border.lineTo(1,.592);border.lineTo(-1,.592);border.closePath()
    for(const x of [-.45,.45]){
      const hole=new T.Path()
      hole.absarc(x,.316,.164,0,pi*2,true)
      border.holes.push(hole)
    }
    return new T.ExtrudeGeometry(border,{steps:1,depth:.12,bevelSize:.011,bevelThickness:.008,bevelSegments:1})
  })
  k.pivot([x,0,z],angle,()=>{
    for(let i=0;i<=bays;i++){
      const u=i*pitch-length/2
      k.box(q.stone,[u,.52,0],[.194,1.04,.185])
      k.box(p.slab,[u,.91,0],[.22,.086,.22])
      k.ball(q.stone,[u,1.03,0],[.117,.145,.117])
      if(i<bays)k.add(panel,q.stone,[u+pitch/2,.095,-.06],[pitch/2,1,1])
    }
    for(const y of [.094,.708])k.box(p.slab,[0,y,0],[length,.118,.17])
  })
}
function bank(k,solid){
  const {west,east,bridge,span,bank,opposite,water}=q
  const length=east-west,x=(east+west)/2,z=(bank+opposite)/2,d=opposite-bank
  const end=bridge+span/2
  for(const v of [bank,opposite]){
    k.panel('brick',[x,water,v+(v===bank?-.17:.17)],[length+.3,-water*2,.37])
    k.box(p.slab,[x,-.05,v],[length,.19,.36])
  }
  k.panel('paving',[x,-.073,bank-6.41],[length,.171,12.66])
  k.panel('paving',[bridge,-.251,z],[span,.57,d+.59])
  for(const side of sides){
    const u=bridge+side*span*.49
    railing(k,u,z,d,pi*.5)
    for(let j=-2;j<=2;j++)k.beam(q.shade,[u,water-.61,z+j*d/5],[u,0,z+j*d/5],.139)
    solid(u,z,.19,d)
  }
  railing(k,(east+end)*.5,bank-.23,east-end)
  solid((east+end)/2,z-.19,east-end+.12,d+.85)
  solid(west-.09,z,.24,d)
  for(const u of [east,west])k.panel('brick',[u,water,z],[.38,-water*2,d])
  const wallLength=east-end
  k.pivot([(end+east)/2,0,opposite+.48],pi,()=>{
    k.panel('plaster',[0,2.25,0],[wallLength,4.66,.83],0x9c8d7d)
    roof(k,[0,4.68,0],wallLength+.48,1.51,.7,'gallery')
    const pitch=wallLength/q.panels.length
    q.panels.forEach((text,i)=>{
      const x=(i-(q.panels.length-1)/2)*pitch
      if(k.sign)k.sign(text,[x,2.39,.474],pitch-.16,2.94,false,!!(i%2),'wall')
      k.box(q.stone,[x+pitch/2,2.29,.462],[.13,4.47,.12])
    })
  })
  solid((end+east)/2,opposite+.48,wallLength,.91)
}
export function temple(k,solid=()=>{},waterfront=true){
  const place=(z,build)=>k.pivot([q.axis,0,z],0,()=>build(k,(x,v,w,d)=>solid(q.axis+x,z+v,w,d)))
  place(q.hall,courtyard)
  place(q.gate,lingxing)
  place(q.arch,gatehouse)
  if(!waterfront)return
  bank(k,solid)
  for(const a of sides){
    const x=q.axis+a*10.61,z=q.arch-3.49
    k.pivot([x,0,z],0,()=>{
      k.box(p.slab,[0,.147,0],[3.66,.294,3.23])
      for(const u of sides)for(const v of sides)k.add('rod',p.red,[u*1.49,2.12,v*1.31],[.122,4,.122])
      k.box(q.timber,[0,3.97,0],[3.48,.48,3.09])
      roof(k,[0,4.29,0],5.21,4.6,1.76,'pavilion')
      for(const v of sides)k.box(q.shade,[v*1.41,.67,0],[.3,.21,2.81])
    })
    solid(x,z,3.75,3.28)
    k.tree(x+a*2.36,z-1.76,6.48)
  }
}
