import * as T from 'three'
import {atelier,p,small,sphere,cyl,tailoring,mesh} from './needle.js'
import {tau} from './score.js'

const colors={
  field:0x81744e,edge:0x594b30,steel:0x585543,brim:0x35362d,scuff:0x989073,
  badge:0xc29a4b,red:0x913328,webbing:0x998158,stitch:0xa68e69,
  leather:0x402c20,patina:0x6e4e33,binding:0x4d4331,pack:0x635a40,linen:0x80765b
}
const c=colors
export const tunics=[0x89784f,0x80724f,0x786c47,0x7d714c]
export const trousers=[0x655d40,0x6b5e3e,0x706344]
const half=Math.PI/2
function badge(k,y,z,r,lean){
  const verts=[],idx=[]
  verts.push(0,y,z+r*.25)
  for(let i=0;i<10;i++){
    const a=i*tau/10,l=i%2?r*.46:r
    const h=l*Math.cos(a)
    verts.push(Math.sin(a)*l,y+h,z-lean*h+(i%2?0:r*.08))
    idx.push(0,1+(i+1)%10,i+1)
  }
  const star=mesh(verts,idx)
  k.add(star,0x382818,[0,-.002,-.001],[1.12,1,1])
  k.add(star,c.badge)
}
function helmet(k,covered){
  const shell=tailoring([
    [.006,.129,.147],[.012,.133,.148],[.017,.129,.145],[.028,.119,.133],
    [.061,.105,.12],[.091,.094,.107],[.116,.078,.091],[.135,.056,.064],
    [.144,.031,.037],[.148,.009,.011],[.148,.0001,.0001]
  ],covered?.004:.0008,48)
  const v=shell.attributes.position
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),z=v.getZ(i),y=v.getY(i)
    const f=Math.max(0,1-y/.108)
    const rim=(z*.136+z*z*.35)*f
    v.setXYZ(i,x,y+rim,z-.006)
  }
  shell.computeVertexNormals()
  k.add(shell,(x,y,z)=>{
    const color=new T.Color(covered?c.field:c.steel)
    return color.multiplyScalar(.73+.45*y/.15+.058*Math.cos(435*x+z*305))
  })
  const rim=[]
  for(let i=0;i<=48;i++){
    const j=48+i%48
    rim.push([v.getX(j),v.getY(j),v.getZ(j)])
  }
  k.line(rim,.0034,covered?c.edge:c.brim)
  if(covered){
    for(let j=0;j<6;j++){
      const curve=[]
      for(let i=1;i<10;i++){
        const a=i*48+j*8
        curve.push([1.015*v.getX(a),v.getY(a)+.001,v.getZ(a)*1.013])
      }
      k.line(curve,.0018,c.edge)
    }
  }
  for(const d of [-1,1]){
    k.add(small,c.brim,[d*.106,.056,.013],[.003,.004,.005])
    k.add(small,c.brim,[d*.053,.132,-.053],[.005,.0028,.006])
    k.add(small,c.brim,[d*.057,.132,.034],[.005,.0028,.006])
    k.ribbon([[d*.105,.041,.02],[d*.084,-.02,.029],[d*.071,-.065,.055],
      [d*.041,-.109,.068],[0,-.119,.074]],.012,.0035,covered?c.binding:c.leather,[0,0,1])
    k.line([[d*.102,.03,-.038],[d*.082,-.036,-.011],[d*.071,-.063,.052]],.003,c.binding)
    k.round(c.patina,[d*.076,-.044,.042],[.009,.016,.017],.002,[.14,d*.19,0])
  }
  badge(k,.068,.116,.019,.41)
}
function fieldCap(k){
  k.add(tailoring([[.026,.09,.116],[.041,.094,.123],[.074,.094,.124],
    [.098,.086,.116],[.117,.071,.099],[.125,.018,.028],[.125,0,0]],.008,36),c.field)
  k.add(tailoring([[.027,.091,.119],[.032,.095,.124],[.047,.095,.125]],0,36),c.edge)
  for(const d of [-1,1]){
    k.line([[d*.086,.035,0],[d*.089,.072,0],[d*.058,.115,-.02],[0,.126,-.02]],.002,c.edge)
    k.add(small,p.buckle,[d*.084,.041,.048],[.004,.005,.005])
    k.add(small,c.edge,[d*.088,.071,.017],[.002,.003,.003])
    k.add(small,c.edge,[d*.088,.071,-.017],[.002,.003,.003])
  }
  k.add(sphere,c.edge,[0,.024,.094],[.085,.006,.067],[.19,0,0])
  k.add(sphere,c.field,[0,.027,.095],[.085,.005,.066],[.19,0,0])
  badge(k,.079,.125,.016,.22)
}
export function headwear(k,kind){
  if(kind==='field')fieldCap(k)
  else helmet(k,kind==='cover')
}
export function insignia(k){
  const {add,line,round,ribbon}=k
  add(tailoring([[.484,.089,.091],[.518,.083,.086],[.549,.08,.083],[.552,.073,.075]],0,32),c.field)
  for(const s of [-1,1]){
    const yaw=s*.68
    round(c.red,[s*.053,.526,.067],[.054,.023,.005],.002,[0,yaw,0])
    round(c.red,[s*.036,.526,.08],[.019,.035,.005],.002,[0,s*.44,0])
    const path=[[s*.157,.439,.093],[s*.162,.47,.071],[s*.17,.491,0],[s*.169,.465,-.066],[s*.16,.439,-.093]]
    ribbon(path,.052,.012,c.red)
    ribbon(path,.012,.014,c.badge)
    add(small,c.badge,[s*.157,.45,.092],[.006,.007,.003])
    // Jacket breast pockets with dark lips, flap, pleat, and brass button.
    const angle=[0,s*.39,0]
    round(c.edge,[s*.103,.324,.131],[.11,.112,.018],.006,angle)
    round(c.field,[s*.103,.323,.137],[.107,.108,.019],.007,angle)
    round(0x907e59,[s*.105,.316,.146],[.024,.085,.008],.003,angle)
    round(c.field,[s*.103,.373,.147],[.116,.038,.018],.005,angle)
    add(small,p.buckle,[s*.107,.366,.158],[.007,.007,.003])
    line([[s*.139,.092,.113],[s*.098,.07,.14],[s*.044,.06,.151]],.0037,c.edge)
    round(c.edge,[s*.122,.132,.135],[.014,.079,.01],.002,angle)
  }
  for(let i=0;i<5;i++){
    const y=.191+i*.061
    add(small,c.edge,[0,y,.152],[.011,.011,.007])
    add(small,c.badge,[0,y+.001,.155],[.0085,.0085,.005])
  }
  add(tailoring([[.112,.184,.155],[.116,.19,.162],[.164,.19,.162],[.17,.183,.155]],0,32),c.leather)
  round(c.patina,[0,.141,.161],[.085,.054,.012],.004)
  round(c.badge,[0,.141,.172],[.051,.041,.008],.003)
  round(c.leather,[0,.141,.177],[.035,.026,.007],.003)
  round(c.badge,[.012,.141,.182],[.035,.006,.004],.001)
  ribbon([[-.141,.15,.129],[-.08,.22,.168],[.009,.318,.177],[.06,.37,.182],[.101,.414,.149],
    [.122,.469,.11],[.127,.504,.065],[.128,.51,0],[.118,.491,-.075],[.037,.35,-.164],[-.146,.143,-.123]],
    .038,.009,c.leather,[1,0,0],c.patina)
  round(c.patina,[-.078,.23,.176],[.053,.054,.012],.003,[0,-.35,-.69])
  for(const s of [-1,1]){
    round(c.leather,[s*.168,.09,.086],[.086,.113,.055],.009,[0,s*1.08,0])
    round(c.patina,[s*.181,.131,.094],[.09,.042,.056],.007,[0,s*1.08,0])
    add(small,c.badge,[s*.207,.115,.105],[.006,.006,.006])
  }
}
export function pack(){
  const k=atelier()
  const {add,round,ribbon,line}=k
  round(c.pack,[0,.285,-.212],[.341,.355,.153],.036)
  round(c.linen,[0,.315,-.286],[.318,.246,.061],.021)
  round(c.pack,[0,.379,-.312],[.338,.146,.046],.021,[-.09,0,0])
  round(c.binding,[0,.111,-.227],[.275,.09,.161],.021)
  const roll=tailoring([[-.241,.036,.036],[-.229,.07,.068],[-.202,.081,.084],[-.14,.083,.081],
    [-.107,.074,.074],[-.089,.074,.074],[0,.084,.083],[.102,.078,.075],[.122,.072,.071],
    [.148,.08,.081],[.206,.079,.074],[.224,.067,.065],[.226,.008,.008]],.022,28)
  add(roll,c.linen,[0,.484,-.228],[1,1,1],[0,0,half])
  for(const s of [-1,1]){
    const x=s*.112
    add(cyl,c.leather,[x,.484,-.228],[.079,.029,.078],[0,0,half])
    ribbon([[x,.46,-.305],[x,.399,-.342],[x,.32,-.342],[x,.248,-.319],[x,.14,-.316],[x,.085,-.255]],.024,.008,c.leather)
    round(c.badge,[x,.304,-.345],[.033,.032,.005],.002)
    round(c.patina,[x,.304,-.349],[.023,.02,.005],.002)
    const straps=[[s*.189,.192,-.132],[s*.201,.196,-.016],[s*.19,.218,.092],[s*.166,.259,.14],
      [s*.155,.304,.154],[s*.147,.393,.16],[s*.143,.428,.133],[s*.137,.49,.089],
      [s*.136,.514,.033],[s*.136,.511,-.052],[s*.119,.433,-.155]]
    ribbon(straps,.036,.013,c.webbing,[1,0,0],c.stitch)
    round(c.leather,[s*.156,.305,.161],[.039,.05,.012],.004,[0,s*.23,0])
    round(c.badge,[s*.156,.308,.17],[.038,.027,.006],.002,[0,s*.23,0])
    round(c.patina,[s*.157,.308,.173],[.028,.014,.006],.001,[0,s*.23,0])
    const loop=[]
    for(let j=0;j<51;j++){
      const a=tau*j/21,r=.012+.00099*j
      loop.push([s*.232,.484+r*Math.sin(a),-.228+r*Math.cos(a)])
    }
    line(loop,.0025,c.binding)
  }
  return k.close()
}
