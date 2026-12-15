import * as T from 'three'
import {ink,half} from './studio.js'
import {desk,windowWall,chair,lettering} from './places.js'

const sides=[-1,1]
function interior(g,color){
  const {box,oak,wall}=g
  box(oak,0,-.07,0,8,.14,9)
  box(wall,0,3.4,0,8,.12,9)
  box(color,0,1.7,3.9,8,3.4,.13)
  for(const s of sides)box(color,s*3.64,1.7,0,.12,3.4,8)
}
function shelves(g,x,z,width,rows){
  const {box,oak}=g
  const tall=rows*.396
  box(ink.dark,x,tall/2,z-.146,width,tall,.09)
  for(const s of sides)box(oak,x+s*width/2,tall/2,z,.045,tall,.41)
  for(let i=0;i<=rows;i++){
    const h=.068+i*.389
    box(oak,x,h,z,width,.032,.418)
    if(i===rows)continue
    const count=Math.floor(width/.102)-1
    for(let j=0;j<count;j++){
      const u=x-width/2+.083+j*.102
      const tint=[0xb8a682,0xa69977,0xcdba93,0x928363][(i*9+j*7)%4]
      box(tint,u,h+.175,z+.021,.099,.312,.28)
      box(ink.cream,u,h+.221,z+.165,.064,.135,.004)
      box(ink.leather,u,h+.253,z+.169,.047,.006,.002)
      g.round(ink.dark,u,h+.091,z+.164,.012,.011,.012,half)
    }
  }
}
export function diary(g){
  const {box,wall,brass,round,paint,panel,lathe}=g
  interior(g,wall)
  windowWall(g,{x:.68,y:1.86,z:-1.45,width:2.47,height:1.87,span:7.5,top:3.4,night:true})
  shelves(g,-1.89,-.96,1.67,6)
  desk(g,0,0,2.21,1.13,.778,g.pine)
  chair(g,1.37,-.25)
  const warm=0xffd796
  const glow=g.light(-.596,1.224,-.101,warm,1.48,2.62)
  g.animated.push(t=>glow.intensity=1.44+.027*Math.sin(t*2.9))
  lathe(brass,-.6,.78,-.1,[[.001,0],[.164,.013],[.16,.031],[.135,.042],[.119,.048],[.068,.055],[.046,.074],[.026,.121],[.019,.129],[.014,.46],[.095,.54],[.093,.558],[.011,.566]])
  const shade=g.mat(0x355347,'plain',{emissive:0x21392c,side:T.DoubleSide,roughness:.33})
  lathe(shade,-.6,1.265,-.1,[[.203,0],[.204,.014],[.195,.022],[.158,.097],[.107,.13],[.054,.136],[.038,.146],[.004,.146]])
  round(brass,-.6,1.268,-.1,.208,.011)
  round(new T.MeshBasicMaterial({color:warm}),-.6,1.257,-.1,.195,.012)
  const paper=paint(.85,(c,w,h)=>{
    c.fillStyle='#efe4c7';c.fillRect(0,0,w,h)
    c.fillStyle='#843123';c.fillRect(0,0,w,h*.19)
    lettering(c,'十二月',w*.5,h*.1,h*.107,'#fff0d0')
    lettering(c,'15',w*.5,h*.49,h*.51,'#432a21')
    lettering(c,'一九三七年',w*.5,h*.862,h*.081,'#823621')
  })
  box(ink.leather,.232,.994,-.315,.356,.435,.046,0,-.15)
  panel(paper,.232,.98,-.282,.32,.369,0,-.15)
  for(const x of [.131,.333])round(brass,x,1.181,-.318,.012,.027,.012,half)
  box(0x47231b,-.097,.798,.156,.615,.034,.386,-.074)
  const ruled=paint(1.53,(c,w,h)=>{
    c.fillStyle='#f9eaca';c.fillRect(0,0,w,h)
    for(let i=0;i<19;i++)for(const x of [.028,.529]){
      c.fillStyle='#a5926e';c.fillRect(w*x,h*(.107+i*.046),w*.439,1.25)
    }
    const v=c.createLinearGradient(w*.46,0,w*.54,0)
    for(const [a,b] of [[0,'#0000'],[.48,'#6b4d2499'],[.52,'#452c19bb'],[1,'#0000']])v.addColorStop(a,b)
    c.fillStyle=v;c.fillRect(0,0,w,h)
  })
  box(ink.cream,-.092,.827,.156,.586,.027,.374,-.074)
  panel(ruled,-.092,.842,.156,.583,.371,-.074,-half)
  round(ink.dark,-.25,.851,.164,.008,.226,.01,half,.0)
  round(brass,-.25,.851,.198,.011,.012,.011,half)
  for(let i=0;i<3;i++){
    box([ink.jade,ink.tea,ink.leather][i],.724,.8+i*.061,-.181,.327,.059,.447,-.12+i*.13)
    box(ink.cream,.724,.804+i*.061,-.179,.329,.045,.45,-.12+i*.13)
  }
  lathe(0x262733,.385,.778,.12,[[.046,0],[.05,.013],[.05,.077],[.027,.085],[.027,.109],[.018,.11],[.017,.062]])
  round(brass,.385,.883,.12,.029,.025)
  g.line(ink.dark,.005,[[-.68,.789,-.13],[-.847,.788,-.19],[-.911,.785,-.563],[-.952,.08,-.69]])
}
export function bottle(g){
  const {box,paint,panel,round,lathe,brass}=g
  const black=g.mat(0x292724,'plaster'),stone=g.mat(0x93806a,'rubble')
  interior(g,black)
  box(black,0,1.54,-1.48,7.5,3.16,.18)
  for(let n=-6;n<=6;n++)box(0x382e25,n*.48,1.54,-1.38,.012,3.1,.029)
  for(const s of sides){
    box(ink.dark,s*1.48,1.73,-1.27,.29,3.46,.28)
    box(new T.MeshBasicMaterial({color:0xeeb36b}),s*1.48,1.66,-1.11,.014,3.29,.01)
  }
  box(black,0,.436,0,1.14,.872,.818)
  box(brass,0,.871,0,1.15,.014,.822)
  box(ink.leather,0,.897,0,1.142,.042,.814)
  box(stone,-.119,.968,-.02,.38,.1,.364)
  const amber=g.mat(0x64311b,'plain',{roughness:.194,metalness:.14})
  const x=-.121,z=-.046,base=1.018
  lathe(amber,x,base,z,[[.002,0],[.079,0],[.086,.005],[.09,.012],[.09,.026],[.089,.03],
    [.089,.217],[.087,.234],[.082,.244],[.065,.258],[.043,.266],[.037,.274],[.037,.299],
    [.042,.302],[.043,.312],[.038,.319],[.031,.32],[.03,.29]])
  round(0x987545,x,base+.322,z,.031,.034,.035)
  for(const h of [.028,.201,.216])round(amber,x,base+h,z,.09,.004)
  const placard=paint(2.08,(c,w,h)=>{
    c.fillStyle='#e7dfcb';c.fillRect(0,0,w,h)
    lettering(c,'雷桂英留存的药瓶',w*.5,h*.359,h*.174,'#322921')
    c.fillStyle='#994932';c.fillRect(w*.098,h*.551,w*.81,h*.014)
    lettering(c,'南京 · 汤山　 /　物证示意',w*.5,h*.724,h*.099,'#5c4735')
  })
  box(ink.dark,.218,1.048,.1,.342,.18,.018,0,-.35)
  panel(placard,.218,1.051,.112,.329,.158,0,-.35)
  const glass=g.mat(0xb4d8e7,'plain',{transparent:true,opacity:.057,side:T.DoubleSide,depthWrite:false,roughness:.17})
  for(const s of sides){
    for(const u of sides)box(0x78674e,s*.552,1.243,u*.391,.008,.65,.008)
    panel(glass,s*.55,1.243,0,.78,.65,half)
    panel(glass,0,1.243,s*.39,1.1,.65)
  }
  box(ink.dark,0,1.586,0,1.124,.04,.813)
  g.light(-.34,1.5,.144,0xffe1b4,.71,1.29)
  g.light(.15,1.43,-.33,0xbcd8ec,.38,1.1)
  g.light(.34,1.33,.68,0xffdeb1,.36,1.2)
}
export function recording(g){
  const {box,round,light,steel,paint,panel}=g
  interior(g,g.wall)
  box(g.wall,0,1.64,-2.43,7.52,3.34,.17)
  shelves(g,-1.54,-1.989,2.05,6)
  shelves(g,1.56,-1.989,1.53,6)
  desk(g,0,0,2.42,1.09,.765,g.pine)
  chair(g,.17,-.868,1.19)
  const x=-.249
  round(steel,x,.786,0,.126,.04,.106)
  round(g.brass,x,.914,0,.012,.245)
  round(steel,x,1.068,0,.056,.173)
  const felt=g.mat(0x43464a,'plain',{roughness:.74})
  g.place(new T.SphereGeometry(.057,32,24),felt,x,1.264,0)
  round(felt,x,1.192,0,.057,.145)
  for(let i=0;i<31;i++)round(steel,x,1.125+i*.0045,0,.058,.0017)
  for(const y of [1.112,1.181,1.24])round(g.brass,x,y,0,.059,.004)
  g.line(steel,.005,[[x,.79,0],[-.51,.778,-.1],[-.459,.778,.282],[-.14,.778,.347],[.244,.78,.19]])
  box(steel,.3,.809,.164,.29,.092,.21,0,.11)
  const display=paint(3.06,(c,w,h)=>{
    c.fillStyle='#1b2729';c.fillRect(0,0,w,h)
    lettering(c,'口 述 史　 /　录 音',w*.5,h*.36,h*.22,'#d9d2b9')
    for(let i=0;i<84;i++){
      const size=h*(.05+.267*Math.abs(Math.sin(i*.74)*Math.sin(i*.293)))
      c.fillStyle='#9fc3ab';c.fillRect(w*(.07+i*.0102),h*.708-size/2,w*.007,size)
    }
  },true)
  panel(display,.301,.86,.152,.223,.071,0,-half+.11)
  for(let i=0;i<6;i++)round(0x87827b,.198+i*.041,.852,.226,.011,.018)
  const led=new T.MeshBasicMaterial({color:0xee5933})
  round(led,.204,.87,.098,.006,.009)
  g.animated.push(t=>led.color.setScalar(.34+.2*Math.sin(4*t)).multiply(new T.Color(0xff330f)))
  for(let i=0;i<4;i++)box(i%2?0x968165:0xb3a080,.73,.78+i*.026,-.1,.29,.025,.41,.11*i)
  const label=paint(2.78,(c,w,h)=>{
    c.fillStyle='#e0d3b5';c.fillRect(0,0,w,h)
    lettering(c,'口述史资料',w*.5,h*.45,h*.32,'#40302a')
    lettering(c,'二〇一九年六月',w*.5,h*.758,h*.141,'#564840')
  })
  panel(label,.716,.873,-.11,.219,.079,.33,-half)
  light(-1.6,2,.3,0xffdca9,5,5)
}
