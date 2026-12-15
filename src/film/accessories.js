import * as T from 'three'
import {atelier,tailoring,p,small,sphere,cyl,mesh} from './needle.js'
import {tau} from './score.js'

const leather={heel:0x201914,body:0x39291e,sole:0x28201b,lace:0x745c40,wrap:0x64583f}
const linen={dye:0x927454,twine:0xcfb387,fold:0x5a412f}
const palm={nail:0xc8957b,tip:0xb77d5c}
const fingers=[.057,.071,.075,.068]
export function hand(side,curled,wide=false){
  const {add,close}=atelier()
  const joint=(a,b,r1,r2)=>{
    const v=b.clone().sub(a)
    const shape=new T.CylinderGeometry(r2,r1,v.length(),7,1,true)
    shape.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
    add(shape,p.skin,a.clone().lerp(b,.5).toArray())
    add(small,p.skin,b.toArray(),[r2,r2,r2])
  }
  add(tailoring([[-.089,.009,.028],[-.079,.019,.042],[-.045,.025,.045],
    [-.013,.023,.036],[.024,.027,.036],[.049,.026,.035]],0),p.skin)
  add(sphere,p.skin,[-side*.012,-.034,.015],[.018,.037,.021])
  for(const [i,length] of fingers.entries()){
    const z=(i-1.5)*.02
    let a=new T.Vector3(.009*side,-.073+Math.abs(i-2)*.004,z)
    const r=.0097-.0006*Math.abs(i-2)
    add(small,palm.tip,a.toArray(),[r,r*1.5,r])
    const curl=(curled?1.5:.54)+.12*(2-i)
    for(const [n,ratio] of [.46,.3,.24].entries()){
      const angle=([.27,1.27,1.97][n])*curl
      const b=a.clone().addScaledVector(new T.Vector3(-side*Math.sin(angle),-Math.cos(angle),z*1.1),length*ratio*(wide?1.22:1))
      joint(a,b,r*(1.1-n*.09),r*(1.01-n*.09))
      if(n===2){
        const nail=a.lerp(b,.62)
        nail.x+=side*.007*Math.cos(angle)
        nail.y-=.007*Math.sin(angle)
        add(small,palm.nail,nail.toArray(),[.002,.007,.005],[0,0,-side*angle])
      }
      a=b
    }
  }
  const a=new T.Vector3(-side*.019,-.037,.03)
  const b=wide?new T.Vector3(-side*.061,-.047,.044):new T.Vector3(-side*.035,-.063,.051)
  joint(a,b,.016,.013)
  joint(b,wide?new T.Vector3(-side*.068,-.084,.03):new T.Vector3(-side*(curled?.043:.04),-.091,curled?.03:.054),.0125,.0098)
  return close()
}

export function shoe(service){
  const {add,close,line}=atelier()
  const c=leather
  add(tailoring([[-.083,.058,.136,.054],[-.078,.067,.145,.054],[-.069,.067,.147,.054],
    [-.062,.065,.145,.054],[-.061,.063,.143,.054]],0,32),c.sole)
  add(tailoring([[-.064,.064,.143,.054],[-.053,.064,.141,.054],[-.035,.063,.139,.051],
    [-.022,.058,.126,.041],[-.011,.054,.101,.024],[.018,.052,.078,.011],
    [.047,.056,.069,0],[.09,.06,.07,0]],.006,32),service?c.body:p.shoe)
  if(service){
    add(tailoring([[.013,.055,.083,.007],[.081,.066,.077],[.087,.065,.076]],.012),c.body)
    for(const side of [-1,1]){
      line([[side*.045,-.058,.159],[side*.029,-.023,.138],[0,-.016,.137]],.0017,c.heel)
      for(let i=0;i<4;i++){
        const y=.021*i,z=.102-.007*i
        line([[side*.024,y-.014,z-.007],[0,y-.004,z+.002],[-side*.024,y+.006,z-.01]],.0025,c.lace)
      }
    }
  }else{
    add(tailoring([[-.071,.0675,.147,.054],[-.065,.0675,.147,.054]],0,32),0x877b6b)
  }
  return close()
}

export function legWrap(){
  const {add,close,line}=atelier()
  const c=leather
  const rings=8,segments=21,overlap=.034
  const vertices=[],indices=[]
  for(let i=0;i<=segments*rings;i++){
    const a=i/segments*tau
    for(const [j,offset] of [-.001,.003,.002,-.002].entries()){
      const t=i/segments+j/3
      const r=.077+t*.00185+offset
      const y=.038+t*overlap+Math.cos(a)*.006
      vertices.push(r*Math.sin(a),y,(r+.003)*Math.cos(a))
      if(i&&j){
        const p=i*4+j
        indices.push(p-5,p-1,p-4,p-1,p,p-4)
      }
    }
  }
  add(mesh(vertices,indices),(x,y,z)=>new T.Color(c.wrap).multiplyScalar(.63+.45*y+.22*Math.cos(y*tau/overlap-z*13)))
  add(cyl,c.wrap,[0,.326,0],[.094,.048,.097])
  line([[-.075,.305,.058],[.003,.314,.099],[.08,.334,.051],[.09,.337,-.026]],.006,c.lace)
  return close()
}

export function bundle(k){
  const {add,line}=k
  const profile=[[-.243,.017],[-.231,.074],[-.211,.122],[-.18,.141],[-.166,.123],
    [-.151,.114],[-.139,.112],[-.129,.122],[-.096,.147],[.026,.155],[.113,.142],
    [.133,.124],[.146,.114],[.161,.12],[.18,.131],[.216,.101],[.236,.066],[.246,.004]]
  add(tailoring(profile.map(([x,r])=>[x,r*.94,r]),.045,32),
    (x,y,z)=>new T.Color(linen.dye).multiplyScalar(.86+Math.sin(92*x+39*y)*.14+.88*y),
    [0,0,0],[1,1,1],[0,0,Math.PI/2])
  for(const s of [-1,1]){
    for(const dx of [-.004,.004]){
      const loop=Array.from({length:26},(_,i)=>{
        const a=tau*i/25
        return [s*.146+dx,.111*Math.sin(a),.118*Math.cos(a)]
      })
      line(loop,.0047,linen.twine)
    }
    add(small,linen.twine,[s*.146,.115,0],[.017,.011,.014])
    line([[s*.146,.114,0],[s*.12,.136,.026],[s*.056,.145,.043]],.004,linen.twine)
    line([[s*.229,.051,-.016],[s*.207,.065,.081],[s*.185,.023,.129],[s*.158,.035,.11]],.003,linen.fold)
  }
}
