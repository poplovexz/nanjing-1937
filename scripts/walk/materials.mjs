import sharp from 'sharp'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import {materials} from '../../src/walk/terrain.js'
const cache=process.argv[2]
const dest=resolve('public/walk')
await mkdir(dest,{recursive:true})
for(const [name,{asset}] of Object.entries(materials)){
  for(const layer of ['diff','nor_gl']){
    const source=resolve(cache,asset+'_'+layer+'_1k.jpg')
    const [r,g,b]=(await sharp(source).stats()).channels
    console.log(name,layer,[r,g,b].map(c=>Math.round(c.mean)))
    await sharp(source).webp({quality:85}).toFile(resolve(dest,name+'-'+layer+'.webp'))
  }
}
