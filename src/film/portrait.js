import * as T from 'three'
import {atelier,small,sphere,cyl,mesh,tailoring} from './needle.js'
import {repose} from './rest.js'
import {likeness} from './likeness.js'
export {skinMaterial} from './skin.js'
import {headwear} from './uniform.js'
import {tau,ramp,randomSeries} from './score.js'
import heads from './heads.json'
import women from './women.json'
import atlas from './atlas.json'
const lightHair=0x625b51,darkHair=0x201c19
const styles={
  young:{face:'young'},cap:{face:'broad',cap:true},old:{face:'elder',cap:true,age:'old'},
  worker:{face:'worker',age:'middleage'},woman:{face:'woman',female:true},
  elder:{face:'senior',female:true,age:'old'},matron:{face:'matron',female:true,age:'middleage'},
  nurse:{face:'woman',female:true,nurse:true},service:{face:'stern',gear:'helmet'},
  field:{face:'worker',gear:'field',age:'middleage'},veteran:{face:'broad',gear:'helmet',age:'middleage'},
  cover:{face:'young',gear:'cover'}
}
export const headStyles=Object.keys(styles)
const toColor=hex=>new T.Color(hex)
function hair(k,s){
  const {female,nurse,age,gear,cap,reclining}=s
  const old=age==='old',cropped=!!(gear||cap)
  const base=old?lightHair:darkHair
  const rng=randomSeries(female?16:2)
  const root=(a,h)=>{
    const f=Math.cos(a),w=Math.sin(a)
    const center=.005+(female?-.009:0)
    const part=female?.005*Math.sin(2*a)+.004*Math.sin(5*a):.003*Math.cos(6*a)+.002*Math.sin(5*a)
    const edge=-.004+.074*f+(female?-.006:0)+part-.0019*Math.sin(13*a+Math.sin(7*a))**6-.012*Math.exp(-(((f-.38)/.09)**2))
    const y=edge+((female?.127:.115)-edge)*Math.sin(h*1.569)
    const taper=Math.sqrt(Math.max(.0001,1-(Math.max(0,y-.022)/(female?.105:.093))**2))*(1-.24*ramp(-.015,-.077,y))
    const z=.003+(f>0?.108:.113)*taper*f
    const vol=cropped?-.003:(female?.011:.005)*Math.sin(Math.PI*h)
    return [w*(.081*taper+vol)+center*h,y-(cropped?.012:0)*h,z+f*vol-.014*h+(reclining?.005:.02)*ramp(-.04,-.089,y)]
  }
  const rows=14,columns=90,xyz=[],idx=[]
  for(let i=0;i<=rows;i++)for(let j=0;j<columns;j++){
    const a=tau*j/columns
    xyz.push(...root(a,i/rows))
    if(i>0){
      const m=(i-1)*columns+j,n=(i-1)*columns+(j+1)%columns
      idx.push(m,n,m+columns,n,n+columns,m+columns)
    }
  }
  k.add(mesh(xyz,idx),(x,y,z)=>toColor(base).multiplyScalar(.85+.14*Math.sin(x*536+z*8)+y*2))
  if(!cropped){
    const count=female?340:298,steps=11
    const vertices=[],triangles=[],tone=[]
    for(let j=0;j<count;j++){
      const a=tau*(j+rng()*.84)/count
      const spin=(female?.59:.37)+.12*rng()
      const stray=rng()<.36
      const offset=rng()*(stray?.18:.025)-(reclining?.042:.021)
      const length=stray?.16+rng()*.43:.87
      const spread=.003+rng()*(stray?.006:.017)
      const shade=(old?1.22:.83)*(.53+rng()*1.28)
      for(let n=0;n<=steps;n++){
        const t=n/steps,h=offset+length*t
        const curl=spin*Math.sin(h*Math.PI*.76)+Math.sin(h*6.3+a*12)*.036
        const width=spread*Math.sin(Math.PI*t)**.66
        for(const side of [-1,1]){
          const angle=a+curl+side*width
          const v=root(angle,h)
          const lift=(stray?.0035:.0017)*Math.sin(t*Math.PI)
          v[0]+=Math.sin(angle)*lift
          v[2]+=Math.cos(angle)*lift
          v[1]+=lift
          const index=vertices.length/3
          vertices.push(...v)
          tone.push(shade*(side<0?.69:1.15))
          if(n&&side>0)triangles.push(index-3,index-2,index-1,index-2,index,index-1)
        }
      }
    }
    let strand=0
    k.add(mesh(vertices,triangles),()=>toColor(base).multiplyScalar(tone[strand++]))
  }
  if(reclining){
    // Turn the hair shell back into the scalp at the temple and nape.
    const rim=[],edge=[]
    const nape=new T.SphereGeometry(1,32,22)
    k.add(nape,base,[0,-.03,-.064],[.069,.053,.046])
    for(let i=0;i<columns;i++){
      const base=root(tau*i/columns,0)
      rim.push(...base,base[0]*.74,base[1]+.014,base[2]*.69)
      const a=2*i,b=2*((i+1)%columns)
      edge.push(a,a+1,b,b,a+1,b+1)
    }
    k.add(mesh(rim,edge),base)
  }
  if(female&&!reclining){
    k.add(sphere,base,[0,-.018,-.091],[.069,.072,.041])
    k.add(sphere,base,[0,-.048,-.129],[.048,.044,.049])
    for(let i=0;i<12;i++){
      const a=i*tau/12
      k.line([[.073*Math.sin(a),.023+.058*Math.cos(a),-.055],
        [.051*Math.sin(a),-.022+.06*Math.cos(a),-.114],
        [.022*Math.sin(a),-.057+.027*Math.cos(a),-.159]],.0026,old?0x605b55:0x342d24)
    }
  }
  if(female&&!nurse&&!old&&!reclining){
    for(const side of [-1,1]){
      for(let i=0;i<13;i++){
        const begin=root(side*(.54+i*.069),.31)
        const tip=-.011+.021*rng()-.012*i/12
        k.line([begin,[side*(.04+.0023*i),.068,.079-.0017*i],[side*(.064+.0013*i),.035,.065-.002*i],
          [side*(.067+.001*i),tip,.049+.01*rng()]],.00012+rng()*.00045,0x2e231f)
      }
    }
  }
  if(nurse){
    k.add(cyl,0xeee8d7,[0,.101,-.013],[.106,.064,.12],[-.17,0,0])
    k.round(0xf2eee5,[0,.103,.076],[.198,.077,.015],.005,[-.26,0,0])
  }
  if(cap){
    k.add(tailoring([[.025,.089,.118],[.05,.096,.125],[.096,.086,.111],[.126,.049,.073],[.136,0,0]],.013),0x333130)
    k.add(cyl,0x212023,[0,.041,-.002],[.098,.032,.128])
    k.add(small,0x272422,[0,.136,-.008],[.011,.008,.012])
  }
}
const eyeball=new T.SphereGeometry(1,22,16)
function eyes(k,raw,shape){
  for(const d of [-1,1]){
    const x=d*raw.eye
    const g=k.add(eyeball,0xffffff,[x,shape.eyeY,shape.depth-.0144],[.0152,.0139,.01499])
    const {position,likeness}=g.attributes
    for(let i=0;i<position.count;i++)likeness.setXYZ(i,position.getX(i)-x,position.getY(i)-shape.eyeY,-1)
  }
}
function complexion(k,s){
  const {female,age='young'}=s
  const raw=(female?women:heads)[age==='old'?'old':'young']
  const g=new T.BufferGeometry()
  const coords=raw.position.slice()
  const pixels=[],uv=[]
  const shape=likeness(s,raw)
  for(let i=0;i<raw.uv.length;i+=2){
    const a=raw.uv[i],b=raw.uv[i+1]
    const u=(a*atlas.w-atlas.left)/atlas.width
    const v=((1-b)*atlas.h-atlas.top)/atlas.height
    pixels.push((atlas.ages.indexOf(age)+u)/atlas.ages.length,1-((female?1:0)+v)/atlas.sexes.length,a?1:0)
    const j=i*1.5
    uv.push(...shape.sample(coords[j],coords[j+1],coords[j+2]))
    const jaw=ramp(-.029,-.1,coords[j+1])
    // Compress the flat edge of the neck into the pivot, keeping the chin free.
    const trim=s.reclining?0:ramp(-.078,-.14,coords[j+1])*ramp(.077,.048,coords[j+2])
    coords[j]*=1-.6*trim
    coords[j+2]=coords[j+2]*(1-trim)-.01*trim
    coords[j]*=1+(shape.jaw-1)*jaw
    coords[j+1]*=1-(female?.012:.045)*jaw
    coords[j+2]+=(shape.jaw-1)*.034*jaw
    if(s.reclining){
      const [x,y,z]=repose(coords[j],coords[j+1],coords[j+2],raw.eye,shape)
      coords[j]=x
      coords[j+1]=y
      coords[j+2]=z
      if(!a)pixels.fill(0,pixels.length-3)
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  g.setAttribute('portrait',new T.Float32BufferAttribute(pixels,3))
  g.setAttribute('likeness',new T.Float32BufferAttribute(uv,3))
  g.setIndex(raw.indices)
  g.computeVertexNormals()
  k.add(g,(x,y,z)=>{
    const socket=Math.exp(-(((Math.abs(x)-raw.eye)/.021)**2+(y/.012)**2))
    const under=ramp(-.064,-.136,y)
    const scalp=ramp(.048,.066,y-z*(z<0?1.05:.14)+Math.pow(Math.abs(x)/.08,3)*.041)
    const base=toColor(age==='old'?0xa0846e:female?0xc3977e:0xb48970)
    const shadow=s.gear?.32*ramp(-.046,.036,y):0
    return base.multiplyScalar((1-socket*.17-shadow-under*.23)*(.84+.16*ramp(-.02,.07,z)))
      .lerp(toColor(age==='old'?lightHair:darkHair),scalp)
  })
  if(!s.reclining)eyes(k,raw,shape)
  else{
    const shade=0x53362c
    for(const d of [-1,1])k.add(eyeball,shade,[d*raw.eye,-.003,shape.depth-.013],[.016,.009,.012])
    k.add(eyeball,shade,[0,female?-.064:-.074,.07],[.03,.01,.012])
  }
}
export function makeHead(name,{reclining=false}={}){
  const style={...styles[name],reclining}
  const k=atelier(true)
  complexion(k,style)
  hair(k,style)
  if(style.gear)headwear(k,style.gear)
  return k.close()
}
