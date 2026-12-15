import assert from 'node:assert/strict'
import {chapters,idsFor} from '../src/chapters.js'
import {records} from '../src/sources.js'
import {makeModel} from '../src/models.js'
import {qinhuai} from '../src/landmarks/qinhuai.js'
import {suiyuan} from '../src/landmarks/suiyuan.js'
import {inTemple,onCampus} from '../src/walk/districts.js'
import {scenes,sideStreet,vantage} from '../src/walk/incidents.js'
import {storyAt,path,lines} from '../src/walk/route.js'
import {viewpoints} from '../src/walk/viewpoints.js'

const gallery=[
  {id:'street',region:inTemple,place:'夫子庙',views:['fuzimiao','qinhuai'],evidence:['templePlan','timberArch','pond']},
  {id:'college',region:onCampus,place:'金陵女子文理学院',views:['suiyuan'],evidence:['campusPhoto','campusPlan','campusWalk']}
]
for(const {id,region,place,views,evidence} of gallery){
  const chapter=chapters.find(c=>c.id===id)
  const keys=idsFor(chapter)
  assert(evidence.every(key=>keys.includes(key)&&new URL(records[key].url).protocol==='https:'))
  const {model}=makeModel(chapter)
  assert(model.children.some(m=>m.name.startsWith('tileRoof')))
  for(const child of model.children){
    assert(child.instanceMatrix.array.every(Number.isFinite))
    for(const attribute of Object.values(child.geometry.attributes))assert(attribute.array.every(Number.isFinite))
  }
  for(const key of views){
    const v=viewpoints.find(entry=>entry.id===key)
    assert(v.landmark&&region(v.x,v.z))
    assert.equal(storyAt(v.time).id,id)
    assert.equal(sideStreet(v.x,v.z),undefined)
  }
  const line=lines.find(l=>l.id===id&&l.words.includes(place))
  const frame=path(line.time+line.length*.5)
  if(id==='street'){
    assert(region(frame.x,frame.z))
    assert(Math.abs(frame.x-qinhuai.bridge)<qinhuai.span/2)
  }else assert(frame.yaw<0,'Approach the campus looking west')
  for(const scene of scenes.filter(s=>!s.main)){
    const eye=vantage(scene)
    assert(!region(scene.x,scene.z)&&!region(eye.x,eye.z),scene.id+' overlaps '+id)
  }
}
const q=qinhuai
assert(q.hall<q.gate&&q.gate<q.arch&&q.arch<q.bank&&q.bank<q.opposite)
assert(q.west<q.bridge&&q.bridge<q.axis&&q.axis<q.east)
const {main,centre,wings,lawn}=suiyuan
assert(main.z<lawn.z&&main.eave<centre.eave)
assert(wings.offset-wings.depth/2>lawn.width/2)
console.log('Temple, river and campus geometry, narration, entry points and sources OK')
