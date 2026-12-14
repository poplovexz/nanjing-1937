import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import heads from './heads.json'
import women from './women.json'
import {ramp,tau} from './score.js'

const palette={skin:0xb98869,lip:0x803f34,hair:0x24201e,grey:0x68605a,brow:0x281e19,
  uniform:0x887349,band:0x544633,leather:0x3b291d,buckle:0xb09162,shoe:0x23211e,
  coat:0xffffff,stitch:0xaa9f93,eye:0x887568,irises:0x1f1b16}
const p=palette, unit=[1,1,1], zero=[0,0,0]
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,9),small=new T.SphereGeometry(1,7,5)
const cyl=new T.CylinderGeometry(1,1,1,18)

function atelier(){
  const parts=[]
  function add(geometry,paint,pos=zero,scale=unit,rotation=zero){
    const g=geometry.clone()
    g.deleteAttribute('uv')
    g.scale(...scale)
    g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rotation)))
    g.translate(...pos)
    const v=g.attributes.position, col=[]
    const color=typeof paint==='function'?paint:()=>new T.Color(paint)
    for(let i=0;i<v.count;i++)col.push(...color(v.getX(i),v.getY(i),v.getZ(i)).toArray())
    g.setAttribute('color',new T.Float32BufferAttribute(col,3))
    parts.push(g)
  }
  function line(points,radius,color){
    const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
    add(new T.TubeGeometry(curve,Math.max(3,points.length*2),radius,5,false),color)
  }
  const close=()=>mergeGeometries(parts)
  return {add,line,close}
}
// Pattern sections are measured along the joint axis. A periodic seam closes each ring.
function tailoring(profile,wrinkle=.03,segments=22){
  const xyz=[],idx=[]
  for(let i=0;i<profile.length;i++){
    const [y,rx,rz,z=0]=profile[i]
    for(let j=0;j<segments;j++){
      const a=tau*j/segments
      const fold=wrinkle*(Math.cos(6*a+y*32)+Math.sin(13*a-y*29)*.43+Math.sin(7*a+y*18))
      xyz.push(rx*(1+fold)*Math.sin(a),y+wrinkle*.16*Math.cos(a*3+i),z+rz*(1+fold)*Math.cos(a))
      if(i){
        const s=(i-1)*segments+j,t=(i-1)*segments+(j+1)%segments
        idx.push(s,t,s+segments, t,t+segments,s+segments)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
function face(age,military,hat,style=''){
  const {add,line,close}=atelier()
  const old=age==='old',raw=(style?women:heads)[age]
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(raw.position,3))
  g.setIndex(raw.indices)
  g.computeVertexNormals()
  const hair=old?style?0x92887e:p.grey:p.hair
  const scalp=(x,y,z)=>ramp(.026,.039, y-z*(z<0?1.36:.38)+.005*Math.sin(94*x)-Math.pow(Math.abs(x)/.08,3)*-.033)
  add(g,(x,y,z)=>{
    const blush=new T.Color(old?0xa7755a:style?0xc09073:p.skin)
    const cheek=Math.exp(-((Math.abs(x)-.041)**2/.0005+(y+.029)**2/.00028))
    blush.lerp(new T.Color(0xa75b47),cheek*.31)
    const crease=old?Math.sin(y*1231+x*x*196)*.052:0
    blush.multiplyScalar(.79+.22*ramp(-.04,.095,z)+crease)

    const shade=Math.exp(-((Math.abs(x)-raw.eye)**2/.00045+y*y/.00017))
    const mouth=Math.exp(-(x*x/.00058+(y+.065)**2/.000047))
    const beard=old?ramp(-.046,-.068,y)*ramp(.05,.09,z)*.35:0
    return blush.lerp(new T.Color(p.lip),mouth*.96)
      .multiplyScalar(1-shade*.49-beard).lerp(new T.Color(hair),scalp(x,y,z))
  })
  for(const s of [-1,1]){
    const x=s*raw.eye
    line([[x-.013,.001,.092],[x,.005,.093],[x+.013,0,.091]],.0015,p.brow)
    line([[s*.011,-.062,.099],[0,-.064,.106],[-s*.011,-.062,.099]],.0018,p.lip)
    add(small,0xd8c7af,[x+.001,.0009,.094],[.0012,.0012,.001])
    if(old)for(let j=0;j<3;j++)line([[s*.04,-.008-j*.003,.09],[s*.055,-.011-j*.005,.077],[s*.06,-.006-j*.005,.068]],.00085,0x875943)
  }
  add(sphere,hair,[0,.014,-.062],[.072,.076,.049],[-.17,0,0])
  add(sphere,hair,[0,.054,-.018],[.074,.063,.099],[-.24,0,0])
  for(const s of [-1,1]){
    const x=s*raw.eye
    add(sphere,p.eye,[x,0,.077],[.015,.014,.0156])
    add(small,p.irises,[x,-.001,.092],[.0055,.0065,.0024])
    line([[s*.012,.017,.1],[s*.029,.018,.098],[s*.044,.015,.091],[s*.052,.012,.085]],.0022,p.brow)
    line([[s*.012,.001,.095],[x,.003,.093],[s*.045,.001,.088]],.00128,p.brow)
    add(sphere,hair,[s*.055,.037,-.008],[.022,.039,.071],[-.4,0,0])
  }
  if(style){
    add(sphere,hair,[0,.049,-.032],[.083,.075,.096])
    add(sphere,hair,[0,-.011,-.088],[.074,.078,.057])
    add(sphere,hair,[0,-.027,-.129],[.055,.052,.06])
    for(let j=-6;j<=6;j++){
      const a=j*.009
      line([[a,.063,.043],[a*1.3,.085,-.052],[a*.78,.029,-.132],[a*.61,-.028,-.158]],.004,old?0x716963:0x302a25)
    }
    if(style==='nurse'){
      add(cyl,0xeee8d7,[0,.093,-.01],[.099,.064,.105],[-.17,0,0])
      add(cube,0xf2eee5,[0,.098,.076],[.191,.084,.013],[-.26,0,0])
    }
  }
  if(military){
    add(tailoring([[.032,.081,.101],[.044,.088,.112],[.084,.096,.12],[.113,.086,.103],[.117,.002,.002]],.005),p.uniform)
    add(cyl,p.band,[0,.043,0],[.088,.017,.112])
    for(let j=-2;j<=2;j++){
      const a=j*.021
      line([[a,.048,.097],[a,.09,.106],[a*.6,.117,.045]],.0018,0x716244)
    }
    add(sphere,p.uniform,[0,.104,0],[.073,.018,.091])
    add(sphere,p.leather,[0,.028,.089],[.084,.007,.067],[.14,0,0])
    add(small,p.buckle,[0,.065,.116],[.008,.008,.002])
    for(const s of [-1,1])add(cube,p.uniform,[s*.072,-.04,-.056],[.013,.168,.081],[.12,.17*s,.1*s])
  }else if(hat){
    add(sphere,0x373737,[0,.066,-.008],[.093,.084,.117])
    add(cyl,0x292929,[0,.042,-.005],[.091,.035,.119])
    add(small,0x343436,[0,.151,-.01],[.011,.008,.012])
  }
  return close()
}
function torso(military,winter=false){
  const {add,line,close}=atelier()
  const color=military?p.uniform:p.coat
  add(tailoring([[-.139,.02,.02],[-.13,.204,.154],[-.104,.205,.157],[-.07,.192,.146],
    [.03,.18,.144],[.11,.167,.137],[.15,.168,.139],[.17,.18,.152],[.2,.176,.146],
    [.25,.181,.147],[.32,.188,.151],[.39,.205,.15],[.45,.213,.142],[.49,.208,.134],
    [.51,.171,.117],[.535,.092,.09],[.55,.018,.016]],military?.009:.019,32),color)
  add(sphere,p.skin,[0,.57,.01],[.057,.089,.061])
  add(cyl,color,[0,.543,0],[.098,.072,.1])
  if(winter){
    for(const s of [-1,1])line([[s*.166,.484,.095],[s*.102,.478,.14],[s*.016,.496,.151]],.005,0x999688)
    for(let i=0;i<4;i++){
      const y=.019+i*.021
      line([[-.16,y,.073],[-.051,y+.018,.14],[.054,y-.009,.14],[.166,y+.016,.073]],.007,0xc6bfb1)
    }
    for(let i=0;i<3;i++)add(tailoring([[.468+i*.031,.132,.123],[.492+i*.03,.139,.124],[.522+i*.031,.107,.111]],.014),0x817b71)
  }
  if(military){
    line([[.17,.156,.057],[.211,.245,-.031],[.146,.471,-.101],[.115,.5,-.103]],.014,p.leather)
    line([[-.158,.15,-.071],[-.109,.26,-.135],[.011,.369,-.152],[.123,.502,-.103]],.017,p.leather)
    add(cyl,p.leather,[0,.153,0],[.189,.06,.161])
    add(cube,p.buckle,[0,.153,.163],[.058,.042,.01])
    for(const s of [-1,1]){
      add(cube,p.band,[s*.092,.363,.133],[.105,.098,.021],[0,s*.33,0])
      add(cube,color,[s*.092,.401,.147],[.111,.034,.019],[0,s*.33,0])
      add(cube,0x743d2c,[s*.053,.508,.108],[.054,.019,.012],[0,s*.32,0])
      add(cube,p.leather,[s*.155,.146,.112],[.073,.088,.051],[0,s*.78,0])
    }
    line([[-.143,.506,.092],[-.074,.389,.162],[.033,.258,.153],[.156,.168,.117]],.019,p.leather)
    for(let i=0;i<4;i++)add(small,p.buckle,[0,.224+i*.083,.154],[.009,.009,.007])
  }else{
    line([[-.042,.54,.096],[.011,.44,.151],[.109,.338,.128],[.112,.17,.123],[.111,-.111,.133]],.006,p.stitch)
    for(let i=0;i<4;i++){
      const y=.297-.097*i
      add(cube,p.stitch,[.111,y,.126],[.057,.008,.009],[0,.44,0])
      add(small,p.stitch,[.111,y,.13],[.012,.009,.01])
    }
  }
  return close()
}
function limb(type){
  const {add,close}=atelier()
  const arms=type.includes('arm'),hem=type==='calf'||type==='forearm'
  const profile=hem?
    [[-.04,.28],[0,.89],[.055,.98],[.11,.91],[.2,.97],[.25,1.02],[.31,.93],[.48,1.08],[.65,1.02],[.75,1.08],[.82,1.03],[.91,1.07],[1,1.04],[1.135,.19]]:
    [[-.165,.21],[-.09,.85],[0,1],[.22,.94],[.39,1.01],[.44,.97],[.52,1.04],[.71,1.07],[.85,1.14],[1,1.11],[1.13,.81],[1.17,.14]]
  add(tailoring(profile.map(([y,r])=>[y,r,r*1.02]),arms?.03:.036,14),p.coat)
  if(hem)add(cyl,p.stitch,[0,.044,0],[.968,.068,.975])
  return close()
}
function hand(){
  const {add,close}=atelier()
  add(sphere,p.skin,[0,-.036,0],[.034,.058,.045])
  for(let i=0;i<4;i++)add(small,p.skin,[0,-.089,i*.019-.026],[.014,.038-.003*i,.012],[.05,0,.3])
  add(small,p.skin,[.013,-.036,.044],[.016,.039,.015],[-.58,0,0])
  return close()
}
function boot(leg){
  const {add,close}=atelier()
  if(!leg){
    add(sphere,p.shoe,[0,-.033,.053],[.064,.049,.141])
  add(sphere,p.shoe,[0,-.065,.053],[.069,.021,.148])
  add(cyl,p.shoe,[0,.025,0],[.067,.12,.074])
  }else for(let i=0;i<7;i++)add(cyl,p.band,[0,.093+i*.028,0],[.076+i*.002,.029,.08+i*.002],[.041,0,.08])
  return close()
}
function prop(type){
  const {add,close}=atelier()
  if(type==='bowl'){
    add(tailoring([[-.065,.061,.061],[-.058,.083,.083],[0,.125,.125],[.044,.136,.136],[.053,.127,.127],[.016,.121,.121]],0),0xd2cebd)
    add(cyl,0xaea487,[0,.016,0],[.123,.007,.123])
  }else if(type==='roll'){
    add(sphere,0x896540,[0,0,0],[.246,.148,.152])
    for(const s of [-1,1])add(cyl,0x5f4735,[s*.146,0,0],[.133,.023,.132],[0,0,Math.PI/2])
  }else if(type==='apron'){
    add(tailoring([[-.31,.25,.175],[-.17,.227,.154],[.014,.202,.145],[.144,.181,.137]],.019),p.coat)
  }else if(type==='mouth')add(small,0x46251e,[0,0,0],[.016,.007,.004])
  else if(type==='band')add(cyl,0xf4ecdb,[0,0,0],[.095,.112,.095])
  else if(type==='pen')add(cyl,0x302621,[0,0,0],[.007,.181,.007],[.35,0,.17])
  else if(type==='gauze')add(cube,0xe4ded0,[0,0,0],[.22,.07,.14])
  else if(type==='ladle'){
    add(cyl,0x604837,[0,-.128,.115],[.015,.48,.015],[-.78,0,0])
    add(sphere,0x706764,[0,-.298,.287],[.092,.056,.084])
  }
  return close()
}
export function costumes(extended=false){
  const extras=extended?{winter:torso(false,true),elder:face('old',false,false,'woman'),woman:face('young',false,false,'woman'),nurse:face('young',false,false,'nurse')}: {}
  if(extended)for(const name of ['roll','bowl','apron','mouth','band','pen','gauze','ladle'])extras[name]=prop(name)

  return {...extras,young:face('young',false,false),old:face('old',false,true),cap:face('young',false,true),
    service:face('young',true,false),jacket:torso(false),coat:torso(true),
    arm:limb('arm'),forearm:limb('forearm'),thigh:limb('thigh'),calf:limb('calf'),
    hand:hand(),boot:boot(true),shoe:boot(false)}
}
