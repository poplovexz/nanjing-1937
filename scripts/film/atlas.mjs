// Build a face-only UV atlas from the unpacked CC0 MakeHuman system skins.
import {readdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import sharp from 'sharp'
import heads from '../../src/film/heads.json' with {type:'json'}
const [cache]=process.argv.slice(2)
if(!cache)throw new Error('Pass the unzipped MakeHuman asset pack directory')
const sexes=['male','female'],ages=['young','middleage','old']
const {uv}=heads.young
const us=uv.filter((v,i)=>v&&!(i%2)),vs=uv.filter((v,i)=>v&&i%2)
const tiles=[],pad=5
let area
for(const [row,sex] of sexes.entries())for(const [col,age] of ages.entries()){
  const folder=join(cache,'skins',[age,'asian',sex].join('_'))
  const path=join(folder,(await readdir(folder)).find(name=>name.endsWith('.png')))
  const source=sharp(path)
  const {width:w,height:h}=await source.metadata()
  const left=Math.floor(Math.min(...us)*w)-pad,top=Math.floor((1-Math.max(...vs))*h)-pad
  const width=Math.ceil(Math.max(...us)*w)+pad-left,height=Math.ceil((1-Math.min(...vs))*h)+pad-top
  const input=await source.extract({left,top,width,height}).png().toBuffer()
  tiles.push({input,left:col*width,top:row*height})
  area={w,h,left,top,width,height}
}
const meta={...area,sexes,ages}
const dist=new URL('../../src/film/',import.meta.url)
await sharp({create:{width:area.width*ages.length,height:area.height*sexes.length,
  channels:3,background:'#a47056'}}).composite(tiles).webp({quality:93,effort:5}).toFile(new URL('portraits.webp',dist).pathname)
await writeFile(new URL('atlas.json',dist),JSON.stringify(meta)+'\n')
