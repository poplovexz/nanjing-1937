import {weather} from './surface.js'
import * as T from 'three'
import {costumes} from './costume.js'
import {events,mix,ramp,tau} from './score.js'
const vec=(...args)=>new T.Vector3(...args)
const up=vec(0,1,0),one=vec(1,1,1)
const transform=(xyz,orientation=[0,0,0],size=one)=>{
  const rotation=orientation.isQuaternion?orientation:new T.Quaternion().setFromEuler(new T.Euler(...orientation,'YXZ'))
  return new T.Matrix4().compose(xyz,rotation,size)
}
const point=(base,x,y,z)=>vec(x,y,z).applyMatrix4(base)
const identity=0xffffff
const colors=[0x3c4955,0x394048,0x4c4b46,0x6a5948,0x665f56,0x5a6061,0x584f45,0x353436,0x545152,0x646361]

function cluster(src,cell){
  const pos=src.attributes.position,col=src.attributes.color
  const lookup=new Map(),mapping=[],vertices=[],rgb=[],indices=[]
  for(let i=0;i<pos.count;i++){
    const p=vec().fromBufferAttribute(pos,i)
    const key=p.clone().divideScalar(cell).round().toArray().join(',')
    if(!lookup.has(key)){
      lookup.set(key,vertices.length/3)
      vertices.push(...p.toArray())
      rgb.push(col.getX(i),col.getY(i),col.getZ(i))
    }
    mapping.push(lookup.get(key))
  }
  for(let i=0;i<src.index.count;i+=3){
    const a=mapping[src.index.getX(i)],b=mapping[src.index.getX(i+1)],c=mapping[src.index.getX(i+2)]
    if(a!==b&&a!==c&&b!==c)indices.push(a,b,c)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// Position the intermediate joint on the intersection of two spheres.
function solve(a,b,lenA,lenB,pole){
  const delta=b.clone().sub(a)
  const d=Math.min(delta.length(),lenA+lenB-.0001)
  delta.normalize()
  const x=(lenA*lenA-lenB*lenB+d*d)/(2*d)
  const h=Math.sqrt(Math.max(0,lenA*lenA-x*x))
  const dir=pole.addScaledVector(delta,-pole.dot(delta)).normalize()
  return a.clone().addScaledVector(delta,x).addScaledVector(dir,h)
}

export function cast(scene,capacity,detailDistance=15,extended=false){
  const assets=costumes(extended)
  for(const age of ['old','cap','young','service',...(extended?['woman','nurse','elder']:[])])assets[age+'Far']=cluster(assets[age],.016)
  const ring=new T.TorusGeometry(1,.15,6,20)
  ring.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(ring.attributes.position.count*3).fill(1),3))
  assets.cord=ring
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  weather(material,true)
  const bin={}
  for(const [name,geometry] of Object.entries(assets)){
    const inst=new T.InstancedMesh(geometry,material,capacity*2)
    inst.frustumCulled=false
    inst.name=name
    inst.count=0
    inst.castShadow=inst.receiveShadow=true
    inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
    bin[name]=inst
    scene.add(inst)
  }
  const tint=new T.Color()
  const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0x160f0c,opacity:.56})
  shade.onBeforeCompile=p=>{
    p.vertexShader='varying vec2 uvFeet;\n'+p.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nuvFeet=uv;')
    p.fragmentShader='varying vec2 uvFeet;\n'+p.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.a*=pow(1.-smoothstep(.0,.51,length(uvFeet-.5)),1.65);')
  }
  const contact=new T.InstancedMesh(new T.PlaneGeometry(1,1),shade,capacity)
  contact.frustumCulled=false
  scene.add(contact)
  function part(name,color,matrix){
    const mesh=bin[name]
    const i=mesh.count++
    if(i>=mesh.instanceMatrix.count)throw Error('Exceeded cast size')
    mesh.setColorAt(i,tint.set(color))
    mesh.setMatrixAt(i,matrix)
  }
  function joint(type,color,a,b,r){
    const axis=b.clone().sub(a)
    const len=axis.length()
    const rot=new T.Quaternion().setFromUnitVectors(up,axis.normalize())
    part(type,color,transform(a,rot,vec(r,len,r)))
  }
  function draw(s,t,camera){
    const {id,x,z,yaw,military=false,walk=0,sit=0,down=0,bind=0,wave=0,bend=0,look=0,floor=0}=s
    const head=s.female?s.medic?'nurse':s.elder?'elder':'woman':military?'service':id%6===1?'old':id%3===0?'cap':'young'
    const clothes=s.fabric??(s.medic?0xe3ded1:s.apron?0xc5b9a2:military?0x89744d:colors[id%colors.length])
    const trousers=military?0x6d603f:colors[(id*7+4)%colors.length]
    const size=military?1.02:s.size??(1+.047*Math.sin(id*41.72))
    const phase=id*1.75
    const gait=s.strideTime??t
    const fall=s.fall??0,kneel=s.kneel??0
    const alive=(1-down)*(1-fall)
    const breath=Math.sin(t*2.45+phase)*alive
    const sw=walk*Math.sin(gait*Math.PI/events.step+phase)
    const slump=s.direction??(id%2?1:-1)
    const hipY=mix(mix(.919-.012*Math.abs(sw),.162,sit)+.036*down-.197*ramp(.1,.95,bend)-kneel*.437,.181,fall)
    const root=transform(vec(x,floor,z),[0,yaw,0],vec(size*(s.width??1),size,size))
    contact.setMatrixAt(contact.count++,root.clone().multiply(transform(vec(0,.021,.045+fall*.29+down*.23),[-Math.PI/2,0,0],vec(1.19+fall+down,1.09+sit+fall,1))))
    const pelvis=transform(vec(.017*sw,hipY,0))
    const rotation=mix(.049+.09*walk+.17*sit+.006*breath+bend-.39*(s.flinch??0),.24+(id%4)*.13,down)
    const roll=(s.flinch??0)*slump*.23+slump*fall*(1.638+.048*Math.cos(phase))+slump*down*(1.66+.073*Math.sin(phase))
    const spine=pelvis.clone().multiply(transform(vec(),[rotation,-sw*.115,roll]))
    const body=root.clone().multiply(spine)
    const coatTint=military?identity:clothes
    part(military?'coat':s.winter?'winter':'jacket',coatTint,body)
    const twist=look*alive+(.14+.15*sit)*Math.sin(t*.91+phase)*alive
    const headNod=(s.talk??0)*.047-.28*rotation+.094+.048*breath+.17*bind
    const headAt=body.clone().multiply(transform(vec(0,.678+.004*breath,.023),
      [headNod,twist,.023*breath],vec(s.female?.914:.97+.07*Math.cos(id),1,1)))
    const distant=camera.position.distanceToSquared(point(headAt,0,0,0))>detailDistance**2
    part(head+(distant?'Far':''),identity,headAt)
    if(s.talk>.08&&extended)part('mouth',identity,headAt.clone().multiply(transform(vec(0,-.066,.105),[0,0,0],vec(1,s.talk,1))))
    if(s.female||s.medic)part('apron',clothes,body)
    if(s.parcel||s.bowl)part(s.parcel?'roll':'bowl',identity,body.clone().multiply(transform(vec(0,.15,.349))))
    const wr=[]
    for(const side of [-1,1]){
      const p=gait/(events.step*2)+phase/tau+(side>0?.5:0)
      const cycle=p-Math.floor(p)
      const swing=ramp(.5,1,cycle)
      const footZ=cycle<.5?.25-cycle:.5*swing-.25
      const lift=cycle<.5?0:.116*Math.sin((cycle-.5)*tau)
      const a=point(pelvis,.099*side,0,0)
      const foot=vec(side*(.123+sit*.054),.084+walk*lift,mix(footZ*walk,.64+.047*Math.cos(phase),sit))
      foot.lerp(vec(.12*side+slump*.136,.085,.805),down)
      foot.lerp(vec(side*.157,.091,-.431),kneel)
      foot.lerp(vec(.094*side+slump*(.19+.52*Math.abs(Math.cos(phase))),.093,.59+.153*Math.sin(phase)),fall)
      const knee=solve(a,foot,.436,.427,vec(side*(.12+sit*.36),sit*.67,1))
      knee.lerp(vec(.17*side+slump*.16,.107,.402),down)
      knee.lerp(vec(.151*side,.086,.09),kneel)
      knee.lerp(vec(.078*side+slump*.116,.117,.425),fall)
      joint('thigh',trousers,point(root,...knee.toArray()),point(root,...a.toArray()),.098*size)
      joint('calf',trousers,point(root,...foot.toArray()),point(root,...knee.toArray()),(military?.077:.087)*size)
      const footFrame=transform(foot,[lift*walk,-side*.14,0])
      part('shoe',identity,root.clone().multiply(footFrame))
      if(military){
        const bendLeg=new T.Quaternion().setFromUnitVectors(up,knee.clone().sub(foot).normalize())
        part('boot',identity,root.clone().multiply(transform(foot,bendLeg)))
      }
      const shoulder=point(spine,.199*side,.451,0)
      const marching=point(spine,side*.27,-.102+.045*Math.abs(sw),.085-walk*footZ*.93)
      const resting=point(spine,side*.173,.161,.419)
      const bound=point(spine,side*.05,.037,-.222)
      const hand=marching.lerp(resting,sit).lerp(bound,bind)
      if(side===1&&wave){
        const gesture=point(spine,.424,.526+.111*Math.sin(t*6.4),.422+.091*Math.cos(t*6.4))
        hand.lerp(gesture,wave)
      }
      if(bend)hand.lerp(point(pelvis,.114*side,-.51,.49),ramp(.1,.9,bend))
      if(s.parcel||s.bowl)hand.copy(point(spine,side*(s.bowl?.15:.209),.127,.32))
      if(s.serve!==undefined)hand.copy(point(spine,side*.17,.409+.09*s.serve,.415+.105*s.serve))
      if(s.tend)hand.lerp(point(spine,side*.17,.046+.051*Math.sin(t*4+side),.496),s.tend)
      if(s.write)hand.copy(point(spine,side*.14+.047*Math.sin(6*t),.083,.36+.03*Math.sin(t*5)))
      if(s.carry)hand.lerp(point(spine,side*.246,.026,.276),s.carry)
      if(s.reach)hand.lerp(point(spine,side*.136,.37,.463),s.reach)
      if(s.hold)hand.lerp(point(spine,.17*side,.32,.514),s.hold)
      if(s.grab)hand.lerp(point(spine,.241*side,s.gripY,.386),s.grab)
      if(s.lunge){
        const left=side===(id%2?1:-1)
        const impact=point(spine,side*.128,left?.358:.21,left?.56:.34)
        hand.lerp(impact,s.lunge)
      }
      if(s.shield)hand.lerp(point(spine,side*.124,.61,.169),s.shield)
      if(s.plead)hand.lerp(point(spine,side*.12,.28,.45),s.plead)
      if(fall)hand.lerp(vec(-slump*(.53+.14*Math.sin(phase+side)),.084,.28*side+.21),fall)
      if(s.serve!==undefined&&side===1)part('ladle',identity,root.clone().multiply(transform(hand)))
      if(s.write&&side===1)part('pen',identity,root.clone().multiply(transform(hand)))
      if(side===1&&s.tend&&s.medic)part('gauze',identity,root.clone().multiply(transform(hand)))
      const elbow=solve(shoulder,hand,.299,.283,vec(side*.65,-.82,-.88))
      elbow.y=Math.max(.083,elbow.y)
      const world=v=>v.clone().applyMatrix4(root)
      joint('arm',clothes,world(elbow),world(shoulder),.083*size)
      if(s.band&&side===-1){
        const angle=new T.Quaternion().setFromUnitVectors(up,shoulder.clone().sub(elbow).normalize())
        part('band',identity,root.clone().multiply(transform(elbow.clone().lerp(shoulder,.64),angle)))
      }
      joint('forearm',clothes,world(hand),world(elbow),.072*size)
      const handDirection=hand.clone().sub(elbow).normalize()
      const rot=new T.Quaternion().setFromUnitVectors(vec(0,-1,0),handDirection)
      part('hand',identity,root.clone().multiply(transform(hand,rot)))
      wr.push(hand)
    }
    if(bind>.88)part('cord',0xb6a27b,root.clone().multiply(transform(wr[0].lerp(wr[1],.5),[1.03,0,0],vec(.103,.054,.067))))
  }
  return (list,t,camera)=>{
    for(const b of Object.values(bin))b.count=0
    contact.count=0
    for(const s of list)draw(s,s.clock??t,camera)
    contact.instanceMatrix.needsUpdate=true
    for(const b of Object.values(bin)){
      b.instanceMatrix.needsUpdate=true
      if(b.instanceColor)b.instanceColor.needsUpdate=true
    }
  }
}
