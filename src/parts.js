import {winterTree} from './winter.js'
import {ink as c,pi} from './workshop.js'

export function furnish(w){
  const {box,ball,stone,add,beam,pivot,random,between,pick}=w
  function person(x,z,yaw=0,pose='stand',y=0,scale=1){
    pivot([x,y,z],yaw,()=>{
      const sit=pose==='sit', working=pose==='dig', nurse=pose==='nurse'
      const move=pose==='walk'||pose==='bag'
      const dress=nurse?c.paper:pick(c.coat), pants=nurse?c.linen:pick(c.coat)
      const hip=sit?.23:.85, lean=working?.42:.04, top=hip+(working?.37:.52)
      const h=top+.225, cap=random()<.42
      add('coat',dress,[0,(hip+top)/2-.02,lean/2],[.253,.65,.165],[working?.8:.09,0,0])
      ball(dress,[0,top-.055,lean],[.242,.114,.141])
      ball(c.skin,[0,top+.04,lean+.04],[.075,.11,.081])
      const face=lean+.07
      ball(c.skin,[0,h-.04,face],[.115,.153,.121],[.17,0,0])
      ball(c.hair,[0,h+.018,face-.028],[.125,.114,.131])
      ball(c.skin,[0,h-.079,face+.108],[.025,.03,.025])
      if(nurse) box(c.paper,[0,h+.103,face],[.246,.102,.172],[.3,0,0])
      else if(cap) {
        ball(dress,[0,h+.065,face],[.142,.096,.15])
        ball(dress,[0,h+.035,face+.118],[.131,.02,.1])
      }else if(random()>.46) ball(c.hair,[0,h-.02,face-.13],[.071,.073,.07])
      if(pose==='bag'){
        ball(c.bag,[0,1.13,-.243],[.31,.33,.21])
        beam(c.rail,[-.26,1.1,-.18],[.26,1.1,-.18],.03)
      }
      for(const s of [-1,1]){
        const step=move?s*.225:0
        const a=[s*.108,hip+.02,0],k=[s*.122,sit?.48:.45,sit?.345:step*.6+.06]
        const foot=[s*.13,.1,sit?.545:step]
        beam(pants,a,k,.114)
        ball(pants,k,[.112,.105,.108])
        beam(pants,k,foot,.093)
        ball(c.soot,[foot[0],.065,foot[2]+.058],[.097,.067,.161])
        const shoulder=[s*.194,top-.055,lean]
        const elbow=[s*.25,top-.315,lean+(sit?.235:working?.1:0)]
        const hand=[s*.157,top-(sit?.27:working?.42:pose==='bag'?.216:.551),lean+(sit?.5:working?.31:move?.14-step:.18)]
        beam(dress,shoulder,elbow,.089)
        ball(dress,elbow,[.087,.091,.09])
        beam(dress,elbow,hand,.078)
        ball(c.skin,hand,[.055,.077,.051])
      }
      if(working){
        beam(c.pine,[0,.1,1],[0,1.25,.58],.026)
        box(c.iron,[0,.14,1],[.23,.31,.04],[-.32,0,0])
      }
    },scale)
  }
  const tree=(x,z,h)=>winterTree(w,x,z,h)
  function cart(x,z,yaw,load){
    pivot([x,0,z],yaw,()=>{
      for(let i=-3;i<=3;i++)box(i%2?c.wood:c.pine,[i*.178,.61,0],[.174,.079,1.716])
      for(const a of [-.691,0,.691])box(c.rail,[0,.553,a],[1.35,.065,.099])
      for(const s of [-1,1]){
        for(const i of [0,1])box(i?c.pine:c.wood,[.606*s,.724+i*.152,0],[.062,.139,1.718])
        for(const z of [-.772,-.347,.347,.772]){
          box(c.rail,[s*.657,.769,z],[.047,.425,.057])
          for(const y of [.612,.736,.882])ball(c.iron,[s*.683,y,z],[.01,.013,.013])
        }
        beam(c.wood,[s*.49,.57,-.82],[s*.4,.14,2.48],.071,true)
        beam(c.pine,[s*.4,.14,2.48],[s*.4,.127,2.8],.032)
        for(let i=0;i<6;i++)add('rod',c.bag,[s*.4,.137-i*.002,2.49+i*.027],[.037,.022,.037],[pi/2,0,0])
        const dx=.763*s
        for(const offset of [-.023,.023])add('ring',c.rail,[dx+offset,.55,0],[.498,.498,.498],[0,pi/2,0])
        add('ring',c.iron,[dx,.55,0],[.518,.518,.518],[0,pi/2,0])
        for(let j=0;j<14;j++){
          const a=j*pi*2/14
          beam(c.pine,[dx,.55,0],[dx,.55+.49*Math.sin(a),.49*Math.cos(a)],.019)
        }
        for(const [offset,r,thickness,dye] of [[0,.099,.212,c.wood],[.084,.106,.03,c.iron],[.113,.071,.031,c.rail],[.135,.032,.025,c.iron]]){
          add('rod',dye,[dx+s*offset,.55,0],[r,thickness,r],[0,0,pi/2])
        }
      }
      beam(c.iron,[-.89,.55,0],[.89,.55,0],.065)
      if(load) for(let i=0;i<5;i++){
        const offset=i>2?i-3.5:i-1
        beam(c.bag,[offset*.351,i>2?1.16:.85,-.81],[offset*.351,i>2?1.16:.85,.92],.175)
      }
    })
  }
  function roof(width,depth,height,broken=false){
    const reach=depth*.5+.24, rise=depth*.235
    const length=Math.hypot(reach,rise)
    beam(c.soot,[-width*.5,height+rise,0],[width*.5,height+rise,0],.118)
    for(const s of [-1,1]){
      if(!broken) box(c.tile,[0,height+rise*.5,s*reach/2],[width,.109,length],[s*Math.atan(rise/reach),0,0])
      for(let i=-width/2;i<width/2;i+=broken?.51:.195){
        if(broken&&random()<.52) continue
        beam(broken?c.soot:pick([c.rail,c.tile,c.tile]),[i,height+rise+.04,0],[i,height+.04,s*reach],broken?.105:.066,broken)
      }
      beam(c.rail,[-width/2,height,s*reach],[width/2,height,s*reach],.134,true)
    }
  }
  function windowGrid(x,y,z,width,height,cols,rows){
    box(c.glass,[x,y,z],[width,height,.06])
    for(let i=0;i<=cols;i++) box(c.rail,[x+width*(i/cols-.5),y,z+.04],[.05,height,.08])
    for(let i=0;i<=rows;i++) box(c.rail,[x,y+height*(i/rows-.5),z+.04],[width,.055,.09])
    box(c.stone,[x,y-height/2,z],[width+.15,.091,.33])
  }
  function house(width,depth,height,broken=false){
    const z=depth/2,front=width/2
    if(!broken)box(c.wall,[0,height/2,0],[width,height,depth])
    else{
      box(c.soot,[0,height*.43,-z+.085],[width,height*.86,.17])
      for(const side of [-1,1])
        box(c.stone,[side*(front-.1),height*.33,0],[.2,height*.66,depth])
    }
    for(const sign of [-1,1]) box(c.rail,[sign*(front-.09),height/2,z],[.17,height,.19])
    for(const y of [height,.18,height/2]) box(c.wood,[0,y,z+.01],[width,.18,.21])
    if(!broken){
      const count=Math.floor(width/1.7)
      for(let i=0;i<count;i++){
        const x=width*((i+.5)/count-.5)
        windowGrid(x,height*.735,z+.031,width/count*.78,height*.264,4,3)
        if(i) windowGrid(x,height*.268,z+.031,width/count*.78,height*.29,3,3)
        else box(c.wood,[x,height*.221,z+.044],[width/count*.77,height*.445,.15])
      }
    }else for(let i=0;i<27;i++){
      stone(pick([c.soot,c.stone,c.rail]),[between(-front,front),.2,between(-z,z)],[between(.2,.5),between(.1,.67),.29])
    }
    roof(width,depth,height,broken)
  }
  return {person,tree,cart,roof,windowGrid,house}
}
