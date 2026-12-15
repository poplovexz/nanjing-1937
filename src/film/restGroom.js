import * as T from 'three'
import {mesh} from './needle.js'
import {ramp,randomSeries,mix,tau} from './score.js'

// Profiles in mm, travelling from the centre part past the temple,
// over the ear and round to the nape. Roots lie just inside the skull.
const arc=[
  [0,61,81],[14,64,79],[28,60,77],[40,55,71],[47,48,67],
  [54,40,57],[59,32,50],[61,23,42],[63,11,37],[64,-4,32],
  [65,5,25],[65,13,17],[65,16,7],[66,13,-6],[66,6,-17],
  [63,-13,-26],[57,-40,-31],[47,-47,-42],[33,-51,-50],[15,-53,-54],[0,-54,-55]
]
const grooming={
  matron:{height:.121,lift:.011,sweep:.24,seed:17,gray:.033},
  woman:{height:.118,lift:.01,sweep:-.18,seed:31,gray:.001},
  worker:{height:.114,lift:.005,sweep:.075,seed:25,gray:.096},
  young:{height:.117,lift:.007,sweep:-.23,seed:39,gray:.001},
  elder:{height:.111,lift:.006,sweep:.11,seed:61,gray:.62}
}
const density={near:{rings:25,sectors:158,bundles:208,loose:325,steps:14},
  far:{rings:13,sectors:88,bundles:46,loose:55,steps:8}}
const curve=new T.CatmullRomCurve3(arc.map(p=>new T.Vector3(...p).multiplyScalar(.001)))
const charcoal=new T.Color(0x211b19),silver=new T.Color(0x847a70)
const clamp=T.MathUtils.clamp
function scalp(name,style){
  const {height,lift,sweep}=grooming[name]
  const wide=style.female?1.02:1.072
  const long=style.female?1:1.06
  function strand(a,t,extra=0){
    const f=Math.cos(a),side=Math.sin(a)
    const edge=curve.getPoint(clamp(Math.acos(clamp(f,-1,1))/Math.PI,0,1))
    edge.x*=Math.sign(side)*wide
    edge.z*=long
    edge.z+=.0043*ramp(.1,.94,f)
    const ripple=Math.sin(17*a+Math.sin(a*29))+.52*Math.cos(51*a)+.28*Math.sin(98*a)
    edge.y+=.0018*ripple-.004*Math.sin(2*a)-.0019*Math.cos(7*a)
    edge.y-=.007*ramp(.12,.65,f)+.0038*Math.sin(3*a)
    if(!style.female)edge.y+=.005+.008*Math.exp(-(((Math.abs(a)-.77)/.29)**2))
    const theta=a+sweep*Math.sin(Math.PI*t*.91)+.024*Math.sin(8*a+5*t)*Math.sin(Math.PI*t)
    const curl=Math.sin(t*Math.PI)
    const latitude=mix(Math.asin(edge.y/height),Math.PI*.5,t)
    const crown=Math.max(.0001,Math.cos(latitude))
    const radial=Math.sin(latitude)
    const tuft=(.0019*Math.sin(a*21+3*t)+.00084*Math.sin(a*57+4*t)+.00039*ripple)
    const volume=(lift+tuft)*curl+extra
    const x=(.076*wide*crown+volume)*Math.sin(theta)+sweep*.031*t
    const z=(.105*long*crown+volume*.51)*Math.cos(theta)-.022*t
    const y=height*radial+extra*radial
    const settle=ramp(0,.13,t)
    const crownBlend=ramp(.045,.47,t)
    edge.x+=Math.sin(theta)*(.005*settle+extra)
    edge.z+=f*(.0068*settle+extra)-.068*t*Math.max(f,0)
    edge.y=y
    // Blend toward each lock's trajectory as it recedes from the hairline.
    return edge.lerp(new T.Vector3(x,y,z),crownBlend)
  }
  return strand
}

export function groom(k,name,style,near){
  const {rings,sectors,bundles,loose,steps}=near?density.near:density.far
  const {seed,gray}=grooming[name],rng=randomSeries(seed)
  const point=scalp(name,style)
  const base=charcoal.clone().lerp(silver,gray*.74)
  const cap=[],idx=[],growth=[]
  // Close the volume under the swept-back hair where it meets the pillow.
  const back=new T.SphereGeometry(1,50,32)
  k.add(back,base,[0,-.009,-.053],[.068,.08,.055])
  k.add(back,base,[0,-.048,-.062],[.056,.043,.037])
  for(let i=0;i<=rings;i++){
    for(let j=0;j<sectors;j++){
      const a=tau*(j/sectors-.5)
      cap.push(...point(a,i/rings).toArray())
      growth.push(i/rings,a,-1)
      if(!i)continue
      const p=(i-1)*sectors+j,q=(i-1)*sectors+(j+1)%sectors
      idx.push(p,q,p+sectors,q,q+sectors,p+sectors)
    }
  }
  const shell=mesh(cap,idx)
  shell.setAttribute('portrait',new T.Float32BufferAttribute(growth,3))
  k.add(shell,(x,y,z)=>base.clone().multiplyScalar(1.18+.27*Math.sin(219*x+44*z)+1.3*y))
  const locks=[],tri=[],rgb=[]
  for(let i=0;i<bundles+loose;i++){
    const taper=i>=bundles
    const count=taper?loose:bundles
    const a=tau*(((taper?i-bundles:i)+rng()*.92)/count-.5)
    const sway=.012+rng()*.054
    const fly=taper&&rng()<.41
    const first=taper?-.038*rng():.084+.038*rng()
    const reach=taper?.083+rng()*.47:.55+rng()*.46
    const width=taper?.0007+rng()*.00175:.007+rng()*.026
    const shade=charcoal.clone().lerp(silver,rng()<gray?(taper?.42:gray*.57)*(.7+.52*rng()):0)
    const gain=(.55+rng()*1.53)*(taper?1.43:1.18)
    const lift=(fly?.0038:.00125)*(1+rng()*.65)
    for(let j=0;j<=steps;j++){
      const u=j/steps,t=first+reach*u
      const envelope=Math.sin(u*Math.PI)**.65
      const angle=a+sway*Math.sin(t*5+i)*envelope
      const raised=lift*envelope+.00036
      for(const d of [-1,1]){
        const v=point(angle+d*width*envelope,t,raised)
        const p=locks.length/3
        locks.push(...v.toArray())
        rgb.push(shade.clone().multiplyScalar(gain*(d<0?.65:1.17)))
        if(j&&d>0)tri.push(p-3,p-2,p-1,p-2,p,p-1)
      }
    }
  }
  let index=0
  k.add(mesh(locks,tri),()=>rgb[index++])
}
