import './garments.mjs'
import assert from 'node:assert/strict'
import './ward.mjs'
import './landmarks.mjs'
import {readFile} from 'node:fs/promises'
import sharp from 'sharp'
import {beds,linen,pillow,quilt} from '../src/bedding.js'
import {saplings} from '../src/winter.js'
import {shoreBeat,response} from '../src/film/echo.js'
import {soundCues} from '../src/film/score.js'
import {streetBeats,eventAir,routeBeats} from '../src/walk/beats.js'
import {scenes,syncGuided} from '../src/walk/incidents.js'
import {sideActors} from '../src/walk/sidestreets.js'
import {bank} from '../src/film/blocking.js'
import {viewpoints} from '../src/walk/viewpoints.js'
import {storyAt} from '../src/walk/route.js'

function geometry(g){
  for(const attribute of Object.values(g.attributes))assert(attribute.array.every(Number.isFinite))
  for(const index of g.index.array)assert(index<g.attributes.position.count)
  g.computeBoundingBox()
  assert(g.boundingBox.max.y>g.boundingBox.min.y)
}
for(const factory of Object.values(saplings)){
  const a=factory()
  geometry(a)
  assert.deepEqual(a.attributes.position.array,factory().attributes.position.array)
}
for(const spec of Object.values(linen)){
  const cushion=pillow(spec)
  geometry(cushion)
  for(const {id} of beds){
    const sheet=quilt(spec,id)
    geometry(sheet)
    assert(sheet.boundingBox.max.z<cushion.boundingBox.min.z)
    assert.equal(sheet.morphLift.length,sheet.attributes.position.array.length)
    assert(sheet.morphLift.every(n=>Number.isFinite(n)&&Math.abs(n)<.01))
    assert(sheet.morphLift.some(n=>n>0))
  }
}
const pose=(t,location)=>{
  const clock=new Map()
  syncGuided(clock,t)
  return sideActors(clock,location,false)
}
for(const t of routeBeats){
  const location=scenes.find(s=>s.main&&streetBeats[s.kind]?.some(m=>Math.abs(s.at+m-s.lead-t)<.001))
  const before=pose(t-.03,location),during=pose(t+.02,location)
  assert(!before.some(p=>p.beat?.glow))
  assert(during.some(p=>p.military&&p.beat?.glow>.8))
  assert(during.every(p=>p.military||!p.beat))
  assert.deepEqual(during,pose(t+.02,location))
  assert((await readFile('public/walk/'+eventAir(location.kind))).length>0)
}
for(const t of soundCues){
  const actors=bank(t+.016)
  assert(actors.some(p=>p.military&&p.beat?.glow>.8))
  assert(actors.every(p=>p.military||!p.beat))
}
assert.equal(response(-1,soundCues),undefined)
assert.equal(shoreBeat(soundCues.at(-1)+5,0),undefined)
for(const [id,chapter] of [['ward','hospital'],['face','hospital'],['transfer','hospital'],['quay','river']]){
  assert.equal(storyAt(viewpoints.find(v=>v.id===id).time).id,chapter)
}
const atlas=await sharp('src/film/identities.webp').metadata()
assert.equal(atlas.width/atlas.height,1.5)
console.log(beds.length,'beds,',Object.keys(saplings).length,'trees,',routeBeats.length,'street and',soundCues.length,'shore cues passed')
