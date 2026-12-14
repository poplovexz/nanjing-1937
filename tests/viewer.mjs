import {evidenceFiles} from '../scripts/evidence.mjs'
import {browserTest,ready,screen,errors} from './browser.mjs'
import {chapters,idsFor} from '../src/chapters.js'
import {records,timeline} from '../src/sources.js'
import {makeModel} from '../src/models.js'
import {readFile,access} from 'node:fs/promises'
import assert from 'node:assert/strict'

const keys=new Set([...chapters.flatMap(idsFor),...timeline.map(x=>x[2])])
assert.deepEqual(keys,new Set(Object.keys(records)))
for(const key of keys){
  const r=records[key]
  assert(new URL(r.url).hostname.endsWith('.cn'))
  r.scans=r.scans.filter(file=>evidenceFiles.includes(file))
  for(const scan of r.scans)await access('public/evidence/'+scan)
}
for(const c of chapters){
  const grid=await readFile('public/scene/'+c.id+'.depth')
  assert.equal(grid.length,4+2*grid.readUint16LE()*grid.readUint16LE(2))
  const {model}=makeModel(c)
  for(const m of model.children){
    assert(m.instanceMatrix.array.every(Number.isFinite))
    assert(m.instanceColor.array.every(Number.isFinite))
    assert(m.boundingSphere.radius>0)
  }
}
const {page,browser}=await browserTest()
const press=selector=>page.locator(selector).first().click()
const escape=()=>page.keyboard.press('Escape')
const count=selector=>page.locator(selector).count()
const changes=async fn=>{
  const before=await page.screenshot()
  await fn()
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
  assert(!(await page.screenshot()).equals(before))
}
try{
  assert.equal(await count('.thumb'),chapters.length)
  await screen(page,'viewer')
  await press('.pin')
  await press('.related')
  assert.equal(await page.locator('#panel a').first().getAttribute('href'),records.diary.url)
  if(records.diary.scans.length){
    await press('.scan')
    await page.locator('#document img').evaluate(img=>img.decode())
    await screen(page,'scan')
    await escape()
  }else assert.equal(await count('.scan'),0)
  await press('[data-back]')
  assert.equal(await page.locator('article h3').textContent(),chapters[0].points[0].label)
  await escape()
  await press('#archives')
  assert.equal(await count('.event'),timeline.length)
  await press('[data-tab="1"]')
  assert.equal(await count('article h4'),chapters.length)
  await press('[data-tab="2"]')
  assert.equal(await count('article .related'),Object.values(records).filter(r=>r.hasPlates).length)
  assert.equal(await count('.scan'),Object.values(records).flatMap(r=>r.scans).length)
  await escape()
  await press('#quiet')
  assert.equal(await count('#copy:visible'),0)
  await page.keyboard.press('h')
  await changes(()=>press('#in'))
  await press('#reset')
  for(let i=0;i<chapters.length;i++){
    await page.locator('.thumb').nth(i).click()
    await ready(page)
    assert.equal(await page.locator('h1').textContent(),chapters[i].title)
    assert.equal(await count('.pin'),chapters[i].points.length)
    await press('#read')
    assert.equal(await page.locator('article h3').textContent(),chapters[i].title)
    await escape()
  }
  await press('#next')
  await ready(page)
  assert.equal(await page.locator('h1').textContent(),chapters[0].title)
  await press('#model')
  await ready(page)
  await screen(page,'model')
  await changes(async()=>{
    await page.mouse.move(695,385)
    await page.mouse.down()
    await page.mouse.move(840,400)
    await page.mouse.up()
  })
  await press('#photo')
  await ready(page)
  for(const [width,height] of [[1280,720],[390,844],[844,390],[360,640]]){
    await page.setViewportSize({width,height})
    await screen(page,'viewport-'+width)
    const conflicts=await page.evaluate(()=>{
      const hit=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
      const rect=s=>document.querySelector(s).getBoundingClientRect()
      return [['.brand','.modes'],['.links','.modes'],['#copy','#chapters'],['#copy','.tools']]
        .filter(([a,b])=>hit(rect(a),rect(b)))
    })
    assert.deepEqual(conflicts,[])
  }
  assert.deepEqual(errors,[])
  console.log('Passed',keys.size,'source entries,',chapters.length,'scenes and four viewport sizes')
}finally{await browser.close()}
