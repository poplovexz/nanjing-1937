import {open} from '../scripts/film/chrome.mjs'
import {moments,first,last,at,choose} from '../src/explore/moments.js'
import book from '../src/tour/voicebook.json' with {type:'json'}
import {locations} from '../src/tour/chapters.js'
import {settings} from '../src/config.js'
import {mkdir} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import sharp from 'sharp'

const directory=resolve(process.env.OUTPUT_DIR??'output')
const qa=resolve(directory,'qa','tour')
await mkdir(qa,{recursive:true})
const file=pathToFileURL(resolve(directory,'南京1937-六处三维交互场景.html'))
const {browser,page}=await open(1280,file)
const errors=[]
page.on('pageerror',error=>errors.push(error.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))})
page.setDefaultTimeout(12000)
const selector=id=>page.locator('#'+id)
const click=id=>selector(id).click()
const jump=id=>page.locator('[data-id="'+id+'"]').click()
const time=async()=>Number(await selector('timebar').inputValue())
const screen=async(name)=>{
  const image=await page.screenshot({type:'jpeg',quality:88})
  await sharp(image).resize({width:900,withoutEnlargement:true}).toFile(resolve(qa,name+'.jpg'))
}
async function ready(){
  await page.waitForFunction(()=>document.querySelector('.marker')&&document.querySelector('#toast').hidden)
  assert.equal(await page.locator('.unavailable').count(),0)
  assert.equal(await page.locator('video').count(),0)
  assert.equal(await page.locator('#locations button').count(),locations.length)
}
try{
  await ready()
  await page.emulateMedia({reducedMotion:'reduce'})
  for(const item of locations){
    choose(item.id)
    await page.locator('[data-site="'+item.id+'"]').click()
    assert.equal(await page.locator('#moments button').count(),moments.length)
    await page.waitForFunction(()=>[...document.querySelectorAll('audio')].length===3&&[...document.querySelectorAll('audio')].every(a=>a.readyState>=2))
    assert.equal(await page.locator('h1').textContent(),item.title)
    const site=book.sites[item.id]
    await screen('opening-'+item.id)
    await click('begin')
    await page.waitForFunction(()=>[...document.querySelectorAll('audio')].every(a=>!a.paused&&!a.muted&&a.currentTime>.6))
    await click('play')
    const tracks=await page.locator('audio').evaluateAll(els=>els.map(a=>[a.duration,a.currentTime,a.volume,a.paused]))
    for(const [duration,pos,vol,paused] of tracks){
      assert.ok(Math.abs(duration-site.duration)<.2)
      assert.ok(vol>0&&paused)
      assert.ok(Math.abs(pos-tracks[0][1])<.32)
    }
    assert.ok(tracks[2][2]<.07)
    await click('explore')
    const lines=site.lines.filter(([,speaker])=>speaker!=='旁白')
    for(const [start,role,text] of lines){
      await selector('timebar').evaluate((bar,t)=>{bar.value=t;bar.dispatchEvent(new Event('input'))},first+start+.5)
      assert.equal(await selector('words').textContent(),text)
      assert.ok((await selector('speaker').textContent()).includes(role))
    }
    await click('sources')
    assert.ok((await page.locator('#references a').count())>=2)
    await page.keyboard.press('Escape')
    for(const [n,m] of moments.entries()){
      await jump(m.id)
      await selector('timebar').evaluate((bar,t)=>{bar.value=t;bar.dispatchEvent(new Event('input'))},m.time+.5*(m.until-m.time))
      await screen(item.id+'-'+n)
    }
    console.log(item.title,moments.length,'stages',lines.length,'dialogues',tracks.map(x=>x[2]))
  }
  await click('balance')
  await selector('level-feet').fill('0')
  assert.equal(await page.locator('audio[data-stem="feet"]').evaluate(a=>a.volume),0)
  await click('resetLevels')
  await click('balance')
  choose('river')
  await page.locator('[data-site="river"]').click()
  await jump('quay')
  await screen('desktop')
  const stamp=await selector('time').textContent()
  assert.ok(stamp.endsWith(String(last-first)))
  assert.equal(await page.locator('#moments small').first().textContent(),'01')
  const canvas=selector('world')
  const stable=await canvas.screenshot()
  await page.mouse.move(640,367)
  await page.mouse.down()
  await page.mouse.move(847,271,{steps:6})
  await page.mouse.up()
  assert.ok(!(await canvas.screenshot()).equals(stable))
  const dragged=await canvas.screenshot()
  await click('near')
  assert.ok(!(await canvas.screenshot()).equals(dragged))
  await click('home')
  const pin=page.locator('.marker:visible').first()
  await pin.click()
  assert.equal(await selector('note').isVisible(),true)
  await screen('focus')
  await click('dismiss')
  await click('sources')
  assert.ok((await page.locator('#references a').count())>=2)
  await page.keyboard.press('Escape')
  await click('begin')
  await page.waitForFunction(t=>Number(document.querySelector('#timebar').value)>t+.4,first)
  await click('play')
  const current=await time()
  await page.waitForTimeout(150)
  assert.equal(await time(),current)
  assert.equal(await selector('guide').getAttribute('aria-pressed'),'true')
  await page.mouse.move(562,335)
  await page.mouse.wheel(0,-160)
  await page.waitForFunction(()=>document.querySelector('#explore').getAttribute('aria-pressed')==='true')
  await click('speed')
  await click('sound')
  await click('sound')
  for(const m of moments){
    await jump(m.id)
    assert.equal(await page.locator('h1').textContent(),'下关江岸')
    assert.ok(Math.abs((await time())-m.time-m.still)<.001)
    await screen('scene-'+m.id)
  }
  await jump('bound')
  await click('skip')
  assert.equal(await time(),at('water').time)
  await click('skip')
  await jump('quay')
  await click('quiet')
  assert.equal(await selector('story').isVisible(),false)
  await click('quiet')
  const download=page.waitForEvent('download',{timeout:20000})
  await click('capture')
  const image=await sharp(await (await download).path()).metadata()
  assert.deepEqual([image.width,image.height],[settings.frame.width,settings.frame.height])
  console.log('Orbit, zoom, focus, playback, pause, 7 stages, skip and 4K OK',stamp)
  for(const [width,height] of [[1440,900],[1024,918],[820,1180],[390,844],[360,640],[844,390],[320,568]]){
    await page.setViewportSize({width,height})
    await jump('quay')
    const conflicts=await page.evaluate(()=>{
      const hit=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
      const rect=s=>document.querySelector(s).getBoundingClientRect()
      const pairs=[['.brand','.modes'],['#locations','.modes'],['#locations','.tools'],['.links','.modes'],['#story','footer'],['#story','.tools'],['.tools','footer'],['#story','.hint']]
      return [...pairs.filter(([a,b])=>hit(rect(a),rect(b))),...Array.from(document.querySelectorAll('.timeline button,header button')).filter(el=>el.getBoundingClientRect().right>innerWidth).map(el=>el.id)]
    })
    assert.deepEqual(conflicts,[],JSON.stringify({width,height,conflicts}))
    await screen('viewport-'+width)
  }
  await page.reload()
  await ready()
  assert.deepEqual(errors,[])
  console.log('7 layouts and offline reload OK')
}finally{await browser.close()}
