import {mkdir} from 'node:fs/promises'
import {open} from '../scripts/film/chrome.mjs'
import {scenes,advanceStreets,syncGuided,incidentConfig} from '../src/walk/incidents.js'
import {sideActors} from '../src/walk/sidestreets.js'
import voices from '../src/walk/side.json' with {type:'json'}
import lengths from '../src/walk/timing.json' with {type:'json'}
import {path} from '../src/walk/route.js'
import {strict as assert} from 'node:assert'
import sharp from 'sharp'
await mkdir('output/qa/walk',{recursive:true})
const clock=new Map()
const spawn=path(0)
syncGuided(clock,0)
const first=Array.from(clock.keys())
for(const kind of ['raid','sack','arson'])assert(first.some(s=>s.kind===kind))
advanceStreets(clock,spawn,2)
advanceStreets(clock,scenes.find(s=>!s.main),2)
for(const s of first)assert.equal(clock.get(s),s.lead+4)
for(const s of scenes)assert(voices[s.kind].length===lengths[s.kind].length)
for(let t=0;t<incidentConfig.duration;t+=.25){
 const all=sideActors(new Map(scenes.map(s=>[s,t])),spawn,true)
 assert(all.every(p=>Number.isFinite(p.x+p.z+p.yaw)))
}
const {page,browser}=await open(1280,'tests/walk-lab.html')
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
try{
 await page.waitForFunction(()=>window.sideViews)
 const hits=await page.evaluate(()=>window.check())
 assert.deepEqual(hits,[],'Blocked position on guided route')
 const views=await page.evaluate(()=>window.sideViews())
 const blocked=views.filter(v=>v.blocked)
 console.log(views.length,'street viewpoints, obstructed',blocked)
 const times={arson:[2.5,7.6],sack:[1.6,6.3],rob:[1.91,4.39],raid:[2.44,5.12],roundup:[4,8],attack:[3.8],flight:[4],search:[5]}
 for(const [kind,ticks] of Object.entries(times)){
   for(const t of ticks){
     const at=await page.evaluate(([kind,t])=>window.inspectStreet(kind,t),[kind,t])
     assert.equal(at,t)
     const image=await page.screenshot({type:'jpeg',quality:93})
     await sharp(image).resize(960).toFile('output/qa/walk/'+kind+t+'.jpg')
   }
 }
 assert.deepEqual(errors,[])
 assert.deepEqual(blocked,[])
 console.log('street animation and placement checks passed')
}finally{await browser.close()}
