import {open,url} from '../scripts/film/chrome.mjs'
import {mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import chapters from '../src/witness/chapters.json' with {type:'json'}
import timings from '../src/witness/timing.json' with {type:'json'}
import {sources} from '../src/witness/archive.js'
import {settings} from '../src/config.js'
const qa=resolve('output/witness')
await mkdir(qa,{recursive:true})
const file=process.argv.includes('--live')?new URL(url):pathToFileURL(resolve(process.env.OUTPUT_DIR??'output','南京1937-沿街见证.html'))
file.searchParams.set('witness','lijixiang')
const {page,browser}=await open(1280,file)
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,220))})
const box=page.locator('#witness')
const click=name=>box.locator('[data-action="'+name+'"]').click({timeout:6000})
const time=box.locator('.w-time')
const seek=async s=>{
  await time.evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input'))},s)
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
}
const shot=async name=>{
  const image=await page.screenshot({type:'jpeg',quality:88,path:resolve(qa,name+'.jpg')})
  const stats=await sharp(image).stats()
  assert(stats.channels[1].stdev>10)
}
try{
  await box.waitFor({state:'visible',timeout:30000})
  assert.equal(await box.locator('.w-copy h2').textContent(),chapters.find(c=>c.id==='lijixiang').title)
  await click('play')
  await page.waitForFunction(t=>Number(document.querySelector('.w-time').value)>t,timings[1].cues[0])
  await click('play')
  for(const [i,c] of chapters.entries()){
    const row=timings[i]
    assert.equal(c.id,row.id)
    assert.equal(c.lines.length,row.cues.length)
    assert.equal(row.start,timings[i-1]?.end??0)
    assert(row.cues.every((t,j)=>t>(row.cues[j-1]??row.start)&&t<row.end))
    assert(c.sources.every(s=>sources[s]?.[1].startsWith('https://')))
    await box.locator('[data-part="'+c.id+'"]').click()
    await seek(row.start)
    await shot(c.id)
    const at=Math.floor(c.lines.length/2)
    await seek(row.cues[at]+.2)
    assert.equal(await box.locator('.w-copy p').textContent(),c.lines[at])
    await shot(c.id+'-mid')
    await click('sources')
    assert.equal(await box.locator('.w-read a').count(),c.sources.length)
    await click('dismiss')
    await seek(row.end-.5)
    await shot(c.id+'-end')
    console.log(c.id,'ok')
  }
  await page.setViewportSize({width:390,height:844})
  await seek(timings[2].start)
  await shot('mobile')
  await page.keyboard.down('w')
  await box.locator('button[data-action="reset"]').waitFor({state:'visible'})
  await page.waitForSelector('#witness.free-look')
  await page.keyboard.up('w')
  await click('reset')
  await page.waitForSelector('#witness.free-look',{state:'detached'})
  await seek(timings[3].start)
  await shot('mobile-bottle')
  await page.setViewportSize({width:1280,height:720})
  await click('close')
  await page.locator('#map').click()
  await page.locator('.w-map').click()
  await box.waitFor({state:'visible'})
  await page.keyboard.press('Escape')
  await box.waitFor({state:'hidden'})
  await page.locator('#witness-open').click()
  await click('play')
  await page.waitForFunction(()=>Number(document.querySelector('.w-time').value)>.55)
  await click('sources')
  const paused=await time.inputValue()
  await page.keyboard.press('Escape')
  await page.waitForFunction(v=>Number(document.querySelector('.w-time').value)>v+.15,Number(paused))
  await click('play')
  const save=page.waitForEvent('download',{timeout:30000})
  await click('photo')
  const image=await sharp(await (await save).path()).metadata()
  assert.deepEqual([image.width,image.height],[settings.frame.width,settings.frame.height])
  await click('close')
  await page.locator('#begin').click()
  await page.waitForFunction(()=>document.querySelector('audio[data-stem=voice]').currentTime>.4)
  await page.locator('#map').click()
  await page.locator('.w-map').click()
  await click('close')
  await page.waitForFunction(()=>!document.querySelector('audio[data-stem=voice]').paused)
  assert.deepEqual(errors,[])
  console.log('Audio, reading, section links, 4K and return passed.')
}finally{await browser.close()}
