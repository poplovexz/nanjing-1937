import {campus} from './landmarks/suiyuan.js'
import {temple,qinhuai} from './landmarks/qinhuai.js'
import {beds,layout,linen} from './bedding.js'
import {workshop,ink as c,pi} from './workshop.js'
import {furnish} from './parts.js'

const recipes={
  street:{build:street,size:[36,50],lot:[19,24],offset:12,yaw:.39},
  home:{build:home,size:[13,12], yaw:-.49},
  river:{build:river,size:[25,19], yaw:.45},
  college:{build:college,size:[42,54],offset:13,yaw:-.54},
  hospital:{build:hospital,size:[12,18], yaw:-.58},
  burial:{build:burial,size:[23,17], yaw:.39}
}
export function makeModel(chapter,live=false,walk=false){
  const {build,size,lot=size,offset=0,yaw}=recipes[chapter.id]
  const [width,depth]=size
  const kit=workshop(chapter.id.split('').reduce((seed,s)=>seed*31+s.charCodeAt(0),1))
  const parts=furnish(kit)
  if(!live||!offset)for(const [color,top,bottom,edge] of [[c.ground,0,-.29,.01],[c.trim,-.29,-.348,.045],[c.base,-.348,-.82,.076]]){
    kit.box(color,[0,(top+bottom)/2,0],[width+edge,bottom-top,depth+edge])
  }
  if(live)parts.person=()=>{}
  kit.pivot([0,0,live?0:offset],0,()=>{
    const k={...kit,...parts,width:lot[0],depth:lot[1],live,walk}
    if(chapter.id==='college'&&!walk)campus(k)
    if(chapter.id==='street'&&!live){
      const end=-16
      kit.pivot([-qinhuai.axis,0,end-qinhuai.arch],0,()=>temple(k,undefined,false))
    }
    build(k)
  })
  return {model:kit.finish(chapter.title+' · 推测性空间模型'),size,yaw}
}

function street({width,depth,pivot,box,beam,stone,person,cart,house,between,pick}){
  box(c.paving,[0,.012,0],[8,.024,depth])
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const z=-9+i*6
      const broken=s>0?i===0||i===2:i===1
      pivot([s*6.74,0,z],-s*pi/2,()=>{
        const h=between(4.8,6.55)
        house(5.86,5,h,broken)
        if(!broken){
          box(c.rail,[0,h*.49,2.99],[5.88,.13,1.2],[.25,0,0])
          box(c.soot,[1.95,h*.61,3.03],[.102,2.1,.54])
        }
      })
    }
    for(let i=0;i<260;i++){
      const r=between(.048,.25)
      const x=s*between(2.24,width*.23)
      stone(pick([c.stone,c.tile,c.ochre,c.wall]),[x,between(.04,.26),between(-11.78,11.78)],[r,r*.58,r*.81],[0,between(0,pi),0])
    }
    for(let i=0;i<14;i++){
      const z=between(-10,10)
      beam(c.soot,[s*3.9,.11,z],[s*between(1.9,3.4),between(.1,1.26),z+1.37],.13,true)
    }
  }
  let last
  for(const z of [-10,-1,8]){
    const x=z===-1?-1.91:-3.2
    beam(c.rail,[-3.22,0,z],[x,7.95,z],.108)
    for(const y of [7.17,7.73]){
      box(c.wood,[x,y,z],[2.03,.11,.13])
      for(const d of [-.8,-.44,.44,.8]) box(c.linen,[x+d,y+.123,z],[.083,.206,.09])
    }
    if(last) for(const d of [-.8,-.44,.44,.8]){
      let a=[last.x+d,7.86,last.z]
      for(let i=1;i<=10;i++){
        const f=i/10
        const b=[last.x+(x-last.x)*f+d,7.86-3.06*f*(1-f),last.z+(z-last.z)*f]
        beam(c.soot,a,b,.017)
        a=b
      }
    }
    last={x,z}
  }
  cart(-2.69,6,-.39,false)
  person(.7,6,0,'bag')
  person(1.43,5.28,.26,'walk',0,.79)
  for(let i=0;i<19;i++)person((i%4-1.5)*1.03+between(-.19,.19),-10+Math.floor(i/4)*2.82+between(-1,1),between(-.41,.45),i%3?'walk':'bag',0,between(.81,1.04))
}

function home({live,width,depth,box,ball,tree,windowGrid,roof,pivot,add,beam}){
  for(const s of [-1,1]){
    box(c.wall,[s*6.36,1.52,-.08],[.26,3.04,depth-.17])
    box(c.tile,[s*6.36,3.05,-.08],[.33,.18,depth-.11])
  }
  box(c.wall,[-5.04,1.54,-5.55],[2.9,3.08,.48])
  box(c.wall,[2.42,1.54,-5.55],[8.11,3.08,.48])
  box(c.rail,[-2.62,2.79,-5.55],[2,.58,.49])
  if(!live)for(const s of [-1,1])pivot([-2.62+s*.975,0,-5.54],s*.78,()=>box(c.wood,[-s*.48,1.24,0],[.96,2.5,.13]))
  pivot([0,0,-5.55],0,()=>roof(width,.43,3.11))
  windowGrid(1.17,1.79,-5.28,1.45,1.3,5,4)
  tree(4.73,-2.98,4.7)
  add('rod',c.stone,[4.73,.18,-2.98],[1.04,.36,1.04])
  for(let i=0;i<7;i++)for(let j=0;j<6;j++)
    box(c.paving,[i*.704-2.7,.017,j*.845-4.75],[.684,.035,.814])
  box(c.pine,[0,.095,3.24],[12.46,.19,5.29])
  for(const s of [-1,1]){
    box(c.wall,[s*3.86,1.57,.65],[4.87,3.14,.27])
    for(const x of [1.44,6.1])box(c.rail,[x*s,1.64,.78],[.22,3.28,.27])
    windowGrid(s*3.75,1.84,.79,2.25,1.71,6,4)
  }
  box(c.rail,[0,3.22,.68],[12.41,.26,.35])
  for(const s of [-1,1])for(const t of [-1,1]){
    box(c.wood,[3.74+s*1.26,.93,3.27+t*.76],[.093,1.43,.092])
    box(c.wood,[-3.51+s*.84,.62,3.35+t*.52],[.126,.84,.12])
  }
  box(c.rail,[3.74,.63,3.27],[2.68,.26,1.62])
  box(c.linen,[3.74,.84,3.27],[2.56,.16,1.52])
  ball(c.coat[1],[3.84,.986,3.41],[1.1,.184,.71])
  box(c.wood,[-3.51,1.06,3.35],[1.98,.121,1.39])
  for(const x of [-3.97,-3.37,-2.91])add('rim',c.paper,[x,1.19,3.3],[.129,.135,.129])
  box(c.wood,[.76,.5,3.51],[.1,.62,.53],[0,.46,0])
  for(const y of [.29,.73])beam(c.wood,[.76,y,3.51],[1.27,y,3.25],.074,true)
}

function river({width,depth,box,stone,person,beam,tree,house,between,pivot}){
  box(c.water,[0,.047,4.76],[width,.094,9.48])
  for(let i=0;i<360;i++)
    box(c.ripple,[between(-11.75,11.75),.095,between(.27,9.41)],[between(.13,1.13),.011,.027])
  for(let i=0;i<5;i++){
    const y=(i+1)*.228
    box(c.ground,[0,y/2,-.84-i*1.76],[width,y,1.78])
    for(let j=0;j<57;j++)stone(c.stone,[between(-12.3,12.3),y,-i*1.76],[.225,.124,.16])
  }
  for(let i=0;i<6;i++)for(let j=0;j<21;j++){
    const x=-11.52+j*.97+between(-.08,.08)
    if(x>5.2&&x<8) continue
    person(x,-.85-i*.91,between(-.48,.48),'sit',.228*(1+Math.floor(i/2)),between(.85,1.05))
  }
  for(let j=0;j<4;j++)person(-9+j*6,-6.46,.29,'stand',.912)
  for(const x of [-9.6,0,9.6])pivot([x,1.14,-8],0,()=>house(5.27,2.72,3.15))
  for(const x of [-6.4,5.48])tree(x,-8,4.56)
  box(c.iron,[6.5,.31,5.99],[9.2,.56,2.51])
  box(c.pine,[6.5,.644,5.99],[9.15,.11,2.43])
  for(let j=0;j<24;j++) box(c.rail,[6.5,.477+j*.008,-.47+j*.228],[1.9,.138,.215])
  for(const s of [-1,1]){
    const x=6.5+s*.884
    for(let j=0;j<6;j++){
      const a=-.47+j*.9
      beam(c.iron,[x,.55,a],[x,1.55,a+.9],.037)
      beam(c.iron,[x,1.55,a],[x,.55,a+.9],.037)
    }
    beam(c.iron,[x,1.55,-.47],[x,1.55,4.93],.04)
    for(const z of [4.8,7.18])beam(c.wood,[x+3.43*s,0,z],[x+3.43*s,1.46,z],.14)
  }
}

function college({live,person,box,beam,add,ball,between}){
  box(c.ground,[0,-.096,2.6],[19.3,.19,15.3])
  for(let i=0;i<110;i++)beam(c.pine,[9.43,0,-3+i*.112],[9.43,between(1.6,1.9),-3+i*.112],.045)
  for(const y of [.34,1.28])box(c.wood,[9.4,y,3],[.094,.092,12.53])
  for(const x of [3.75,8.38])for(const z of [.69,5.36])beam(c.rail,[x,0,z],[x,3.35,z],.079)
  for(const s of [-1,1])box(c.linen,[6.05+s*1.35,3.39,3],[2.88,.087,5.39],[0,0,-s*.3])
  box(c.wood,[4.49,.8,3],[.99,.12,4.25])
  for(const z of [1.26,4.69]){
    for(const x of [4.11,4.86])box(c.pine,[x,.4,z],[.1,.8,.1])
    add('rim',c.iron,[4.51,1.052,z],[.51,.42,.51])
    add('rod',c.paper,[4.51,1.266,z],[.456,.012,.456])
    person(5.4,z,-pi/2,'nurse')
  }
  if(live)return
  for(let j=0;j<2;j++)for(let i=0;i<14;i++){
    const z=1.4+j*3.22+Math.sin(i*.43)+between(-.27,.27)
    person(3.24-i*1.02,z,pi/2, i%2?'bag':'stand',0,between(.85,1.03))
    if(i%3===0) person(3.41-i*1.02,z+.59,1.38,'stand',0,.64)
    ball(c.linen,[3.59-i*1.02,1,z],[.159,.091,.14])
  }
}

function hospital({live,walk,box,beam,ball,windowGrid,pivot,person,add,depth}){
  if(!walk)box(c.wall,[0,2.21,-8.84],[12,4.42,.32])
  if(!walk)box(c.glass,[0,1.59,-8.62],[2.3,3.18,.15])
  for(let i=0;i<35;i++)box(i%2?c.pine:c.wood,[0,.012,-8.47+i*.495],[12,.024,.488])
  for(const s of [-1,1])pivot([s*5.9,0,0],-s*pi/2,()=>{
    const high=s>0
    box(c.water,[0,high?.83:.23,0],[depth,high?1.66:.46,.2])
    if(high){
      box(c.wall,[0,3.08,0],[depth,2.84,.2])
      for(let i=0;i<6;i++)windowGrid(i*3-7.5,2.57,.11,1.93,2.57,3,4)
    }
  })
  const {top,width,length}=layout
  for(const {row:i,side:s,x,z,yaw} of beds){
    pivot([x,0,z],yaw,()=>{
      const frame=0xaaada4
      box(frame,[0,top-.206,0],[width,.07,length])
      box(c.paper,[0,top-.089,0],[width-.028,.178,length-.043])
      for(const side of [-1,1]){
        const end=side*(length/2-.027),rise=side>0?1.23:1.035
        const edge=side*(width/2-.025)
        for(const y of [top-.029,top-.136])beam(c.linen,[edge,y,-1.195],[edge,y,1.195],.011)
        for(let j=-4;j<=4;j++){
          const u=j*.15,post=Math.abs(j)===4
          beam(frame,[u,post?.042:top-.12,end],[u,rise,end],post?.025:.014)
          if(post){
            ball(frame,[u,rise+.019,end],[.035,.035,.035])
            ball(c.iron,[u,.045,end],[.044,.044,.044])
          }
        }
        for(const y of [rise,top-.11])beam(frame,[-.6,y,end],[.6,y,end],.024)
      }
      if(!live){
        add('pillow',c.paper,[0,top,0],[1,1,1])
        add('quilt',i%2?c.linen:c.stone,[0,top,0],[1,1,1])
        ball(c.hair,[0,top+.169,linen.bed.head],[.091,.094,.131])
        ball(c.skin,[0,top+.198,linen.bed.head-.014],[.083,.089,.104])
        ball(c.skin,[0,top+.278,linen.bed.head-.016],[.019,.025,.028])
        ball(c.linen,[0,top+.103,.392],[.236,.116,.221])
        for(const d of [-1,1]){
          beam(c.linen,[d*.144,top+.126,.465],[d*.257,top+.116,.221],.065)
          beam(c.linen,[d*.257,top+.116,.221],[d*.127,top+.29,.151],.059)
          ball(c.skin,[d*.099,top+.299,.143],[.068,.032,.043])
        }
      }
    })
    if(i%2===(s>0?0:1))person(s*3.28,z+.98,pi,'nurse')
    const stand=s*2.145
    add('rod',c.wood,[stand,.486,z],[.235,.052,.235])
    for(const d of [-1,1])for(const n of [-1,1])beam(c.rail,[stand+d*.16,.023,z+n*.16],[stand+d*.13,.475,z+n*.13],.021)
    add('rod',c.paper,[stand,.573,z],[.073,.125,.073])
    add('rod',c.iron,[stand,.641,z],[.075,.008,.075])
    add('rod',c.paper,[stand,.645,z],[.067,.008,.067])
    if(s>0){
      beam(c.rail,[0,3.43,z],[0,4.46,z],.018)
      add('coat',c.paper,[0,3.38,z],[.33,.23,.33])
    }
  }
  for(const z of [-4.53,2.97,6.18])person(z>0?.7:-.9,z,-pi/2,'stand')
}

function burial({walk,width,box,stone,cart,tree,person,beam,between}){
  if(!walk)box(c.stone,[0,1.54,-7.88],[width,3.08,1.16])
  if(!walk)for(let i=0;i<23;i++)box(c.stone,[i-11,3.32,-7.38],[.58,.5,.23])
  for(const x of [-9.9,-3.04,4.28,10.48])tree(x,-6.12,between(4,6.5))
  for(let j=0;j<3;j++){
    const z=j*4-3.69
    if(!walk)for(let i=0;i<55;i++)stone(c.earth,[-10+i*.21,between(.01,.24),z+between(-.45,.45)],[.67,between(.22,.49),.52])
    for(let i=0;i<3;i++)person(-8+i*3,z-1.36,between(-.56,.6),'dig')
  }
  cart(8.85,1.64,-.4,true)
  person(6.66,2.44,-.82,'stand')
  person(4.48,3.44,.47,'sit')
  beam(c.pine,[6.4,0,2.76],[6.4,1.28,2.76],.031)
  for(let i=0;i<190;i++){
    const x=between(2,10.93),z=between(-4,7.8)
    beam(c.bag,[x,0,z],[x+.091,between(.079,.31),z+.12],.017)
  }
}
