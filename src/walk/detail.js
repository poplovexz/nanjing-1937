import * as T from 'three'
import {randomSeries} from '../film/score.js'
import {city} from './terrain.js'

export function winterTree(k,x,z,h){
  const {between,beam,pick}=k
  const bark=pick([0x382f29,0x493f37,0x514138,0x52443a])
  const extend=(origin,azimuth,rise,reach,thickness,count)=>{
    const [x0,y0,z0]=origin
    const axis=reach*Math.cos(rise)
    const q=[x0+Math.cos(azimuth)*axis,y0+reach*Math.sin(rise),z0+Math.sin(azimuth)*axis]
    beam(bark,origin,q,thickness)
    if(!count)return
    for(const sign of [-1,1]){
      extend(q,azimuth+between(.29,1.46)*sign,Math.min(1.52,Math.max(.021,rise+between(-.57,.37))),
        reach*between(.47,.82),thickness*between(.44,.76),count-1)
    }
  }
  const m=[x+between(-.24,.24),h*.32,z]
  beam(bark,[x,0,z],m,h*.023)
  for(let i=0;i<5;i++)extend(m,i*1.26,between(.61,1.47),h*between(.163,.342),h*.0128,4)
}
export function streetWear(k){
  const {box,panel,beam,between,pick}=k
  for(const [x,z,sign] of [[-4.4,88,1],[4.61,98,-1],[-4.87,64,1],[4.6,57,-1],[-4.9,-34,1],[4.6,6,-1]]){
    for(let j=0;j<5;j++){
      const w=between(.36,.76),d=between(.37,.62)
      const a=between(-.45,.44)
      k.pivot([x+between(-.68,.68),.082+Math.floor(j/3)*.485,z+(j%3)*.75],a,()=>{
        panel('wood',[0,.234,0],[w,.46,d])
        for(const s of [-1,1]){
          box(0x382e29,[w*.341*s,.23,0],[.053,.476,d+.015])
          box(0x231e1c,[0,.337,s*d*.504],[.124,.047,.013])
        }
      })
    }
    for(let j=0;j<24;j++){
      const ox=x+sign*between(.11,2.7),oz=z+between(-1.46,2.3)
      box(pick([0xc0aa86,0xb7a889,0x9a886b]),[ox,.027,oz],[.132,.004,between(.11,.21)],[between(-.14,.14),between(0,6.2),0])
    }
    for(let j=0;j<4;j++){
      beam(0x422d24,[x,.16,z-.1],[x+sign*between(.7,2.32),.116,z-between(.1,1.1)],between(.047,.092),true)
    }
  }
}
export function driftingAsh(scene,origins){
  const rng=randomSeries(city.seed)
  const pos=[],color=[]
  const coal=new T.Color()
  for(const [x,z] of origins){
    for(let j=0;j<43;j++){
      pos.push(x+rng()*4-2,rng()*9,z+rng()*5-2.5)
      coal.set(j%11===0?0xf08e3e:j%3===0?0xa69276:0x5d5348)
      color.push(...coal.toArray())
    }
  }
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  mesh.setAttribute('color',new T.Float32BufferAttribute(color,3))
  const material=new T.PointsMaterial({size:.028,transparent:true,opacity:.63,vertexColors:true,depthWrite:false})
  const elapsed={value:0}
  material.onBeforeCompile=p=>{
    p.uniforms.tick=elapsed
    p.vertexShader='uniform float tick;\n'+p.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float life=mod(position.y+tick*(.39+.12*cos(position.z*12.)),9.);
      transformed.y=life;
      transformed.x+=life*.48+sin(position.y*9.+life*1.8)*.62;
      transformed.z+=.39*cos(2.3*life-position.x);
    `)
  }
  scene.add(new T.Points(mesh,material))
  return t=>elapsed.value=t
}
