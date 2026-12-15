import {open} from '../scripts/film/chrome.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {viewpoints} from '../src/walk/viewpoints.js'

const home=resolve(process.env.OUTPUT_DIR??'output')
const directory=resolve(home,'qa',process.env.WARD_VIEW??'ward')
const asset=pathToFileURL(resolve(home,'南京1937-沿街见证.html'))
const view=viewpoints.find(v=>v.id===(process.env.WARD_VIEW??'face'))
assert(view?.orbit)
asset.searchParams.set('view',view.id)
const {page,browser}=await open(1280,asset.href)
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
const viewport={width:1035,height:870}
async function capture(name){
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  const img=await page.screenshot({type:'jpeg',quality:96,path:resolve(directory,name+'.jpg')})
  return sharp(img).resize(96,80).greyscale().raw().toBuffer()
}
function different(a,b){
  const distance=a.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0)/a.length
  assert(distance>4,'View did not move')
}
try{
  await mkdir(directory,{recursive:true})
  await page.setViewportSize(viewport)
  await page.waitForSelector('#loader[hidden]',{state:'attached'})
  await page.waitForLoadState('networkidle')
  const timeline=page.locator('#timebar')
  assert.equal(await timeline.inputValue(),String(view.time))
  const start=await capture('face')
  // The face must already be textured before the first pointer event.
  const centre=await sharp(resolve(directory,'face.jpg')).extract({
    left:Math.floor(viewport.width*.42),top:Math.floor(viewport.height*.31),
    width:Math.floor(viewport.width*.17),height:Math.floor(viewport.height*.19)
  }).raw().toBuffer()
  const reds=centre.filter((_,i)=>i%3===0)
  const red=reds.reduce((sum,x)=>sum+x,0)/reds.length
  assert(red>75,'Missing texture on paused first frame')
  console.log(view.id,'first frame mean red channel',red.toFixed(1))
  const x=viewport.width/2,y=viewport.height/2
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x*.5,y+viewport.height*.16,{steps:7})
  await page.mouse.up()
  const side=await capture('turn')
  different(start,side)
  await page.mouse.wheel(0,-330)
  const enlarged=await capture('enlarged')
  different(side,enlarged)
  await page.keyboard.down('w')
  await page.waitForTimeout(260)
  await page.keyboard.up('w')
  different(enlarged,await capture('walk'))
  assert.equal(await timeline.inputValue(),String(view.time))
  await page.keyboard.press('Space')
  await page.waitForFunction(t=>Number(document.querySelector('#timebar').value)>t+1,view.time)
  assert.deepEqual(errors,[])
  console.log('Direct ward link, drag, zoom, walking, pause and playback OK')
}finally{await browser.close()}
