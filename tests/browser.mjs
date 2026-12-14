import {chromium} from 'playwright'
import {existsSync} from 'node:fs'
import {mkdir} from 'node:fs/promises'
export const base=process.env.EXHIBIT_URL || 'http://127.0.0.1:5173/'
export const out=process.env.OUTPUT_DIR || 'output'
export const errors=[]
export async function browserTest(){
  await mkdir(out,{recursive:true})
  const binary=process.env.CHROME_PATH
  const browser=await chromium.launch({
    ...(binary?{executablePath:binary}:existsSync(chromium.executablePath())?{}:{channel:'chrome'}),
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']
  })
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text()); if(m.type()!=='debug')console.log(m.type(),m.text().slice(0,400))})
  page.on('pageerror',e=>{console.error(e); errors.push(e.message)})
  page.on('crash',()=>console.error('Page crash'))
  await page.goto(new URL('archive.html',base).href,{timeout:60000})
  await ready(page)
  return {browser,page}
}
export async function ready(page){
  await page.waitForSelector('#exhibit:not(.busy):not(.flat) .thumb[aria-current=true]',{timeout:20000})
  await page.evaluate(()=>document.fonts.ready)
}
export async function screen(page,name){
  await ready(page)
  await page.screenshot({path:out+'/'+name+'.jpg',quality:90})
}
