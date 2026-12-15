import * as T from 'three'
const {lerp,smoothstep}=T.MathUtils
export const timber={
  ash:0x454444,edge:0x343638,clay:0x535456,ridge:0x626264,
  beam:0x492927,paint:0x325757,accent:0x68867a,red:0x813c2f,
  slab:0x9b9283,glaze:0x243032,frame:0x3b3028
}
const p=timber
const forms={
  academy:{flare:.19,turn:.13,raise:.19,spacing:.21,hip:.54},
  pavilion:{flare:.22,turn:.32,raise:.39,spacing:.155,hip:.36},
  gallery:{flare:.089,turn:.09,raise:.13,spacing:.17,hip:.44},
  hall:{flare:.18,turn:.23,raise:.24,spacing:.21,hip:.42}
}
const sides=[-1,1]
const profile={eaves:8,rounds:5,tiles:7}
function roofSurface(width,depth,rise,style){
  const {flare,turn,spacing,hip}=forms[style]
  const {eaves,rounds,tiles}=profile
  const run=depth/2,half=width/2
  const ridge=half-Math.min(run*.88,width*flare)
  const positions=[],colors=[],indices=[],uv=[]
  const tone=new T.Color()
  // Each patch is oriented from ridge to gutter. The last courses of
  // the upper gable fan out over the diagonal hip and sweep upwards.
  const patch=(cols,rows,sample,tint,flip=false)=>{
    const offset=positions.length/3
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows
      positions.push(...sample(u,v))
      colors.push(...tone.set(tint).multiplyScalar(.81+.19*v).toArray())
      uv.push(u,v)
      if(!i||!j)continue
      const d=offset+j*(cols+1)+i,b=d-1,a=b-cols-1,c=a+1
      indices.push(...(flip?[a,c,b,c,d,b]:[a,b,c,c,b,d]))
    }
  }
  const wing=v=>Math.max(0,(v-hip)/(1-hip))
  const bound=v=>lerp(ridge,half,wing(v))
  const level=(x,v)=>rise*((1-v)*(.98-.46*v)+
    turn*wing(v)**1.7*smoothstep(Math.abs(x),ridge*.64,half))
  for(const s of sides){
    const face=(u,v,y=0)=>[u*bound(v),level(u*bound(v),v)+y,s*v*run]
    patch(32,eaves,(u,v)=>face(u*2-1,v),p.ash,s<0)
    patch(32,1,(u,v)=>face(u*2-1,1,-.16*v),p.edge,s<0)
    patch(32,eaves,(u,v)=>face(u*2-1,v,-.15),p.beam,s>0)
    const side=(u,v,y=0)=>{
      const rate=lerp(hip,1,v),x=bound(rate)
      return [s*x,level(x,rate)+y,(u*2-1)*rate*run]
    }
    patch(5,tiles,side,p.clay,s>0)
    patch(5,1,(u,v)=>side(u,1,-.15*v),p.edge,s>0)
    patch(5,tiles,(u,v)=>side(u,v,-.15),p.beam,s<0)
    patch(8,2,(u,v)=>{
      const t=(2*u-1)*hip
      return [s*ridge,lerp(level(ridge,Math.abs(t)),level(ridge,hip)-.1,v),run*t]
    },p.beam,s>0)
    const courses=(span,max,point,flip)=>{
      const count=Math.floor(span/spacing)
      for(let i=0;i<count;i++){
        const pos=span*((i+.5)/count-.5),start=max(Math.abs(pos)+spacing*.29)
        patch(rounds,eaves,(u,v)=>{
          const angle=Math.PI*u
          return point(pos-Math.cos(angle)*spacing*.274,lerp(start,1,v),
            spacing*(.047+.255*Math.sin(angle)))
        },i%4?p.clay:p.ridge,flip)
      }
    }
    courses(width,x=>x<=ridge?0:hip+(1-hip)*(x-ridge)/(half-ridge),
      (x,v,h)=>[x,level(x,v)+h,s*run*v],s<0)
    courses(depth,z=>Math.max(hip,z/run),(z,v,h)=>[s*bound(v),level(bound(v),v)+h,z],s>0)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
export function roof(k,centre,w,d,h,style='academy'){
  const {flare,turn,raise,hip}=forms[style]
  const half=w/2,run=d/2,r=half-Math.min(run*.88,w*flare)
  const type=k.geometry(['tileRoof',style,w,d,h].join('-'),()=>roofSurface(w,d,h,style))
  k.add(type,0xffffff,centre,[1,1,1])
  k.pivot(centre,0,()=>{
    const size=Math.min(.19,h*.105)
    k.box(p.edge,[0,h,0],[2*r,size*1.8,size*1.72])
    k.beam(p.ridge,[-r,h+size,0],[r,h+size,0],size*.65)
    for(const s of sides){
      for(const t of sides){
        let last
        for(let i=0;i<=profile.eaves;i++){
          const v=i/profile.eaves,u=Math.max(0,(v-hip)/(1-hip)),x=lerp(r,half,u)
          const y=h*((1-v)*(.98-.46*v)+turn*u**1.7*smoothstep(x,r*.64,half))
          const pt=[s*x,y+.07,t*v*run]
          if(last)k.beam(p.clay,last,pt,size*.69)
          last=pt
        }
        k.beam(p.clay,last,[s*(half+size),last[1]+h*raise*.44,t*(run+size)],size*.71)
      }
      const crest=h*raise
      let last
      for(const [u,v] of [[-.24,0],[.08,.29],[.25,.64],[.22,.92],[.03,1],[-.18,.8],[-.09,.62]]){
        const pt=[s*(r+crest*u),h+crest*v,0]
        if(last)k.beam(p.clay,last,pt,size*.88)
        last=pt
      }
    }
  })
}
export function bracket(k,x,y,z,size=1,color=p.paint){
  k.pivot([x,y,z],0,()=>{
    for(const s of sides){
      k.beam(color,[0,0,0],[s*.32,.34,.16],.128,true)
      k.box(color,[s*.31,.36,.14],[.22,.12,.34])
    }
    k.box(color,[0,.16,.18],[.195,.32,.61])
    k.box(p.accent,[0,.28,.26],[.92,.081,.16])
    k.box(color,[0,.48,.14],[1.06,.12,.54])
  },size)
}
