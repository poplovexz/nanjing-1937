import {evidenceFiles} from '../scripts/evidence.mjs'
import {records} from '../src/sources.js'
import {open} from '../scripts/film/chrome.mjs'
import {stops,lines,duration,path,storyAt,local} from '../src/walk/route.js'
import tracksByScene from '../src/walk/side.json' with {type:'json'}
import {settings} from '../src/config.js'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import sharp from 'sharp'
const directory=resolve(process.env.OUTPUT_DIR??'output')
const qa=resolve(directory,'qa','walk')
await mkdir(qa,{recursive:true})
const file=process.argv.includes('--live')?'index.html':pathToFileURL(resolve(directory,'南京1937-沿街见证.html'))
const {browser,page}=await open(1280,file)
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
const el=id=>page.locator('#'+id)
const time=()=>el('timebar').evaluate(b=>Number(b.value))
const click=id=>el(id).click()
const seek=async t=>{
  await el('timebar').evaluate((b,t)=>{b.value=t;b.dispatchEvent(new Event('input'))},t)
  await page.waitForFunction(t=>document.querySelector('#clock').textContent.startsWith(t),
    [Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':'))
}
const screen=async(name)=>{
  const shot=await page.screenshot({type:'jpeg',quality:93})
  await sharp(shot).resize({width:1120,withoutEnlargement:true}).toFile(resolve(qa,name+'.jpg'))
}
async function check(){
  await page.waitForSelector('#loader[hidden]',{state:'attached'})
  await page.waitForFunction(()=>[...document.querySelectorAll('audio')].every(a=>a.readyState>=2))
  const tracks=await page.locator('audio').evaluateAll(nodes=>nodes.map(a=>[a.duration,a.volume]))
  assert.equal(tracks.length,3)
  assert.ok(tracks.every(([d])=>Math.abs(duration-d)<.2))
  assert.ok(tracks[2][1]<=.07)
  console.log('ready',duration,lines.length,tracks)
  await screen('start')
  if(process.argv.includes('--branch')){
    const travel=async (key,ms)=>{
      await page.keyboard.down(key)
      await page.waitForTimeout(ms)
      await page.keyboard.up(key)
    }
    await click('manual')
    await page.keyboard.down('Shift')
    await travel('s',1500)
    await travel('a',3790)
    await page.keyboard.down('w')
    await page.waitForFunction(()=>document.querySelector('#number').textContent==='支巷',null,{timeout:8000})
    await travel('w',1110)
    await page.keyboard.up('Shift')
    await screen('branch')
    await click('sources')
    assert.ok((await el('details').textContent()).includes('支巷'))
    await page.keyboard.press('Escape')
    await page.waitForTimeout(4800)
    await screen('branch-2')
    await click('mode')
    assert.equal(await el('direction').isVisible(),false)
    assert.equal(await el('name').textContent(),'城南街市')
    await click('play')
    await seek(0)
    console.log('side street and return ok')
    for(const [kind,lines] of Object.entries(tracksByScene)){
      await click('map')
      await page.locator('[data-incident="'+kind+'"]').click()
      await page.waitForFunction(text=>document.querySelector('#words').textContent===text,lines[0][2])
      if(kind==='arson'){
        await click('revisit')
        await page.waitForFunction(text=>document.querySelector('#words').textContent===text,lines[1][2])
        await screen('arson-ui')
      }
      await click('sources')
      assert.ok(await page.locator('#details article').count()>=2,kind)
      await page.keyboard.press('Escape')
      console.log(kind,'map, audio caption, sources ok')
    }
    await seek(0)
    if(process.argv.includes('--branches-only')){
      assert.deepEqual(errors,[])
      console.log('branch QA passed')
      return
    }
  }
  await click(process.argv.includes('--branch')?'play':'begin')
  await page.waitForFunction(()=>document.querySelectorAll('audio').length===3&&
    [...document.querySelectorAll('audio')].every(a=>a.currentTime>.3&&!a.paused))
  const stats=await page.evaluate(async()=>{
    const start=performance.now()
    let n=0
    while(performance.now()-start<2200){
      await new Promise(resolve=>requestAnimationFrame(resolve));n++
    }
    return n*1000/(performance.now()-start)
  })
  console.log('fps',stats)
  await click('play')
  const paused=await time()
  assert.ok(paused>.1)
  await click('map')
  await screen('map')
  assert.equal(await page.locator('[data-location]').count(),stops.length)
  await page.locator('[data-location=lane]').click()
  await page.waitForFunction(()=>document.querySelector('#name').textContent==='逃难的街巷')
  await click('play')
  await click('sources')
  assert.ok(await page.locator('#details a').count()>=2)
  await page.keyboard.press('Escape')
  for(const stop of stops){
    await seek(stop.start+1)
    await click('sources')
    assert.ok(await page.locator('#details article').count()>=2,stop.id)
    await page.keyboard.press('Escape')
  }
  await seek(stops.at(-1).start+5)
  await click('sources')
  if(records.numbers.scans.some(file=>evidenceFiles.includes(file))){
    const picture=page.locator('.scan img').first()
    await page.locator('#details summary').first().click()
    await picture.scrollIntoViewIfNeeded()
    await picture.evaluate(img=>img.decode())
    await screen('archive')
    await picture.click()
    assert.equal(await picture.getAttribute('aria-pressed'),'true')
  }else{
    const source=page.locator('#details a').filter({hasText:records.numbers.title})
    assert.equal(await source.getAttribute('href'),records.numbers.url)
    if(!evidenceFiles.length)assert.equal(await page.locator('#details .scan img').count(),0)
    await screen('archive-links')
  }
  await page.keyboard.press('Escape')
  await click('balance')
  await el('level-feet').fill('0')
  assert.equal(await page.locator('audio[data-stem=feet]').evaluate(a=>a.volume),0)
  await click('resetLevels')
  await click('balance')
  await seek(0)
  await click('mode')
  await page.keyboard.down('w')
  await page.waitForFunction(()=>document.querySelector('audio').currentTime>1)
  await page.keyboard.up('w')
  await page.mouse.move(640,300)
  await page.mouse.down()
  await page.mouse.move(718,367,{steps:4})
  await page.mouse.up()
  await click('play')
  await screen('walking')
  assert.ok(await el('direction').isVisible())
  await click('above')
  await screen('above')
  await click('above')
  const samples=[6,17,48.6,51.6,54.9,83.6,87.8,104,112.6,140,182.6,224,236,247.7,251.5,259,267,291,318,duration]
  for(const n of samples){
    await seek(n)
    await screen('frame-'+n)
    const step=storyAt(n)
    assert.equal(await el('name').textContent(),n===duration?'悼念遇难同胞':step.title)
    console.log('at',n,step.title,local(step.id,n),path(n).x)
  }
  const exports=[['下关江岸-步行视角',247.7],['城南街市-街口',1.16],['城南街市-劫掠',6.98],['城南街市-纵火',13.1]]
  for(const [title,at] of exports){
    await seek(at)
    const download=page.waitForEvent('download')
    await click('capture')
    const shot=await download
    const dest=resolve(directory,title+'-4K.png')
    await shot.saveAs(dest)
    const meta=await sharp(dest).metadata()
    assert.equal(meta.width,settings.frame.width)
    assert.equal(meta.height,settings.frame.height)
    await sharp(dest).resize(1080).jpeg({quality:92}).toFile(resolve(qa,title+'.jpg'))
    console.log(title,meta.width,meta.height)
  }
  for(const [width,height] of [[1440,900],[1024,768],[768,1024],[390,844],[320,568],[844,390]]){
    await page.setViewportSize({width,height})
    await seek(8.5)
    await screen('size'+width)
    const bad=await page.evaluate(()=>[...document.querySelectorAll('button,#story,.controls,header')].map(n=>n.getBoundingClientRect())
      .some(r=>r.width>0&&(r.left<-.5||r.right>innerWidth+.5||r.top<0||r.bottom>innerHeight)))
    assert.equal(bad,false,width+' overflow')
  }
  assert.deepEqual(errors,[])
  console.log('walk QA passed')
}
try{await check()}finally{await browser.close()}
