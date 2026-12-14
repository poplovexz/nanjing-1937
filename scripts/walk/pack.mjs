import {evidenceFiles} from '../evidence.mjs'
import {bundle} from '../film/build.mjs'
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'
import {resolve} from 'node:path'
const output=resolve(process.env.OUTPUT_DIR??'output')
const seal='data:image/svg+xml;base64,'+(await readFile('public/seal.svg')).toString('base64')
const html=(await bundle('index.html')).replaceAll('./seal.svg',seal)
const assets={}
for(const name of await readdir('public/walk')){
  const type=name.endsWith('.mp3')?'audio/mpeg':name.endsWith('.webp')?'image/webp':null
  if(!type)continue
  const bytes=await readFile('public/walk/'+name)
  assets['walk/'+name]='data:'+type+';base64,'+bytes.toString('base64')
}
for(const name of evidenceFiles){
  const type=name.endsWith('.jpg')?'image/jpeg':name.endsWith('.png')?'image/png':null
  if(!type)continue
  const bytes=await readFile('public/evidence/'+name)
  assets['evidence/'+name]='data:'+type+';base64,'+bytes.toString('base64')
}
const embedded='<script>globalThis.embeddedAssets='+JSON.stringify(assets)+'</script>'
const dest=resolve(output,'南京1937-沿街见证.html')
await mkdir(output,{recursive:true})
await writeFile(dest,html.replace('</head>',()=>embedded+'</head>'))
console.log(dest,Object.keys(assets).length,'assets')
