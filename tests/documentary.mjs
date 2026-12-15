import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFile,mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import sharp from 'sharp'
import {root,stem} from '../scripts/documentary/titles.mjs'
import {shots,rate,duration,size,runTime,record} from '../scripts/documentary/shots.js'
import lines from '../scripts/documentary/narration.json' with {type:'json'}
import captions from '../scripts/documentary/captions.json' with {type:'json'}
import {sources} from '../scripts/documentary/references.js'

const qc=join(root,'qa')
await mkdir(qc,{recursive:true})
const report=async(name,width,height)=>{
  const file=join(root,'film',stem+'-'+name+'.mp4')
  const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-count_packets','-show_chapters',
    '-show_streams','-show_format','-of','json',file]))
  const streams=type=>meta.streams.filter(s=>s.codec_type===type)
  assert.equal(streams('video').length,1)
  assert.equal(streams('audio').length,1)
  const [video]=streams('video'),[audio]=streams('audio')
  assert.deepEqual([video.codec_name,video.width,video.height,video.pix_fmt],['h264',width,height,'yuv420p'])
  assert.equal(Number(video.nb_read_packets),rate*duration)
  assert.equal(video.r_frame_rate,rate+'/1')
  assert.equal(audio.codec_name,'aac')
  assert.equal(audio.channels,1)
  for(const t of [video.duration,audio.duration,meta.format.duration])assert(Math.abs(t-duration)<1/rate)
  assert.equal(meta.chapters.length,shots.length+1)
  const chapters=[...shots,{start:runTime,length:record.creditLength,place:'悼念遇难同胞'}]
  for(const [i,s] of chapters.entries()){
    const actual=meta.chapters[i]
    assert(Math.abs(actual.start_time-s.start)<1/rate)
    assert.equal(actual.tags.title,s.place)
  }
  const hz=16000
  const bytes=execFileSync('ffmpeg',['-v','error','-i',file,'-map','0:a','-ar',String(hz),
    '-f','s16le','pipe:1'],{maxBuffer:hz*duration*3})
  const pcm=new Int16Array(bytes.buffer,bytes.byteOffset,bytes.length/2)
  for(const c of captions){
    const slice=pcm.subarray(Math.round(c.start*hz),Math.round(c.end*hz))
    const rms=Math.sqrt(slice.reduce((s,v)=>s+v*v,0)/slice.length)
    assert(rms>100,'Silence at '+c.start)
  }
  const tiles=[]
  const w=384,h=216,columns=4
  for(const [n,s] of chapters.entries()){
    const t=s.start+s.length*.41
    const png=execFileSync('ffmpeg',['-v','error','-xerror','-ss',String(t),'-threads','4',
      '-i',file,'-frames:v','1','-vf','scale='+w+':'+h,'-f','image2pipe','-vcodec','png','pipe:1'])
    const stats=await sharp(png).stats()
    assert(stats.channels[1].stdev>5,'Empty image at '+t)
    tiles.push({input:png,left:n%columns*w,top:Math.floor(n/columns)*h})
  }
  await sharp({create:{width:columns*w,height:Math.ceil(tiles.length/columns)*h,channels:3,background:'#1a1817'}})
    .composite(tiles).jpeg({quality:92}).toFile(join(qc,name+'.jpg'))
  console.log(name,video.nb_read_packets,'video frames,',meta.chapters.length,'chapters,',
    audio.duration,'seconds of mono narration track')
}
assert.deepEqual(shots.flatMap(s=>lines[s.id]),captions.map(c=>c.text))
assert.deepEqual(Object.keys(sources),shots.map(s=>s.id))
const srt=await readFile(join(root,stem+'-zh.srt'),'utf8')
assert.equal(srt,await readFile('study/'+stem+'-zh.srt','utf8'))
for(const [i,c] of captions.entries()){
  assert(c.start>=(captions[i-1]?.end??0)&&c.end>c.start&&c.end<=runTime)
  assert(srt.includes(c.text))
}
await report('1080p',1920,1080)
await report('4k',size.width,size.height)
console.log('Documentary checks passed:',captions.length,'cues')
