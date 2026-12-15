import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readFile,stat,writeFile,mkdir,rename} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {root,stem,titles} from './titles.mjs'
import {duration,shots,runTime,record,rate} from './shots.js'
import {createHash} from 'node:crypto'

const outputs=[
  {label:'master',name:'4k',preset:'veryfast',crf:18,threads:4},
  {label:'preview',name:'1080p',preset:'faster',crf:21,threads:2}
]
const jobs=Math.max(1,Number(process.env.DOC_JOBS??4))
const work='segments'
const final='film'
await titles()
for(const dir of [work,final])await mkdir(join(root,dir),{recursive:true})
const stamp=await readFile(join(root,'titles.ass'))
const started=Date.now()
const elapsed=()=>Math.round((Date.now()-started)/1000)+'s'
const ffmpeg=async args=>{
  const child=spawn('ffmpeg',['-nostdin','-loglevel','error','-y','-xerror',...args],{cwd:root,stdio:'inherit'})
  const [code]=await once(child,'close')
  if(code!==0)throw Error('FFmpeg exited with '+code)
}
const part=(shot,name)=>shot.id+'-'+name+'.mp4'
async function encode(shot){
  const dir=join(root,'frames',shot.id)
  const hash=(await readFile(join(dir,'.hash'),'utf8')).trim()
  if(hash.length!==64)throw Error('Incomplete take '+shot.id)
  for(let f=0;f<shot.length*rate;f++)await stat(join(dir,String(f).padStart(5,'0')+'.jpg'))
  const filters=['scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709',
    'format=yuv420p','setsar=1']
  if(shot.start===0)filters.push('fade=t=in:st=0:d='+record.fade)
  const last=shot.start+shot.length===runTime
  if(last)filters.push('fade=t=out:st='+(shot.length-record.fade)+':d='+record.fade,
     'tpad=stop_mode=clone:stop_duration='+record.creditLength)
  filters.push('setpts=PTS+'+shot.start+'/TB','ass=titles.ass','setpts=PTS-STARTPTS',
    'split=2[master][small];[small]scale=-2:1080:flags=lanczos[preview]')
  const args=['-filter_complex_threads','3','-threads','2','-framerate',String(rate),
    '-i',join(dir,'%05d.jpg'),'-filter_complex','[0:v]'+filters.join(',')]
  for(const {label,name,preset,crf,threads} of outputs)args.push(
    '-map','['+label+']','-an','-c:v','libx264','-preset',preset,'-crf',String(crf),
    '-threads',String(threads),'-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
    '-video_track_timescale',String(rate*1000),'-frames:v',String(rate*(shot.length+(last?record.creditLength:0))),
    join(work,part(shot,name)))
  const mark=join(root,work,shot.id+'.hash')
  const signature=createHash('sha256').update(hash).update(stamp).update(JSON.stringify(args)).digest('hex')
  if(await readFile(mark,'utf8').catch(()=>'')===signature){
    const present=await Promise.all(outputs.map(o=>stat(join(root,work,part(shot,o.name))).catch(()=>null)))
    if(present.every(p=>p?.size))return
  }
  console.log(elapsed(),'encoding',shot.id)
  await ffmpeg(args)
  await writeFile(mark,signature)
  console.log(elapsed(),'complete',shot.id)
}
const pending=shots.slice()
const run=async()=>{while(pending.length)await encode(pending.shift())}
await Promise.all(Array.from({length:jobs},run))
for(const {name} of outputs){
  const list=join(work,name+'.txt')
  await writeFile(join(root,list),shots.map(shot=>'file '+part(shot,name)).join('\n')+'\n')
  const dest=stem+'-'+name+'.mp4'
  await ffmpeg(['-f','concat','-i',list,'-i',resolve('scripts/documentary/narration.flac'),
    '-f','ffmetadata','-i','chapters.ffmeta','-map','0:v','-map','1:a','-map_metadata','2','-map_chapters','2',
    '-metadata:s:a:0','language=zho','-c:a','aac','-b:a','144k','-ar',String(record.audioRate),
    '-c:v','copy','-movflags','+faststart','-t',String(duration),join(work,dest)])
  await rename(join(root,work,dest),join(root,final,dest))
}
console.log(elapsed(),'encoded',duration,'seconds')
