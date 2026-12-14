import {evidenceFiles} from './evidence.mjs'
import {build} from 'vite'
import {readFile,writeFile,readdir,mkdir} from 'node:fs/promises'
import {extname} from 'node:path'
import {Buffer} from 'node:buffer'

const output = process.env.OUTPUT_DIR || 'output'
const mime = {'.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.depth':'application/octet-stream'}
const base64=async path=>(await readFile(path)).toString('base64')
const result=await build({base:'./',build:{
  write:false, modulePreload:false,cssCodeSplit:false,
  rolldownOptions:{input:'archive.html',output:{codeSplitting:false}}
}})
const parts=Array.isArray(result)?result[0].output:result.output
const files=parts.filter(p=>p.type==='chunk')
if(files.length!==1) throw new Error('Offline build must contain a single JavaScript chunk')
const script=Buffer.from(files[0].code).toString('base64')
const css=parts.find(p=>p.fileName.endsWith('.css')).source
let html=parts.find(p=>p.fileName.endsWith('.html')).source
const credits=await readFile('public/NOTICE.txt','utf8')
const logo='data:image/svg+xml;base64,'+await base64('public/seal.svg')
const embedded=[]
for(const folder of ['scene','evidence']){
  const names=folder==='evidence'?evidenceFiles:await readdir('public/'+folder)
  for(const name of names){
    const path=folder+'/'+name
    const type=mime[extname(path)]
    if(!type) throw Error('Unknown format '+path)
    embedded.push([path,type,await base64('public/'+path)])
  }
}
const boot=`<script>
globalThis.embeddedAssets = Object.fromEntries(${JSON.stringify(embedded)}.map(([key,type,raw])=>{
  const bytes=Uint8Array.from(atob(raw),ch=>ch.charCodeAt(0))
  return [key,URL.createObjectURL(new Blob([bytes],{type}))]
}))
</script>
<script type="module" src="data:text/javascript;base64,${script}"></script>`
html=html.replaceAll('./seal.svg',logo)
  .replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>')
  .replace(/<script type="module"[^>]*><\/script>/,()=>boot)
await mkdir(output,{recursive:true})
html=html.replace('</body>',()=>'<template id="credits">'+credits+'</template></body>')
await writeFile(output+'/Nanjing-1937.html',html)
