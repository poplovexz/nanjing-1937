import {mkdir} from 'node:fs/promises'
import {open} from '../scripts/film/chrome.mjs'
import sharp from 'sharp'
await mkdir('output/qa/walk',{recursive:true})
const {page,browser}=await open(1280,'tests/walk-lab.html')
try{
await page.waitForFunction(()=>window.inspectFrame)
console.log('obstructions',await page.evaluate(()=>window.check().filter((v,i)=>i%8===0)))
for (const time of process.argv.slice(2).map(Number)){
 const frame=await page.evaluate(n=>window.inspectFrame(Math.abs(n),n<0),time)
 const shot=await page.screenshot({type:'jpeg',quality:90})
 await sharp(shot).resize(960).toFile('output/qa/walk/test'+time+'.jpg')
 console.log(time,frame.x,frame.z)
}
}finally{await browser.close()}
