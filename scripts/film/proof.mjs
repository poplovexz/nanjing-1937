import {open} from './chrome.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import sharp from 'sharp'
const times=process.argv.length>2?process.argv.slice(2).map(Number):[2,8.6,12,16,20,23,28,32,37,42,48,53,60]
const dir=process.env.PROOF_PATH??'output/film/proofs'
await mkdir(dir,{recursive:true})
const {page,browser}=await open(1280)
try{
  await page.waitForFunction(()=>window.studio)
  const pics=[]
  for(const [i,time] of times.entries()){
    const data=await page.evaluate(t=>{
      studio.render(t)
      return canvas.toDataURL('image/jpeg',.94)
    },time)
    const buffer=Buffer.from(data.split(',')[1],'base64')
    await writeFile(dir+'/'+time+'.jpg',buffer)
    const width=560,height=315
    pics.push({input:await sharp(buffer).resize(width).toBuffer(),left:i%2*width,top:Math.floor(i/2)*height})
    console.log('shot',time)
  }
  await sharp({create:{width:1120,height:315*Math.ceil(times.length/2),channels:3,background:'black'}})
    .composite(pics).jpeg({quality:93}).toFile(dir+'/all.jpg')
}finally{await browser.close()}
