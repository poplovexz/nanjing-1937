import {createServer} from 'node:http'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {randomUUID,createHash} from 'node:crypto'
import {tmpdir} from 'node:os'
import {resolve} from 'node:path'
import {writeFile,mkdir,readFile,rename,readdir} from 'node:fs/promises'
import {open} from './chrome.mjs'
import {bundle} from './build.mjs'
import {config,length} from '../../src/film/score.js'
import {settings} from '../../src/config.js'

const html=await bundle('scripts/film/render.html')
const root=resolve(process.env.FILM_SCRATCH??tmpdir(),'nj-film')
const cache=resolve(root,createHash('sha256').update(html).digest('hex').slice(0,16))
await mkdir(cache,{recursive:true})
const completed=new Set(await readdir(cache))
const total=config.rate*length
const url='/'+randomUUID()
const start=Date.now()
const frameName=i=>i.toString().padStart(5,'0')+'.jpg'
let next=0
const ffmpeg=spawn('ffmpeg',['-nostdin','-y','-loglevel','error','-f','mjpeg',
  '-framerate',String(config.rate),'-i','pipe:0','-an',
  '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
  '-c:v','libx264','-preset','veryfast','-crf',process.env.FILM_CRF??'17',
  '-threads',process.env.FILM_THREADS??'12','-colorspace','bt709','-color_trc','bt709',
  '-color_primaries','bt709','-movflags','+faststart',resolve(root,'video.mp4')],
  {stdio:['pipe','inherit','inherit']})
const encoded=once(ffmpeg,'close')
async function accept(buffer){
  if(!ffmpeg.stdin.write(buffer))await once(ffmpeg.stdin,'drain')
  next++
  if(next===1||next%(config.rate*2)===0)
    console.log('frames',next,'/',total,'elapsed',Math.round((Date.now()-start)/1000),'s')
}
const server=createServer(async(req,res)=>{
  const path=req.url.split('?')[0]
  if(req.method==='GET'&&path===url)return res.writeHead(200,{'Content-Type':'text/html; charset=UTF-8'}).end(html)
  if(req.method!=='POST'||path!==url+'/'+next||next>=total)return res.writeHead(400).end()
  try{
    const chunks=[]
    for await(const buf of req)chunks.push(buf)
    const data=Buffer.concat(chunks)
    if(data.readUInt16BE()!==0xffd8)throw Error('Expected JPEG frame')
    const dest=resolve(cache,frameName(next))
    await writeFile(dest+'.tmp',data)
    await rename(dest+'.tmp',dest)
    await accept(data)
    res.writeHead(204).end()
  }catch(e){console.error(e);res.writeHead(500).end()}
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
let browser
try{
  console.log('Frame cache',cache)
  while(next<total&&completed.has(frameName(next)))await accept(await readFile(resolve(cache,frameName(next))))
  if(next<total){
    const address='http://127.0.0.1:'+server.address().port+url
    const app=await open(settings.frame.width,address)
    browser=app.browser
    await app.page.waitForFunction(()=>window.studio)
    await app.page.evaluate(async({from,total,config})=>{
      const {studio,canvas}=window
      const context=studio.renderer.getContext()
      for(let i=from;i<total;i++){
        studio.render(i/config.rate)
        const image=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',config.jpegQuality))
        if(context.isContextLost()||!image)throw Error('Rendering interrupted at frame '+i)
        const result=await fetch(location.pathname+'/'+i,{method:'POST',body:image})
        if(!result.ok)throw Error('Frame rejected at '+i)
      }
    },{from:next,total,config})
  }
}finally{
  ffmpeg.stdin.end()
  await browser?.close()
  server.close()
  const [code]=await encoded
  if(code!==0||next!==total)console.error('Export incomplete',code,next,total)
  if(code!==0)process.exitCode=1
}
