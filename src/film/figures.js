import {atmosphereCues} from './echo.js'
import {armLength,fitSleeve} from './sleeves.js'
import {smockPose} from './smock.js'
import {woven} from './weave.js'
import {weather} from './surface.js'
import * as T from 'three'
import {propPose,forCostume} from './wardrobe.js'
import {costumes} from './costume.js'
import {headStyles,skinMaterial} from './portrait.js'
import {tunics,trousers as fatigues} from './uniform.js'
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

const patterns=new Map()
const extras=['boot','leather','shoe','left','leftGrip','right','rightGrip','leftWide','rightWide']
const proportions={head:.666,neck:.566,shoulder:.19,upperArm:.073,forearm:.064,wrist:.257}
const kit=['service','field','cover','veteran','service','cover','field']
function wardrobe(extended){
  if(patterns.has(extended))return patterns.get(extended)
  const assets=costumes(extended)
  for(const age of headStyles)assets[age+'Far']=cluster(assets[age],.013)
  for(const name of ['jacket','coat','pack','arm','thigh','forearm','calf',...(extended?['winter']:[])]){
    assets[name+'Far']=cluster(assets[name],['arm','thigh','calf','forearm'].includes(name)?.31:.033)
  }
  // Near arms share a single continuous sleeve. Only distant arms use two segments.
  delete assets.arm
  delete assets.forearm
  const neck=new T.SphereGeometry(1,32,20)
  const v=neck.attributes.position,shade=[]
  for(let i=0;i<v.count;i++){
    const y=v.getY(i),z=v.getZ(i)
    const ao=.63+.17*ramp(-.73,-.12,y)-.19*ramp(.19,.87,y)
    const tendon=Math.sin(Math.abs(v.getX(i))*11-y*3.7)
    v.setX(i,v.getX(i)*(.86-.12*y+tendon*.029))
    v.setZ(i,z*(.87-.16*y)+y*.18)
    shade.push(ao,ao*.96,ao*.94)
  }
  neck.computeVertexNormals()
  neck.setAttribute('color',new T.Float32BufferAttribute(shade,3))
  assets.neck=neck
  const ring=new T.TorusGeometry(1,.15,6,20)
  ring.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(ring.attributes.position.count*3).fill(1),3))
  assets.cord=ring
  for(const name of extras)assets[name+'Far']=cluster(assets[name],.022)
  patterns.set(extended,assets)
  return assets
}
export function cast(scene,capacity,detailDistance=15,extended=false){
  const assets=wardrobe(extended)
  const accents=atmosphereCues(scene)
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  weather(material,true)
  const wool=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide})
  weather(wool,true)
  const fabric=woven('twill')
  const wovenParts=new Set(['thigh','calf','jacket','winter','coat','apron','smock','sleeves'])
  const faces=skinMaterial()
  const hide=new T.MeshStandardMaterial({vertexColors:true,roughness:.77,side:T.DoubleSide})
  const bare=new Set(['neck',...extras.filter(key=>/^(left|right)/.test(key))])
  const bin={}
  for(const [name,source] of Object.entries(assets)){
    const portrait=headStyles.includes(name)
    // Only expressions change between casts. Reuse the immutable vertex buffers.
    const geometry=portrait?new T.BufferGeometry():source
    if(portrait){
      geometry.setIndex(source.index)
      for(const [key,attr] of Object.entries(source.attributes))geometry.setAttribute(key,attr)
    }
    const finish=portrait?faces:name.endsWith('Far')?material:bare.has(name)?hide:wovenParts.has(name)?fabric:wool
    const inst=new T.InstancedMesh(geometry,finish,capacity*2)
    if(portrait){
      geometry.setAttribute('expression',new T.InstancedBufferAttribute(new Float32Array(capacity*8),4))
      geometry.setAttribute('glance',new T.InstancedBufferAttribute(new Float32Array(capacity*2),1))
    }
    // Initialise the shared morph texture at full capacity before culling.
    const targets=geometry.morphAttributes.position
    if(targets?.length)inst.setMorphAt(0,{morphTargetInfluences:new Array(targets.length).fill(0)})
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
  function part(name,color,matrix,blink=0,speak=0,emotion=0,seed=0,glance=0){
    const mesh=bin[name]
    const i=mesh.count++
    if(i>=mesh.instanceMatrix.count)throw Error('Exceeded cast size')
    mesh.geometry.attributes.expression?.setXYZW(i,blink,speak,emotion,seed)
    mesh.geometry.attributes.glance?.setX(i,glance)
    mesh.setColorAt(i,tint.set(color))
    mesh.setMatrixAt(i,matrix)
  }
  function joint(type,color,a,b,r){
    const axis=b.clone().sub(a)
    const len=axis.length()
    const rot=new T.Quaternion().setFromUnitVectors(up,axis.normalize())
    part(type,color,transform(a,rot,vec(r,len,r)))
  }
  let detailScale=1
  function draw(s,t,camera){
    const {id,x,z,yaw,military=false,walk=0,sit=0,down=0,bind=0,wave=0,bend=0,look=0,floor=0}=s
    const head=military?kit[id%kit.length]:s.female?s.medic?'nurse':s.elder?'elder':id%3?'woman':'matron':
      id%6===1?'old':id%3===0?'cap':id%2?'worker':'young'
    const clothes=s.fabric??(s.medic?0xe3ded1:s.apron?0xc5b9a2:military?tunics[id%tunics.length]:colors[id%colors.length])
    const trousers=s.medic?0x9a9991:military?fatigues[id%fatigues.length]:colors[(id*7+4)%colors.length]
    const size=military?1.01+.034*Math.sin(id*2.88):s.size??(1+.047*Math.sin(id*41.72))
    const depth=Math.hypot(camera.position.x-x,camera.position.z-z)
    const relative=depth/(detailScale*detailDistance)
    const lod=relative>1?'Far':''
    const accessory=relative>.53?'Far':''
    const sleeve=relative>.78?'Far':''
    const phase=id*1.75
    const gait=s.strideTime??t
    const fall=s.fall??0,kneel=s.kneel??0
    const alive=(1-down)*(1-fall)
    const breath=Math.sin(t*2.45+phase)*alive
    const sw=walk*Math.sin(gait*Math.PI/events.step+phase)
    const slump=s.direction??(id%2?1:-1)
    const shift=Math.sin(phase)*.019*(1-Math.min(1,walk))*alive*(1-bind)
    const hipY=mix(mix(.911-.027*Math.abs(sw),.162,sit)+.036*down-.197*ramp(.1,.95,bend)-kneel*.437,.181,fall)
    const root=transform(vec(x,floor,z),[0,yaw,0],vec(size*(s.width??1)*(s.female?.878:.922),size,size*.908))
    contact.setMatrixAt(contact.count++,root.clone().multiply(transform(vec(0,.021,.045+fall*.29+down*.23),[-Math.PI/2,0,0],vec(1.19+fall+down,1.09+sit+fall,1))))
    const pelvis=transform(vec(.023*sw+shift,hipY,.007*walk))
    const {hold:emphasis=0,jolt=0}=s.beat??{}
    const rotation=mix(.049+.046*emphasis-.121*jolt+.09*walk+.17*sit+.006*breath+bend-.39*(s.flinch??0),.24+(id%4)*.13,down)
    const roll=(s.flinch??0)*slump*.23+slump*fall*(1.638+.048*Math.cos(phase))+slump*down*(1.66+.073*Math.sin(phase))
    const tilt=rotation+.041*alive*(military?.44:1)
    const spine=pelvis.clone().multiply(transform(vec(),[tilt,-sw*.128+shift*4,roll+shift*1.35]))
    const body=root.clone().multiply(spine)
    const coatTint=military?identity:clothes
    if(extended&&s.medic){
      bin.smock.setMorphAt(bin.smock.count,smockPose(tilt,walk))
      part('smock',clothes,body)
    }else part((military?'coat':s.winter?'winter':'jacket')+lod,coatTint,body)
    if(military&&id%3!==2)part('pack'+lod,identity,body)
    const glance=Math.sin(.76*t+phase)*Math.sin(t*1.34+2*phase)
    const twist=look*alive-3*shift+((.14+.15*sit)*Math.sin(t*.91+phase)+.11*glance)*alive
    const headNod=(s.talk??0)*.047-.28*rotation+.085+.034*breath+.17*bind+.021*glance*alive
    const headAt=body.clone().multiply(transform(vec(0,proportions.head+.004*breath,.044),
      [headNod-.057+.103*emphasis-.076*jolt,twist,.022*breath-1.68*shift],vec((s.female?1.192:1.11+.032*Math.cos(id))/(s.width??1),1.046,1.107)))
    const blinkCycle=(t+.343*id)%(3.25+.56*Math.sin(phase))
    const blink=1-alive*Math.min(1,Math.abs(blinkCycle-.21)/.088)
    const neckAt=body.clone().multiply(transform(vec(0,proportions.neck,.022),[.14,0,0],vec(s.female?.061:.072,.109,.071)))
    part('neck',s.female?0xc5987e:0xaa7e65,neckAt)
    const frown=military?.67+.13*glance:s.shield||s.plead?-.87:-.29
    part(head+lod,identity,headAt,blink,s.talk??0,frown,Math.sin(phase*1.48),glance*alive)
    if(s.female&&!s.medic)part('apron',clothes,body)
    if(s.parcel||s.bowl)part(s.parcel?'roll':'bowl',identity,body.clone().multiply(transform(vec(0,.15,.349))))
    const wr=[]
    const stage=forCostume(s)
    let propFrame
    if(stage){
      const [px,py,pz]=stage.center
      const tilt=stage.tilt+stage.variation*Math.cos(phase)+stage.offset*sw
      const pose=vec(px,py+.006*breath+.153*emphasis+.045*jolt,pz+.036*emphasis)
      propFrame=spine.clone().multiply(transform(pose,[.024*sw+1.405*emphasis,-.32*emphasis,tilt+.59*emphasis]))
      if(s.beat)accents.show(point(propFrame,...propPose.accent).applyMatrix4(root),s.beat,id)
      part('prop',identity,root.clone().multiply(propFrame))
    }
    for(const side of [-1,1]){
      const p=gait/(events.step*2)+phase/tau+(side>0?.5:0)
      const cycle=p-Math.floor(p)
      const swing=ramp(.5,1,cycle)
      const footZ=cycle<.5?.25-cycle:.5*swing-.25
      const lift=cycle<.5?0:.116*Math.sin((cycle-.5)*tau)
      const a=point(pelvis,.099*side,0,0)
      const foot=vec(side*(.122+sit*.054+(military?.023:0)),.084+walk*lift,mix(footZ*walk+shift*side*3,.64+.047*Math.cos(phase),sit))
      foot.lerp(vec(.12*side+slump*.136,.085,.805),down)
      foot.lerp(vec(side*.157,.091,-.431),kneel)
      foot.lerp(vec(.094*side+slump*(.19+.52*Math.abs(Math.cos(phase))),.093,.59+.153*Math.sin(phase)),fall)
      const knee=solve(a,foot,.436,.427,vec(side*(.12+sit*.36),sit*.67,1))
      knee.lerp(vec(.17*side+slump*.16,.107,.402),down)
      knee.lerp(vec(.151*side,.086,.09),kneel)
      knee.lerp(vec(.078*side+slump*.116,.117,.425),fall)
      joint('thigh'+sleeve,trousers,point(root,...knee.toArray()),point(root,...a.toArray()),.087*size)
      joint('calf'+sleeve,trousers,point(root,...foot.toArray()),point(root,...knee.toArray()),(military?.077:.087)*size)
      const footFrame=transform(foot,[lift*walk,side*(.112+shift),0])
      part((military?'leather':'shoe')+accessory,identity,root.clone().multiply(footFrame))
      if(military){
        const bendLeg=new T.Quaternion().setFromUnitVectors(up,knee.clone().sub(foot).normalize())
        part('boot'+accessory,identity,root.clone().multiply(transform(foot,bendLeg)))
      }
      const shoulder=point(spine,proportions.shoulder*side,.423+.013*sw*side,.013)
      const swingOffset=.5+.5*Math.cos(phase+side)
      const marching=point(spine,side*(proportions.wrist+.008*breath),
        -.102+.046*Math.abs(sw)+.024*swingOffset,.045+.09*swingOffset-walk*footZ*.94+.012*breath)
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
      if(s.tend){
        const sway=Math.sin(t*3.17+phase+side)
        if(s.medic){
          const y=.237+.322*bend+.025*sway
          hand.lerp(point(spine,side*.138,y,.525+.026*sway),s.tend)
        }else hand.lerp(point(spine,side*.17,.046+.051*sway,.496),s.tend)
      }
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
      const free=side>0?Math.max(wave,s.reach??0,s.hold??0,s.lunge??0):0
      const carrying=stage===propPose.front?1-free:0
      let wrist
      if(carrying){
        const anchor=point(propFrame,0,propPose.hands[(side+1)/2],0)
        wrist=new T.Quaternion().setFromRotationMatrix(propFrame)
        wrist.multiply(new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,side*.21,0)))
        const offset=vec(-.029*side,-.078,0).applyQuaternion(wrist)
        hand.lerp(anchor.sub(offset),carrying)
      }
      const elbow=solve(shoulder,hand,armLength.upper,armLength.lower,vec(side*.65,-.82,-.88))
      elbow.y=Math.max(.083,elbow.y)
      if(sleeve){
        const world=v=>v.clone().applyMatrix4(root)
        joint('armFar',clothes,world(elbow),world(shoulder),proportions.upperArm*size)
        joint('forearmFar',clothes,world(hand),world(elbow),proportions.forearm*size)
      }else{
        const fit=fitSleeve(shoulder,elbow,hand)
        bin.sleeves.setMorphAt(bin.sleeves.count,fit)
        part('sleeves',clothes,root.clone().multiply(fit.rotation))
      }
      if(s.band&&side===-1){
        const angle=new T.Quaternion().setFromUnitVectors(up,shoulder.clone().sub(elbow).normalize())
        part('band',identity,root.clone().multiply(transform(elbow.clone().lerp(shoulder,.64),angle)))
      }
      const handDirection=hand.clone().sub(elbow).normalize()
      const rot=new T.Quaternion().setFromUnitVectors(vec(0,-1,0),handDirection)
      const dressing=side===1&&s.medic&&s.tend>.51
      const grip=dressing||carrying>.42||s.parcel||s.grab>.42||s.hold>.4||s.carry||s.write||s.serve!==undefined||s.bind>.8||military&&s.lunge>.12
      const palm=(side<0?'left':'right')+(carrying>.42?'Wide':grip?'Grip':'')
      const relax=grip?.06:.24+.12*swingOffset
      rot.multiply(new T.Quaternion().setFromAxisAngle(vec(1,0,0),relax))
      if(wrist)rot.slerp(wrist,carrying)
      if(s.medic&&s.tend){
        // Turn the palm toward the patient while keeping the fingers
        // on the forearm axis as the carer leans and reaches.
        const axis=handDirection.clone().negate()
        const back=vec(side*.32,1,0).multiplyScalar(side).projectOnPlane(axis).normalize()
        const thumb=back.clone().cross(axis)
        const moving=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(back,axis,thumb))
        rot.slerp(moving,s.tend)
        if(dressing){
          const pad=vec(-.037,-.078,0).applyQuaternion(rot).add(hand)
          part('gauze',identity,root.clone().multiply(transform(pad,[0,.17,0])))
        }
      }
      part(palm+accessory,identity,root.clone().multiply(transform(hand,rot)))
      wr.push(hand)
    }
    if(bind>.88)part('cord',0xb6a27b,root.clone().multiply(transform(wr[0].lerp(wr[1],.5),[1.03,0,0],vec(.103,.054,.067))))
  }
  return (list,t,camera,quality=1)=>{
    accents.clear()
    detailScale=quality
    for(const b of Object.values(bin))b.count=0
    contact.count=0
    for(const s of list)draw(s,s.clock??t,camera)
    contact.instanceMatrix.needsUpdate=true
    for(const b of Object.values(bin)){
      b.instanceMatrix.needsUpdate=true
      if(b.instanceColor)b.instanceColor.needsUpdate=true
      if(b.morphTexture&&b.count)b.morphTexture.needsUpdate=true
      const expression=b.geometry.attributes.expression
      if(expression&&b.count){
        expression.needsUpdate=true
        b.geometry.attributes.glance.needsUpdate=true
      }
    }
  }
}
