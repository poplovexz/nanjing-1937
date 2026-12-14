import {browserTest,ready,errors,out} from '../tests/browser.mjs'
import {chapters} from '../src/chapters.js'
import {indexLabel,settings} from '../src/config.js'
import {readFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import sharp from 'sharp'
let page
const include=process.argv.slice(2)
async function download(selector,path){
  const [dl]=await Promise.all([page.waitForEvent('download',{timeout:90000}),page.click(selector)])
  await dl.saveAs(path)
}
async function exportGlb(selector,path,mesh){
  await download(selector,path)
  const b=await readFile(path)
  assert.equal(b.toString('ascii',0,4),'glTF')
  assert.equal(b.readUInt32LE(4),2)
  assert.equal(b.readUInt32LE(8),b.length)
  const json=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
  assert(json.meshes.length)
  if(mesh){
    assert(json.cameras.length&&json.images.length)
    assert(json.accessors[json.meshes[0].primitives[0].attributes.POSITION].count>100000)
  }else assert(json.extensionsUsed.includes('EXT_mesh_gpu_instancing'))
}
for(const dir of ['4K','models','relief'])await mkdir(out+'/'+dir,{recursive:true})
for(const [i,c] of chapters.entries()){
    if(include.length&&!include.includes(c.id))continue
  const session=await browserTest()
  page=session.page
  try{
    const name=indexLabel(i)+'-'+c.title
    await page.locator('.thumb').nth(i).click()
    await ready(page)
    assert.equal(await page.locator('h1').textContent(),c.title)
    const path=out+'/4K/'+name+'.png'
    await download('#capture',path)
    const image=sharp(path)
    const meta=await image.metadata()
    assert.equal(meta.width,settings.frame.width)
    assert.equal(meta.height,settings.frame.height)
    assert((await image.stats()).channels[0].stdev>15)
    await page.click('#about')
    await exportGlb('#reliefSave',out+'/relief/'+name+'.glb',true)
    await page.click('#model')
    await ready(page)
    await exportGlb('#saveModel',out+'/models/'+name+'.glb',false)
    console.log('Verified',name,meta.width,meta.height)
    assert.deepEqual(errors,[])
  }finally{await session.browser.close()}
}
