import {bundle} from './film/build.mjs'
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'
import {resolve} from 'node:path'
const output=resolve(process.env.OUTPUT_DIR??'output')
const seal='data:image/svg+xml;base64,'+(await readFile('public/seal.svg')).toString('base64')
const html=(await bundle('tour.html')).replaceAll('./seal.svg',seal)
const tracks={}
for(const name of await readdir('public/audio')){
  if(!name.endsWith('.mp3'))continue
  const bytes=await readFile('public/audio/'+name)
  tracks['audio/'+name]='data:audio/mpeg;base64,'+bytes.toString('base64')
}
const embedded='<script>globalThis.embeddedAssets='+JSON.stringify(tracks)+'</script>'
const dest=resolve(output,'南京1937-六处三维交互场景.html')
await mkdir(output,{recursive:true})
await writeFile(dest,html.replace('</head>',()=>embedded+'</head>'))
console.log(dest,Object.keys(tracks).length,'audio tracks')
