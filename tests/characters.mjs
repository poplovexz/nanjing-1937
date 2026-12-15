import assert from 'node:assert/strict'
import {viewpoints} from '../src/walk/viewpoints.js'
import {open} from '../scripts/film/chrome.mjs'
import {mkdir} from 'node:fs/promises'
import sharp from 'sharp'
const directory=process.env.OUTPUT_DIR??'output/qa/people'
await mkdir(directory,{recursive:true})
const views={
  line:[[0,1,2,3],0,3.14,.91],reverse:[[0,1,4,7],2.8,3.14,.91],
  portrait:[[0,1],-.39,1.04,1.48],people:[[2,3],.32,1.01,1.47],
  assist:[[8,9],-.61,2.55,1.04,.32],turn:[[8,9],2.49,2.5,1.05,.68],
  close:[[0],.23,.51,1.585],profile:[[4],-1.3,.85,1.546],old:[[5,6],-.21,1.02,1.5]
}
const {page,browser}=await open(1280,'tests/cast-lab.html')
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,280))})
try{
  await page.waitForFunction(()=>window.showCast)
  await page.waitForLoadState('networkidle')
  for(const [name,view] of Object.entries(views)){
    const triangles=await page.evaluate(v=>window.showCast(...v),view)
    assert(triangles>0)
    const shot=await page.screenshot()
    await sharp(shot).jpeg({quality:96}).toFile(directory+'/'+name+'.jpg')
    console.log(name,triangles)
  }
  const url=new URL('/',page.url())
  url.searchParams.set('view',viewpoints[0].id)
  await page.goto(url.href)
  await page.waitForSelector('#loader[hidden]',{state:'attached'})
  const screen=page.locator('#walk')
  for(const [i,v] of viewpoints.entries()){
    if(i===1)await page.keyboard.press('c')
    if(i>1){
      await page.locator('#map').click()
      await page.locator('[data-view="'+v.id+'"]').click()
    }
    assert(await screen.locator('#direction').isVisible())
    assert.equal(await screen.locator('#play').getAttribute('aria-label'),'播放')
    assert.equal(await screen.locator('#timebar').inputValue(),String(v.time))
    await page.screenshot({path:directory+'/'+v.id+'-ui.jpg',quality:95})
  }
  await page.keyboard.press('Space')
  await page.waitForFunction(t=>Number(document.querySelector('#timebar').value)>t,viewpoints.at(-1).time)
  await page.locator('#mode').click()
  assert(await page.locator('#direction').isHidden())
  assert.deepEqual(errors,[])
  console.log('close-up links, key, map, pause, playback and return ok')
}finally{await browser.close()}
