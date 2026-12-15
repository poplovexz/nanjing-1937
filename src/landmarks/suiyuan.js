import * as T from 'three'
import {timber as p,roof,bracket} from './roof.js'

// Metres in the east court frame. West is -Z here. The walk transforms
// the whole ensemble, including the people, by the same quarter turn.
export const suiyuan={
  main:{z:-31.9,width:30,depth:9.6,eave:6.94,bays:13},
  centre:{width:13.22,depth:11.85,eave:8.15,bays:5},
  wings:{offset:14.85,z:-12.47,width:15.2,depth:6.18,eave:6.44,bays:7,overhang:5.14},
  lawn:{z:-14.92,width:17.7,depth:18.8},trees:[-22,-15.3,-7.4],
  gallery:{start:-27.16,end:-20.06,width:2.24,spacing:2.37},
  paving:0x998d7a,wall:0xe0bd89,stone:0x827a70,plaster:0xedd4ac,
  grass:[0x8a804e,0x81784b,0x948c59,0x827951,0x7f794e],
  fence:{x:9.43,z:3,length:12.33},table:{x:4.5,z:3,width:.99,length:4.25}
}
const s=suiyuan
const sides=[-1,1],halfPi=Math.PI/2
function window(k,x,y,z,w,h){
  const frame=p.frame,post=.072
  k.box(frame,[x,y,z],[w+.14,h+.16,.129])
  k.box(k.pick([0x535b58,0x64716c,0x3e4340,0x495656]),[x,y,z+.072],[w,h,.03])
  k.box(p.beam,[x,y,z+.14],[.083,h,.062])
  for(let i=-2;i<=2;i++)k.box(frame,[x+i*w/6,y,z+.112],[i%2?.062:.041,h,.051])
  for(let j=1;j<6;j++)k.box(frame,[x,y+h*(j/6-.5),z+.109],[w,j===4?post:.043,.06])
  for(const t of sides)k.box(t===1?p.beam:p.slab,[x,y+t*(h/2+.088),z+.056],[w+.27,.099,.25])
}
function entrance(k,front){
  const stepCount=5
  for(let i=0;i<stepCount;i++){
    const height=.13*(stepCount-i)
    k.box(p.slab,[0,height/2,front+.21+i*.34],[4.62,height,.36])
  }
  k.box(p.beam,[0,1.88,front+.042],[2.74,3.09,.19])
  for(const side of sides){
    k.box(0x532522,[side*.6,1.93,front+.16],[1.17,2.6,.094])
    for(const y of [1.12,2.24])k.box(p.red,[side*.6,y,front+.218],[.948,.72,.04])
    k.add('ring',0x9f7948,[side*.18,1.79,front+.27],[.086,.096,.086])
    k.box(p.paint,[side*1.49,1.95,front+.16],[.28,3.17,.32])
    k.box(s.stone,[side*2.49,.43,front+.85],[.32,.41,1.93],[.324,0,0])
  }
  k.box(p.paint,[0,3.42,front+.24],[3.47,.29,.69])
  roof(k,[0,3.58,front+.28],4.7,1.92,.88,'gallery')
}
function elevation(k,{width,depth,eave,bays,overhang=2.46},middle=false){
  const pitch=width/bays,front=depth/2
  k.box(s.wall,[0,eave/2,0],[width,eave,depth])
  k.box(s.stone,[0,.467,0],[width+.17,.94,depth+.15])
  k.box(p.slab,[0,.93,0],[width+.21,.087,depth+.21])
  k.box(s.plaster,[0,eave*.49,0],[width+.07,.15,depth+.072])
  for(const side of sides)k.pivot([0,0,0],side===1?0:Math.PI,()=>{
    const tall=middle&&side>0
    if(tall)entrance(k,front)
    for(let j=0;j<bays;j++){
      const x=(j-(bays-1)/2)*pitch
      if(!tall||x!==0)window(k,x,2.17,front+.064,pitch*.63,1.89)
      window(k,x,eave-1.98,front+.064,pitch*(tall?.72:.6),tall?2.05:1.68)
    }
    for(let j=0;j<=bays;j++){
      const x=(j-bays/2)*pitch
      k.add('rod',p.red,[x,eave*.5+.38,front+.121],[.158,eave-.78,.158])
      k.add('rod',p.slab,[x,.96,front+.121],[.193,.21,.193])
      k.add('rod',p.accent,[x,eave-1.21,front+.121],[.151,.28,.151])
      k.box(p.paint,[x,eave-.86,front+.18],[.42,.38,.34])
    }
    k.box(p.beam,[0,eave-.88,front+.19],[width+.51,.52,.41])
    k.box(p.paint,[0,eave-.608,front+.25],[width+.62,.104,.55])
    k.box(p.beam,[0,eave-.27,front+.145],[width+.32,.55,.56])
    const n=bays*2+1
    for(let j=0;j<n;j++)bracket(k,width*(j/(n-1)-.5),eave-.62,front+.32,.89)
  })
  for(const a of sides)k.pivot([a*width/2,0,0],a*halfPi,()=>{
    for(const j of [-1,0,1])for(const y of [2.17,eave-1.93])
      window(k,j*depth*.3,y,.08,1.28,1.78)
    k.box(p.beam,[0,eave-.58,0],[depth+.8,.76,.43])
  })
  roof(k,[0,eave,0],width+overhang,depth+2.35,middle?4.62:depth*.394)
}
// Open balconies on the short ends and a lower covered walk on the
// long elevation. The gable projects above the outer row of columns.
function veranda(k){
  const {depth,width,eave}=s.wings
  const front=depth/2+1.18
  for(const side of sides){
    k.pivot([side*(width/2+.79),0,0],side*halfPi,()=>{
      const w=depth+.33
      k.box(s.stone,[0,.38,0],[w,.76,1.83])
      k.box(p.slab,[0,eave*.5,0],[w,.23,1.91])
      for(let i=0;i<=4;i++){
        const x=w*(i/4-.5)
        k.add('rod',p.red,[x,eave*.5+.36,.71],[.143,eave-.72,.143])
        bracket(k,x,eave-.63,.71,.9)
      }
      k.box(p.paint,[0,eave-.58,.74],[w+.4,.46,.37])
      k.box(p.paint,[0,eave*.5+1,.72],[w,.16,.19])
      for(let i=0;i<32;i++)k.box(p.paint,[(i/32-.5)*w,eave*.5+.56,.72],[.044,.96,.061])
    })
  }
  k.box(p.slab,[0,.14,front-.49],[width+.57,.32,1.27])
  for(let i=0;i<=8;i++){
    const x=(i/8-.5)*width
    k.add('rod',p.red,[x,1.7,front],[.109,3.04,.109])
    k.add('rod',p.slab,[x,.35,front],[.161,.32,.161])
    k.box(p.paint,[x,2.93,front],[.41,.29,.39])
  }
  k.box(p.paint,[0,3.08,front],[width+.87,.25,.31])
  roof(k,[0,3.34,front-.53],width+2,2.36,.89,'gallery')
}
function hedge(k,x,z,w){
  k.box(0x49442b,[x,.31,z],[w,.46,.49])
  for(let i=0;i<w*34;i++){
    const u=x+k.between(-.5,.5)*w
    const y=k.between(.3,.53)
    k.stone(k.pick([0x353c22,0x46492b,0x535632,0x4b492b]),
      [u,y,z+k.between(-.18,.18)],[.203,.17,.173],[0,i,0])
  }
}
function gallery(k){
  const {width,spacing,start,end}=s.gallery
  const length=end-start,centre=(end+start)/2,rows=Math.round(length/spacing)
  k.box(p.slab,[0,.042,centre],[width,.135,length])
  for(const t of sides){
    for(let i=0;i<=rows;i++){
      const z=start+length*i/rows
      k.add('rod',p.red,[t*.91,1.57,z],[.103,3,.103])
      k.add('rod',p.slab,[t*.91,.21,z],[.168,.29,.168])
    }
    k.box(p.paint,[t*.91,2.95,centre],[.28,.41,length])
    for(const y of [.51,.73])k.box(p.accent,[t*.91,y,centre],[.097,.092,length])
    for(let i=0;i<rows*6;i++)k.box(p.paint,[t*.91,.41,start+length*i/(rows*6)],[.061,.61,.066])
  }
  k.pivot([0,0,centre],halfPi,()=>roof(k,[0,3.23,0],length+.46,width+1.24,1.08,'gallery'))
}
function turf(k){
  const {width,depth,z}=s.lawn
  k.box(s.paving,[0,-.053,z],[2*s.wings.offset,.135,depth+6])
  k.box(s.grass[0],[0,.048,z],[width,.082,depth])
  for(const a of sides){
    k.box(p.slab,[a*width*.5,.066,z],[.17,.139,depth])
    k.box(p.slab,[0,.066,z+a*depth*.5],[width,.139,.17])
  }
  const grass=k.geometry('winterTurf',()=>{
    const g=new T.PlaneGeometry(width,depth,196,198).rotateX(-halfPi)
    const pos=g.attributes.position,c=[],tone=new T.Color()
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getZ(i)
      pos.setY(i,k.between(0,.003))
      c.push(...tone.set(k.pick(s.grass)).multiplyScalar(.87+.041*Math.cos(x*1.8+y*.68)).toArray())
    }
    g.computeVertexNormals()
    g.setAttribute('color',new T.Float32BufferAttribute(c,3))
    return g
  })
  k.add(grass,0xffffff,[0,.091,z],[1,1,1])
  for(let j=0;j<1600;j++){
    const x=k.between(-.48,.48)*width,v=z+k.between(-.49,.49)*depth
    k.box(k.pick(s.grass),[x,.122,v],[.008,.031,.015],[k.between(-1,1),j,k.between(-1,1)])
  }
}
// Upright sprays of foliage. Dense short shoots leave irregular gaps
// between the main stems, including against the lighter plaster wall.
function evergreen(k){
  const vertices=[],faces=[],colors=[]
  const tone=new T.Color()
  function spray(x,y,z,a,d,h){
    const start=vertices.length/3
    const leaf=k.pick([0x373e24,0x334028,0x263526,0x485234,0x535931])
    const segment=6
    for(const t of [0,.43,1]){
      for(let j=0;j<segment;j++){
        const phi=j*Math.PI*2/segment
        const r=d*(t===0?.23:t===1?.033:1)*k.between(.71,1.22)
        vertices.push(x+t*h*.33*Math.cos(a)+Math.sin(phi)*r,y+t*h,z+t*h*.33*Math.sin(a)+Math.cos(phi)*r)
        colors.push(...tone.set(leaf).multiplyScalar(.64+t*.52).toArray())
      }
    }
    for(let i=0;i<segment*2;i++){
      const b=start+i,c=b+(i%segment===segment-1?1-segment:1)
      faces.push(b,c,b+segment,c,c+segment,b+segment)
    }
  }
  const count=65
  for(let j=0;j<count;j++){
    const t=j/count,angle=j*2.4
    const arm=(.132-.109*t)*k.between(.45,1.19)
    for(let i=0;i<18;i++){
      const u=i/18,a=angle+k.between(-.56,.56)
      const r=arm*u
      const h=k.between(.088,.185)*(1-.54*t)
      spray(r*Math.cos(a),.18+t*.735+u*h*.83,r*Math.sin(a),a,h*.208,h)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}
function juniper(k,x,z,h){
  const shape=k.geometry('juniper',()=>evergreen(k))
  k.beam(p.frame,[x,0,z],[x,h*.96,z],.107)
  k.add(shape,0xffffff,[x,0,z],[h,h,h],[0,k.between(0,Math.PI*2),0])
}
export function campus(k,solid=()=>{}){
  const {main,centre,wings}=s
  turf(k)
  k.pivot([0,0,main.z],0,()=>{
    elevation(k,main)
    elevation(k,centre,true)
  })
  solid(0,main.z,main.width+.3,main.depth+.4)
  solid(0,main.z,centre.width+.4,centre.depth+.55)
  solid(0,main.z+centre.depth/2+.88,5.31,1.78)
  for(const a of sides){
    const offset=a*wings.offset
    k.pivot([offset,0,wings.z],-a*halfPi,()=>{
      elevation(k,wings)
      veranda(k)
    })
    solid(offset,wings.z,wings.depth+.34,wings.width+3.37)
    solid(offset-a*(wings.depth/2+1.16),wings.z,.19,wings.width)
    k.pivot([offset,0,0],0,()=>gallery(k))
    for(const side of sides)solid(offset+side*.91,(s.gallery.start+s.gallery.end)/2,.16,s.gallery.end-s.gallery.start)
    for(const z of s.trees){
      k.tree(a*10.18,z,k.between(5.91,8.61))
      solid(a*10.18,z,.25,.25)
    }
    for(const [x,z,h] of [[8.54,-24.63,6.75],[13.1,-24.74,4.83],[3.8,-24.62,3.87]]){
      juniper(k,a*x,z,h)
      solid(a*x,z,.43,.46)
    }
    hedge(k,a*5.84,s.lawn.z+s.lawn.depth/2,5.85)
    solid(a*5.84,s.lawn.z+s.lawn.depth/2,5.85,.59)
    for(const z of [-34,-29,-24,-17,-7])k.tree(a*k.between(18.7,19.9),z,k.between(6,10))
  }
}
