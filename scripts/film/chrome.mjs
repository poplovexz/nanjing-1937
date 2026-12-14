import {chromium} from 'playwright'
import {existsSync} from 'node:fs'
export const url=process.env.EXHIBIT_URL??'http://127.0.0.1:5173/'
export async function open(width,path='scripts/film/render.html'){
  const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:
    existsSync(chromium.executablePath())?{}:{channel:'chrome'}),
    args:['--enable-gpu','--use-gl=angle','--use-angle=gl','--disable-dev-shm-usage']})
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('pageerror',e=>console.error(e.message))
  page.on('console',m=>{if(m.type()!=='debug')console.log(m.text().slice(0,1600))})
  const pageURL=new URL(path,url)
  pageURL.searchParams.set('width',width)
  await page.goto(pageURL.href)
  return {page,browser}
}
