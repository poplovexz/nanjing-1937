import {build} from 'vite'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'

export const out=resolve(process.env.FILM_DIR??'output/film')
export const names={preview:'中山码头-三维纪实动画-1080p.mp4',viewer:'中山码头-交互动画.html',movie:'中山码头-三维纪实动画-4K.mp4'}
export async function bundle(entry){
  const result=await build({base:'./',logLevel:'error',build:{
    write:false,modulePreload:false,cssCodeSplit:false,
    rolldownOptions:{input:resolve(entry),output:{codeSplitting:false}}
  }})
  const parts=Array.isArray(result)?result[0].output:result.output
  const js=parts.filter(el=>el.type==='chunk')
  if(js.length!==1)throw Error('Expected one JavaScript chunk')
  const script=Buffer.from(js[0].code).toString('base64')
  const css=parts.find(p=>p.fileName.endsWith('.css'))?.source
  const html=parts.find(p=>p.fileName.endsWith('.html')).source
  const notice=await readFile('public/NOTICE.txt','utf8')
  const license='Head meshes derived from MakeHuman HM08, CC0. See scripts/film/heads.py.'
  await mkdir(out,{recursive:true})
  return html.replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>')
    .replace(/<script type="module"[^>]*><\/script>/,()=>
      '<script type="module" src="data:text/javascript;base64,'+script+'"></script>')
    .replace('</body>',()=>'<template id="credits">'+notice+license+'</template></body>')
}
