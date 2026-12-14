import {readdir} from 'node:fs/promises'
import sharp from 'sharp'

const source = new URL('../study/source/',import.meta.url)
const target = new URL('../public/scene/',import.meta.url)
const texture = {quality:97, effort:5, smartSubsample:true}
const thumbnail = {width:420, quality:90}
for(const file of (await readdir(source)).filter(file=>file.endsWith('.png'))){
  const base = new URL(file.split('.')[0], target).pathname
  const input = sharp(new URL(file,source).pathname)
  const {width,height} = await input.metadata()
  console.log(file, width, height)
  await input.clone().webp(texture).toFile(base+'.webp')
  await input.clone().resize(thumbnail.width).webp(thumbnail).toFile(base+'-small.webp')
}
