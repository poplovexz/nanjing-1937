import * as T from 'three'
import {p,atelier,small,sphere,cyl,mesh,tailoring} from './needle.js'
import {textile} from './surface.js'
import {headwear} from './uniform.js'
import {tau,ramp,randomSeries} from './score.js'
import heads from './heads.json'
import women from './women.json'
import atlas from './atlas.json'
import url from './portraits.webp?inline'

const lightHair=0x625b51,darkHair=0x201c19
const skin=new T.TextureLoader().load(url)
skin.anisotropy=4
skin.colorSpace=T.SRGBColorSpace
const styles={
  young:{},cap:{cap:true},old:{cap:true,age:'old'},worker:{age:'middleage'},
  woman:{female:true},elder:{female:true,age:'old'},matron:{female:true,age:'middleage'},
  nurse:{female:true,nurse:true},service:{gear:'helmet'},field:{gear:'field',age:'middleage'},
  veteran:{gear:'helmet',age:'middleage'},cover:{gear:'cover'}
}
export const headStyles=Object.keys(styles)
const toColor=hex=>new T.Color(hex)
function hair(k,s){
  const {female,nurse,age,gear,cap}=s
  const old=age==='old',cropped=!!(gear||cap)
  const base=old?lightHair:darkHair
  const rng=randomSeries(female?16:2)
  const root=(a,h)=>{
    const f=Math.cos(a),w=Math.sin(a)
    const center=.005+(female?-.009:0)
    const part=.008*Math.sin(2*a)+.004*Math.sin(5*a)
    const edge=-.004+.074*f+(female?-.005:0)+part
    const y=edge+(.128-edge)*Math.sin(h*1.569)
    const taper=Math.sqrt(Math.max(.0001,1-(Math.max(0,y-.022)/.106)**2))*(1-.24*ramp(-.015,-.077,y))
    const z=.003+(f>0?.108:.113)*taper*f
    const vol=cropped?-.003:.009*Math.sin(Math.PI*h)
    return [w*(.081*taper+vol)+center*h,y-(cropped?.012:0)*h,z+f*vol-.014*h+.02*ramp(-.04,-.089,y)]
  }
  const rows=12,columns=52,xyz=[],idx=[]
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
    const count=female?113:71
    for(let j=0;j<count;j++){
      const a=tau*(j+rng()*.39)/count
      const points=[]
      for(let n=0;n<8;n++){
        const h=n/7
        const curl=(female?.45:.78)*Math.sin(h*Math.PI*.76)
        const v=root(a+curl,h)
        if(n===0)v[1]+=rng()*.003-.002
        if(n===1)v[2]+=.001*rng()
        points.push(v)
      }
      k.line(points,.00024+rng()*.00124,old?rng()>.5?0x877e71:0x595349:rng()>.65?0x342920:0x171615)
    }
  }
  if(female){
    k.add(sphere,base,[0,-.018,-.091],[.069,.072,.041])
    k.add(sphere,base,[0,-.048,-.129],[.048,.044,.049])
    for(let i=0;i<12;i++){
      const a=i*tau/12
      k.line([[.073*Math.sin(a),.023+.058*Math.cos(a),-.055],
        [.051*Math.sin(a),-.022+.06*Math.cos(a),-.114],
        [.022*Math.sin(a),-.057+.027*Math.cos(a),-.159]],.0026,old?0x605b55:0x342d24)
    }
  }
  if(female&&!nurse&&!old){
    for(const side of [-1,1]){
      for(let i=0;i<9;i++){
        const begin=root(side*(.54+i*.069),.31)
        const tip=-.015+.006*rng()-.016*i/8
        k.line([begin,[side*(.04+.0023*i),.068,.079-.0017*i],[side*(.064+.0013*i),.035,.065-.002*i],
          [side*(.068+.0014*i),tip,.043+.005*rng()]],.0004+rng()*.00066,0x2e231f)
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
function eyes(k,raw,s){
  const old=s.age==='old'
  const depth=s.female&&!old?.0898:old?.0908:.0927
  for(const d of [-1,1]){
    const x=d*raw.eye
    const y=old?-.0021:-.0012
    k.add(sphere,0xab9887,[x,y,depth-.0141],[.0147,.0134,.01495])
    k.add(sphere,0x483326,[x,y+.00035,depth+.0008],[.00518,.00466,.00136])
    k.add(small,0x17120e,[x,y,depth+.00179],[.003,.003,.00067])
    k.add(small,0xfff5ee,[x-.00148,y+.00123,depth+.00256],[.00084,.00086,.00039])
  }
}
function complexion(k,s){
  const {female,age='young'}=s
  const raw=(female?women:heads)[age==='old'?'old':'young']
  const g=new T.BufferGeometry()
  const coords=raw.position.slice()
  const pixels=[]
  for(let i=0;i<raw.uv.length;i+=2){
    const a=raw.uv[i],b=raw.uv[i+1]
    const u=(a*atlas.w-atlas.left)/atlas.width
    const v=((1-b)*atlas.h-atlas.top)/atlas.height
    pixels.push((atlas.ages.indexOf(age)+u)/atlas.ages.length,1-((female?1:0)+v)/atlas.sexes.length,a?1:0)
    const j=i*1.5
    const jaw=ramp(-.029,-.1,coords[j+1])
    // Compress the flat edge of the neck into the pivot, keeping the chin free.
    const trim=ramp(-.078,-.14,coords[j+1])*ramp(.077,.048,coords[j+2])
    coords[j]*=1-.6*trim
    coords[j+2]=coords[j+2]*(1-trim)-.01*trim
    if(age==='middleage'){
      coords[j]*=1+.115*jaw
      coords[j+2]+=.004*jaw
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  g.setAttribute('portrait',new T.Float32BufferAttribute(pixels,3))
  g.setIndex(raw.indices)
  g.computeVertexNormals()
  k.add(g,(x,y,z)=>{
    const socket=Math.exp(-(((Math.abs(x)-raw.eye)/.021)**2+(y/.012)**2))
    const under=ramp(-.064,-.136,y)
    const scalp=ramp(.048,.066,y-z*(z<0?1.05:.14)+Math.pow(Math.abs(x)/.08,3)*.041)
    const base=toColor(age==='old'?0xad8568:female?0xca997e:0xbc8565)
    const shadow=s.gear?.32*ramp(-.046,.036,y):0
    return base.multiplyScalar((1-socket*.38-shadow-under*.23)*(.84+.16*ramp(-.02,.07,z)))
      .lerp(toColor(age==='old'?lightHair:darkHair),scalp)
  })
  eyes(k,raw,s)
}
export function makeHead(name){
  const style=styles[name]
  const k=atelier(true)
  complexion(k,style)
  hair(k,style)
  if(style.gear)headwear(k,style.gear)
  return k.close()
}

export function skinMaterial(){
  const mat=new T.MeshStandardMaterial({roughness:.74,vertexColors:true,side:T.DoubleSide})
  mat.customProgramCacheKey=()=> 'portraits-v1'
  mat.onBeforeCompile=prog=>{
    prog.uniforms.faces={value:skin}
    prog.uniforms.patina={value:textile()}
    prog.vertexShader='attribute vec3 portrait;attribute vec4 expression;attribute float glance;varying vec2 mood;varying vec3 tile;varying vec3 facePos;\n'+prog.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      tile=portrait;
      mood=expression.zw;
      facePos=position;
      float fx=abs(position.x);
      float eye=1.-smoothstep(.008,.019,abs(fx-.029));
      float eyelid=eye*(1.-smoothstep(.004,.014,abs(position.y)))*smoothstep(.074,.091,position.z);
      if(portrait.z>.5){
        float eyebrow=eye*(1.-smoothstep(.002,.018,abs(position.y-.014)))*smoothstep(.073,.086,position.z);
        transformed.y+=eyebrow*expression.z*(fx-.036)*.22;
        transformed.y-=eyelid*expression.x*(position.y+.003);
        transformed.x+=sign(position.x)*smoothstep(.021,.063,fx)*.004*expression.w;
        transformed.z+=eyelid*expression.x*.002;
        float lip=(1.-smoothstep(.01,.036,fx))*smoothstep(.061,.074,-position.y);
        transformed.y-=lip*expression.y*.006;
      }else if(eyelid>.1){
        transformed.z-=expression.x*.011*eye;
        transformed.x+=expression.w*.00044+glance*.00237;
        transformed.y+=glance*.00062;
      }
    `)
    prog.fragmentShader='uniform sampler2D faces,patina;varying vec2 mood;varying vec3 tile;varying vec3 facePos;\n'+prog.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 local=facePos.xy+vec2(facePos.z*.8,facePos.z*.413);
      vec2 patches=local*3.1+mood.y*.37;
      float dust=texture2D(patina,patches).r;
      float fleck=texture2D(patina,local*13.7).r;
      if(tile.z>.02){
        vec3 paint=texture2D(faces,tile.xy).rgb;
        vec3 chroma=paint/vec3(.65,.414,.29);
        float edge=smoothstep(.88,.999,tile.z);
        diffuseColor.rgb*=mix(vec3(1.),clamp(chroma,.073,1.56),edge);
        float x=abs(facePos.x),y=facePos.y,z=facePos.z;
        float grain=texture2D(patina,local*24.).r;
        float variation=sin(x*61.+mood.y)*.12+sin(y*88.+z*134.)*.066;
        float t=clamp((x-.009)/.044,0.,1.);
        float browLine=.012+.004*sin(t*2.96)+mood.y*.0016+.00069*sin(x*330.+y*469.);
        float shape=smoothstep(.009,.016,x)*(1.-smoothstep(.036,.055,x));
        float brow=shape*(1.-smoothstep(.0009,.0038,abs(y-browLine)+.0006*grain));
        float stubble=smoothstep(.039,.08,-y)*(1.-smoothstep(.09,.109,z))*max(0.,mood.x);
        float relief=smoothstep(.064,.089,z);
        float cheek=smoothstep(.021,.052,x)*smoothstep(.012,.032,-y);
        float ash=smoothstep(.52,.71,dust+fleck*.1)*smoothstep(.016,.031,-y);
        float fold=(1.-smoothstep(.001,.004,abs(x-.019+.26*(y+.042))))*smoothstep(.039,.051,-y)*(1.-smoothstep(.054,.068,-y));
        vec3 tint=mix(vec3(1.),vec3(.73,.76,.79),ash*(.6+.4*cheek));
        diffuseColor.rgb*=mix(vec3(1.),tint,edge);
        diffuseColor.rgb*=1.+edge*(.23*(grain-.5)+variation*.28-stubble*(.04+.36*grain)-relief*.12*fold);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.027,.016,.008),brow*relief*(.52+grain*.49));
        float socket=smoothstep(.013,.021,x)*(1.-smoothstep(.036,.049,x))*(1.-smoothstep(.0,.007,abs(y-.003)));
        diffuseColor.rgb*=1.-socket*relief*.21;
      }else if(facePos.y>.016){
        float worn=smoothstep(.029,.095,length(facePos.xz));
        float scratch=smoothstep(.62,.78,texture2D(patina,local*vec2(2.,18.)).r);
        diffuseColor.rgb*=1.+worn*((dust-.51)*.96+(fleck-.5)*.92+scratch*.44);
      }
    `)
  }
  return mat
}
