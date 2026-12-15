import * as T from 'three'
import {half,ink} from './studio.js'
const signs=[-1,1]
export function lettering(ctx,text,x,y,size,color,font='Noto Serif CJK SC'){
  ctx.font='600 '+size+'px "'+font+'",serif'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle=color
  ctx.fillText(text,x,y)
}
function panes(g,x,y,z,w,h,columns,rows,color,turned=false){
  const {box}=g
  const frame=(u,v,a,b)=>box(color,x+(turned?0:u),y+v,z+(turned?u:0),a,b,.088,turned?half:0)
  for(let n=0;n<=columns;n++){
    const thick=n===0||n===columns?.066:n===columns/2?.047:.022
    frame(-w/2+n*w/columns,0,thick,h)
  }
  for(let n=0;n<=rows;n++)frame(0,-h/2+n*h/rows,w,n===0||n===rows?.069:.024)
}
export function windowWall(g,{z,x,y,width,height,span,top,night=false}){
  const {box,oak,wall,panel,paint}=g
  const bottom=y-height/2,above=top-y-height/2
  box(wall,0,bottom/2,z,span,bottom,.2)
  box(wall,0,top-above/2,z,span,above,.2)
  for(const s of signs){
    const w=span/2-width/2-s*x
    box(wall,x+s*(width+w)/2,y,z,w,height,.2)
  }
  panes(g,x,y,z,width,height,6,4,oak)
  box(oak,x,bottom,z+.012,width+.19,.066,.37)
  if(night){
    const view=paint(1,(c,w,h)=>{
      const tone=c.createLinearGradient(0,0,0,h)
      tone.addColorStop(0,'#253845')
      tone.addColorStop(.7,'#697580')
      tone.addColorStop(1,'#36474e')
      c.fillStyle=tone;c.fillRect(0,0,w,h)
      for(let i=0;i<13;i++){
        const x=i*w/11,y=h*(.5+.14*Math.cos(i*5))
        c.fillStyle='#253337'
        c.fillRect(x,y,w/7,h)
        c.fillStyle='#a7906a'
        for(let j=0;j<3;j++)c.fillRect(x+12+j*14,y+14,8,14)
      }
    },true)
    panel(view,x,y,z-3,span*3,top*3)
  }
  // A winter canopy beyond the window. Keep the view clear in the middle.
  const twice=Math.PI*2
  function limb(x,y,z,slope,len,radius,seed){
    const dx=len*Math.sin(slope),dy=len*Math.cos(slope),k=Math.cos(seed*twice)
    const a=x+dx,b=y+dy,c=z+.15*k
    g.line(0x493f31,radius,[[x,y,z],[x+dx*.43+k*len*.08,y+dy*.45,z],[a,b,c]])
    if(radius<.005)return
    limb(a,b,c,slope-.12+k*.32,len*(.74+k*.05),radius*.66,seed+1.357)
    limb(a,b,c,slope+.47+k*.21,len*(.56-k*.12),radius*.51,seed+2.619)
  }
  for(const s of signs)limb(x+s*width*.74,0,z-1.31+s*.31,-s*.19,1.35,.046,s*.197)
  if(!night)courtyard(g,z,width,limb)
}
// The testimony mentions a playing field and a pond. Their relative positions
// and the silhouette of the far bank are illustrative.
function courtyard(g,z,width,limb){
  const ground=-3.25
  const {box,mat,place,round}=g
  for(const s of signs)round(ink.oak,s*width*.74,ground/2,z-1.31+s*.31,.117,-ground,.059)
  const earth=mat(0xb4aa83,'earth'),chalk=0xd0c2a4
  box(earth,0,ground-.06,z-30,96,.12,68)
  const field={x:-9,w:17,d:25,z:z-24}
  box(mat(0xddc8ad,'earth'),field.x,ground+.01,field.z,field.w+2,.04,field.d+2)
  for(const side of signs){
    box(chalk,field.x+side*field.w/2,ground+.04,field.z,.083,.01,field.d)
    box(chalk,field.x,ground+.04,field.z+side*field.d/2,field.w,.01,.085)
    const end=field.z+side*field.d/2
    for(const dx of signs)round(chalk,field.x+dx*2,ground+1,end,.045,2)
    box(chalk,field.x,ground+2,end,4.08,.091,.085)
  }
  box(chalk,field.x,ground+.04,field.z,field.w,.01,.084)
  place(new T.RingGeometry(2.4,2.49,48),chalk,field.x,ground+.05,field.z,[-half])
  const pond={x:6.57,z:z-18,w:6,d:9.6}
  const water=new T.CircleGeometry(1,84)
  water.scale(pond.w,pond.d,1)
  const surface=g.paint(1,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h)
    grad.addColorStop(0,'#687262')
    grad.addColorStop(.45,'#b0bdaf')
    grad.addColorStop(1,'#798d8c')
    c.fillStyle=grad;c.fillRect(0,0,w,h)
    for(let i=0;i<850;i++){
      c.fillStyle=i%3?'#f7f4c841':'#36494232'
      c.fillRect(w*(.5+.5*Math.sin(i*17.31)),h*(.5+.5*Math.sin(i*3.34)),8+12*Math.sin(i*7),1)
    }
  },true)
  place(water,surface,pond.x,ground+.063,pond.z,[-half])
  for(let i=0;i<140;i++){
    const a=i*Math.PI/70
    const rock=new T.IcosahedronGeometry(.32+.086*Math.sin(i*5.31))
    rock.scale(1.42,.55,1.5)
    place(rock,0x786d53,pond.x+pond.w*Math.cos(a),ground+.095,pond.z+pond.d*Math.sin(a))
    if(Math.sin(a*11)<0)continue
    for(let j=0;j<5;j++){
      const h=.48+.23*Math.sin(i+j*1.73)
      const x=pond.x+(pond.w-.21)*Math.cos(a)+.15*Math.cos(j)
      const z=pond.z+(pond.d-.21)*Math.sin(a)+.15*Math.sin(j)
      box(j%2?0xae965f:0x79683c,x,ground+h/2,z,.013,h,.019,a+j,.16+j*.071)
    }
  }
  const tile=0x494845,plaster=mat(0xe4d7b8,'plaster')
  for(let i=-6;i<=6;i++){
    const x=i*5.3,far=z-40+2.4*Math.cos(i*6.8),h=i%3?4.15:6.37
    box(plaster,x,ground+h/2,far,5.28,h,5)
    for(const s of signs){
      box(tile,x,ground+h+.42,far+s*1.37,5.88,.18,3,0,s*.36)
      box(ink.dark,x+s*1.23,ground+h-1.53,far+2.52,1.14,1.62,.08)
    }
  }
  for(let i=-3;i<=3;i++){
    const x=i*3.9+1.03,far=z-31+Math.sin(i*5.57),h=2.48+.43*Math.cos(i*3.51)
    round(ink.oak,x,ground+h/2,far,.145,h,.078)
    for(const s of signs)limb(x,ground+h,far,s*.39+.23*Math.cos(i),h*.74,.042,i+s*.125+i*.37)
  }
}
export function chair(g,x,z,scale=1){
  const {box,oak}=g,s=scale
  box(oak,x,.46*s,z,.43*s,.046*s,.44*s)
  for(const side of signs){
    box(oak,x+side*.18*s,.23*s,z+.177*s,.043*s,.46*s,.043*s)
    box(oak,x+side*.18*s,.47*s,z-.18*s,.043*s,.94*s,.043*s)
  }
  for(const y of [.63,.85])box(oak,x,y*s,z-.18*s,.4*s,.093*s,.036*s)
}
export function desk(g,x,z,w,d,top,material=g.oak){
  const {box}=g
  box(material,x,top-.025,z,w,.05,d)
  for(const a of signs){
    box(material,x,top-.09,z+a*(d/2-.07),w-.14,.096,.056)
    for(const b of signs)box(material,x+a*(w/2-.1),top/2,z+b*(d/2-.07),.062,top-.04,.062)
  }
}
export function alley(g){
  const {box,round,wall,steel,oak,mat,paint,panel}=g
  const brick=mat(0xb2b3af,'brick'),stone=mat(0xcfcac1,'rubble'),roof=mat(0x535657)
  const glass=mat(0x485452,'plain',{roughness:.36})
  box(mat(0xb2a99c,'paving'),0,-.06,0,40,.12,40)
  const front=-5.6,depth=6.2,pitch=2.75,levels=[1.86,5.06]
  const span=pitch*7
  box(wall,0,3.25,front-depth/2,span,6.5,depth)
  for(const side of signs){
    box(roof,0,6.95,front-depth/2+side*depth/4,span+.68,.145,depth*.63,0,side*.31)
    box(brick,side*5.52,1.48,2.45,7.94,2.96,.32)
    box(stone,side*5.52,3.01,2.45,8.1,.16,.49)
    box(brick,side*1.52,1.86,2.45,.56,3.72,.65)
    for(const [h,w] of [[3.53,.68],[3.76,.84],[3.89,.67],[.19,.73]])box(stone,side*1.52,h,2.45,w,.19,w)
    const x=side*2.78
    for(let i=-6;i<=6;i++)round(steel,x+i*.152,1.36,2.75,.018,2.64)
    for(const h of [.14,.34,1.92,2.42,2.59])box(steel,x,h,2.75,1.92,.059,.075)
    box(steel,x,.63,2.74,1.9,.93,.03)
    box(brick,side*7,3,-2,3.2,6,7.5)
    box(roof,side*7,6,-2,3.7,.2,8)
    for(const z of [-4,-1,1])for(const h of levels){
      box(glass,side*5.38,h,z,.08,1.66,1.33)
      panes(g,side*5.29,h,z,1.35,1.7,4,4,oak,true)
    }
    for(let i=0;i<11;i++)box(stone,side*1.75,.038,1.88-i*.69,.26,.075,.67)
    box(brick,side*6.5,1.65,7.6,7,3.3,.31)
    box(stone,side*6.5,3.33,7.6,7.2,.14,.47)
  }
  for(let i=-3;i<=3;i++){
    const x=i*pitch
    box(brick,x-pitch/2,3.24,front+.11,.28,6.48,.22)
    for(const h of levels){
      if(!i&&h===levels[0])continue
      box(glass,x,h,front+.05,1.48,1.8,.11)
      panes(g,x,h,front+.13,1.49,1.83,4,4,oak)
      for(const side of signs)box(stone,x,h+.965*side,front+.12,1.76,.13,.31)
    }
  }
  for(const h of [.23,3.32,6.38])box(stone,0,h,front+.127,span,.16,.27)
  box(oak,0,1.5,front+.117,1.87,2.67,.15)
  for(const s of signs){
    box(ink.dark,.42*s,1.49,front+.214,.77,2.47,.062)
    for(const y of [.87,2.03])box(oak,.42*s,y,front+.253,.61,1.04,.052)
    round(g.brass,.11*s,1.45,front+.31,.042,.09,.042,half)
  }
  for(let i=0;i<3;i++)box(stone,0,.036+i*.065,front+.59-.15*i,2.32,.079,1.19-i*.3)
  box(stone,0,2.96,front+.71,3.12,.17,1.48)
  const plaque=paint(3.25,(c,w,h)=>{
    c.fillStyle='#213f5d';c.fillRect(0,0,w,h)
    c.strokeStyle='#dedccd';c.lineWidth=h*.017;c.strokeRect(14,14,w-28,h-28)
    lettering(c,'普 慶 新 村',w*.5,h*.49,h*.565,'#f2edde')
  })
  const post={x:1.42,z:-.4,y:2.25}
  box(oak,post.x,1.28,post.z,.13,2.56,.13)
  box(oak,post.x,post.y,post.z+.1,1.38,.47,.09)
  panel(plaque,post.x,post.y,post.z+.15,1.34,.42)
  const address=paint(1.48,(c,w,h)=>{
    c.fillStyle='#314858';c.fillRect(0,0,w,h)
    lettering(c,'利濟巷',w/2,h*.26,h*.26,'#eee4d2')
    lettering(c,'2',w/2,h*.68,h*.51,'#fff4df')
  })
  panel(address,-1.52,1.96,2.784,.396,.27)
  for(let n=0;n<45;n++)round(roof,(n-22)*.43,6.48,front+.27,.054,.25,.053,half)
  for(const x of [-5,3.95]){
    round(oak,x,3.76,3.24,.083,7.52,.063)
    for(const y of [6.33,7.2]){
      box(oak,x,y,3.24,.15,.112,1.1)
      g.line(steel,.012,[[x,y,12],[x,y-.38,6],[x,y,3.24],[x,y-.47,-1],[x,y,-8]])
    }
  }
  for(let i=0;i<15;i++){
    const x=Math.cos(i*19)*2.92,z=3.5+(i%8)*.42
    box(i%2?0x9b7036:0x735433,x,.006,z,.087,.005,.04,i)
  }
}
export function room(g){
  const {box,wall,oak,round,pine,panel,paint,light}=g
  const z=-4,width=3.5,h=3.1
  box(oak,0,-.045,-1.2,11,.09,5.85)
  box(wall,0,h,-1.27,11,.1,5.72)
  windowWall(g,{z,x:.01,y:1.68,width:1.52,height:1.48,span:width,top:h})
  for(const s of signs){
    box(wall,s*width/2,h/2,-2,.12,h,4)
    box(oak,s*(width/2-.08),.105,-2,.052,.21,4)
    for(const y of [1.03,2.9])box(oak,s*(width/2-.084),y,-2,.052,.046,4)
    box(wall,s*2.99,h/2,0,4.92,h,.16)
    box(oak,s*.526,1.1,.065,.086,2.2,.26)
    box(ink.dark,s*.461,1.1,.06,.038,2.2,.18)
    box(wall,s*5.35,h/2,.72,.14,h,1.58)
  }
  box(oak,0,2.21,.058,1.18,.125,.25)
  box(wall,0,2.67,0,1.05,.8,.16)
  box(wall,0,h/2,1.54,10.61,h,.14)
  for(const x of [-3.35,3.35,0]){
    const front=x!==0,face=front?.13:1.425,s=front?1:-1
    box(oak,x,1.1,face,.976,2.2,.08)
    for(const y of [.57,1.61])box(ink.oak,x,y,face+s*.044,.8,.9,.02)
    for(const side of signs)box(oak,x+side*.49,1.11,face,.068,2.23,.142)
    box(oak,x,2.213,face,1.08,.075,.15)
    round(g.brass,x+.37,1.11,face+s*.084,.032,.062,.032,half)
  }
  for(const y of [.12,1.02,2.72])for(const s of signs){
    box(oak,s*2.98,y,.106,4.8,y<.5?.22:.062,.06)
    box(oak,s*3.18,y,1.42,4.24,.084,.069)
  }
  box(oak,-.47,1.08,-.46,.065,2.16,.87)
  const plate=paint(1,(c,w,h)=>{
    c.fillStyle='#d7c6a1';c.fillRect(0,0,w,h)
    c.strokeStyle='#322622';c.lineWidth=9;c.beginPath();c.arc(w/2,h/2,w*.461,0,Math.PI*2);c.stroke()
    lettering(c,'19',w/2,h*.48,h*.51,'#332821')
    for(const f of [.106,.894]){c.fillStyle='#58391d';c.beginPath();c.arc(w*f,h/2,w*.018,0,Math.PI*2);c.fill()}
  })
  box(oak,.79,1.668,.109,.4,.52,.038)
  const radius=.154
  round(ink.leather,.79,1.67,.15,radius,.026,radius,half)
  g.place(new T.CircleGeometry(radius,64),plate,.79,1.67,.164)
  box(ink.dark,1.02,.103,-1.38,1.29,.21,2.44)
  for(const part of [0,1]){
    const z=-.76-part*1.21
    box(0xb49c67,1.02,.225,z,1.26,.04,1.2)
    for(let j=0;j<115;j++)box(j%3?0xc6ab76:0xab935f,1.02,.246,z+(j-57)*.01,1.21,.002,.006)
    for(const s of signs)box(ink.jade,1.02+s*.591,.247,z,.057,.012,1.186)
  }
  desk(g,-.48,-3.32,1.15,.58,.7,pine)
  chair(g,-.58,-2.68,.89)
  box(oak,-1.395,.996,-1.35,.49,1.99,1.14)
  for(const s of signs){
    box(pine,-1.136,1,-1.35+s*.27,.036,1.83,.497)
    round(g.brass,-1.088,.97,-1.35+s*.08,.024,.031,.026)
  }
  round(ink.dark,.21,2.67,-1.82,.009,.83)
  round(g.steel,.21,2.267,-1.82,.035,.082)
  g.place(new T.SphereGeometry(.053,24,18),new T.MeshBasicMaterial({color:0xffedd5}),.21,2.198,-1.82)
  light(.21,2.14,-1.8,0xffcc90,3.3,4.9)
  light(-1.42,2.5,.89,0xffd89b,1.94,3.9)
  light(1.54,2.44,1.04,0xffe6ba,1.57,4.8)
  for(const x of [-4.3,4.3])light(x,2.86,.69,0xffdead,2.45,3.43)
}
