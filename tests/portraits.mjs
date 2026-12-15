import {open} from '../scripts/film/chrome.mjs'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {viewpoints} from '../src/walk/viewpoints.js'
import {settings} from '../src/config.js'

const saved=process.env.VIEWPOINTS_JSON
const positions=saved?JSON.parse(await readFile(saved,'utf8')):viewpoints
const views=Object.fromEntries(positions.map(({id,...view})=>[id,view]))
const exportShots=process.argv.slice(2)
const folder=process.env.OUTPUT_DIR??'output/qa/people/location'
const {page,browser}=await open(1280,'tests/walk-lab.html')
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,300))})
try{
  await mkdir(folder,{recursive:true})
  await page.waitForFunction(()=>window.portrait)
  await page.waitForLoadState('networkidle')
  for(const name of exportShots)assert(Object.hasOwn(views,name),'Unknown viewpoint: '+name)
  for(const [name,view] of Object.entries(views)){
    if(exportShots.length&&!exportShots.includes(name))continue
    const obstruction=await page.evaluate(v=>window.portrait(v,false),view)
    console.log(name,obstruction?'obstructed':'open')
    assert(!obstruction)
    if(exportShots.length){
      const data=await page.evaluate(v=>window.portrait(v,true),view)
      const bytes=Buffer.from(data.split(',')[1],'base64')
      const {width,height}=await sharp(bytes).metadata()
      assert.equal(width,settings.frame.width)
      assert.equal(height,settings.frame.height)
      await writeFile(folder+'/'+name+'-4K.png',bytes)
      await sharp(bytes).resize(1280).jpeg({quality:94}).toFile(folder+'/'+name+'.jpg')
    }else{
      await page.screenshot({type:'jpeg',quality:96,path:folder+'/'+name+'.jpg'})
    }
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
