import {createServer} from 'vite'
import {resolve,join} from 'node:path'
import {randomUUID,createHash} from 'node:crypto'
import {readFile,readdir,writeFile,mkdir,rename} from 'node:fs/promises'
import {open} from '../film/chrome.mjs'
import {rate,shots,size,record} from './shots.js'
const args=process.argv.slice(2)
const proof=args.includes('--proof')
const ids=args.filter(a=>!a.startsWith('--'))
if(ids.some(id=>!shots.some(s=>s.id===id)))throw Error('Unknown shot')
const root=resolve(process.env.DOC_DIR??'output/documentary')
const width=proof?record.proofWidth:size.width,height=Math.round(width*size.height/size.width)
const base=join(root,proof?'proofs':'frames')
const digest=createHash('sha256')
for(const dir of ['src','src/walk','src/film','src/tour','public/walk']){
  for(const file of (await readdir(dir)).sort()){
    if(!/\.(js|json|webp)$/.test(file))continue
    digest.update(await readFile(join(dir,file)))
  }
}
digest.update(await readFile('scripts/documentary/render.html'))
const model=digest.digest('hex')
const started=Date.now()
const stamp=()=>Math.round((Date.now()-started)/1000)+'s'
const endpoint='/'+randomUUID()
let batch=[]
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false,open:false},logLevel:'error',
  plugins:[{name:'local-frame-sink',configureServer(vite){
    vite.middlewares.use(endpoint,async(req,res)=>{
      const dest=batch[Number(req.url.slice(1))]
      if(!dest||req.method!=='POST'||req.headers['content-type']!=='image/jpeg')return res.writeHead(400).end()
      try{
        const chunks=[]
        for await(const data of req)chunks.push(data)
        const bytes=Buffer.concat(chunks)
        if(bytes.readUInt16BE(0)!==0xffd8)throw Error('Expected JPEG')
        await writeFile(dest+'.tmp',bytes)
        await rename(dest+'.tmp',dest)
        res.writeHead(204).end()
      }catch(error){console.error(error);res.writeHead(500).end()}
    })
  }}]})
let browser
try{
  await server.listen()
  const address=new URL('scripts/documentary/render.html',server.resolvedUrls.local[0])
  const client=await open(width,address.href)
  browser=client.browser
  const {page}=client
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,260))})
  await page.waitForFunction(()=>window.exportTake)
  await page.waitForLoadState('networkidle')
  for(const shot of shots){
    const {id,length}=shot
    if(ids.length&&!ids.includes(id))continue
    const dir=join(base,id)
    await mkdir(dir,{recursive:true})
    const fingerprint=createHash('sha256').update(model+JSON.stringify({shot,width,height,record,rate})).digest('hex')
    const mark=join(dir,'.hash')
    const cached=await readFile(mark,'utf8').catch(()=>'')===fingerprint&&!proof
    const total=length*rate
    const name=f=>String(f).padStart(5,'0')+'.jpg'
    const list=new Set(cached?await readdir(dir):[])
    const frames=proof?[0,Math.round(total*.5),total-1]:
      Array.from({length:total},(_,i)=>i).filter(f=>!list.has(name(f)))
    if(!cached)await writeFile(mark,'incomplete')
    console.log(stamp(),id,'frames',frames.length)
    for(let i=0;i<frames.length;i+=rate*2){
      const chunk=frames.slice(i,i+rate*2)
      batch=chunk.map(f=>join(dir,name(f)))
      await page.evaluate(cmd=>window.exportTake(cmd),{id,width,height,frames:chunk,endpoint})
      if(errors.length)throw Error(errors.join(' | '))
      if(!proof)console.log(stamp(),id,chunk.at(-1)+1,'/',total)
    }
    await writeFile(mark,fingerprint)
  }
  console.log('export complete',stamp())
}finally{await browser?.close();await server.close()}
