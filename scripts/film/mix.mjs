import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {spawnSync} from 'node:child_process'
import {soundscape} from '../../src/film/sound.js'
import {config,length,shots} from '../../src/film/score.js'
import {out,names} from './build.mjs'
import {mkdir,writeFile} from 'node:fs/promises'

await mkdir(out,{recursive:true})
const root=resolve(process.env.FILM_SCRATCH??tmpdir(),'nj-film')
const video=resolve(root,'video.mp4')
const meta=resolve(root,'chapters.ffmeta')
const movie=resolve(out,names.movie)
const preview=resolve(out,names.preview)
const input=Buffer.from(soundscape().buffer)
const chapters=[';FFMETADATA1','title=南京大屠杀幸存者证言 · 中山码头',
  'comment=三维情境复原。人物、环境和声音均为模拟，非历史影像或录音。']
for(const [i,shot] of shots.entries()){
  const end=shots[i+1]?.time??length
  chapters.push('[CHAPTER]','TIMEBASE=1/1000','START='+shot.time*1000,'END='+end*1000,'title='+shot.name)
}
await writeFile(meta,chapters.join('\n')+'\n')
function encode(args,bytes){
  const result=spawnSync('ffmpeg',['-y','-loglevel','error',...args],
    {input:bytes,stdio:['pipe','inherit','inherit']})
  if(result.error)throw result.error
  if(result.status!==0)throw Error('Muxer returned '+result.status)
}
encode(['-i',video,'-f','f32le','-ar',String(config.audioRate),'-ac','1','-i','pipe:0',
  '-i',meta,'-map','0:v','-map','1:a','-map_metadata','2','-map_chapters','2',
  '-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart',movie],input)
console.log(movie)
encode(['-i',movie,'-map','0:v','-map','0:a','-map_chapters','0',
  '-vf','scale=iw/2:ih/2:flags=lanczos','-c:v','libx264','-preset','veryfast',
  '-threads',process.env.FILM_THREADS??'12','-crf',process.env.FILM_PREVIEW_CRF??'21',
  '-c:a','copy','-movflags','+faststart',preview])
console.log(preview)
