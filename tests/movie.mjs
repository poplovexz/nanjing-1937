import {spawnSync} from 'node:child_process'
import {resolve} from 'node:path'
import {stat} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {names,out} from '../scripts/film/build.mjs'
import {length,shots,config} from '../src/film/score.js'
import {settings} from '../src/config.js'
const {width,height}=settings.frame
for(const [file,scale] of [[names.movie,1],[names.preview,.5]]){
  const path=resolve(out,file)
  const result=spawnSync('ffprobe',['-v','error','-show_streams','-show_chapters','-show_format','-of','json',path],{encoding:'utf8'})
  assert.equal(result.status,0,result.stderr)
  const {streams,chapters,format}=JSON.parse(result.stdout)
  const picture=streams.find(s=>s.codec_type==='video')
  const audio=streams.find(s=>s.codec_type==='audio')
  assert.deepEqual([picture.width,picture.height],[width*scale,height*scale])
  assert.equal(picture.codec_name,'h264')
  assert.equal(picture.pix_fmt,'yuv420p')
  assert.equal(+picture.nb_frames,length*config.rate)
  assert.equal(picture.avg_frame_rate,config.rate+'/1')
  assert.equal(audio.codec_name,'aac')
  assert.equal(+audio.sample_rate,config.audioRate)
  for(const {duration} of [format,audio,picture])assert.ok(Math.abs(+duration-length)<1/config.rate)
  assert.deepEqual(chapters.map(c=>[c.tags.title,+c.start_time]),shots.map(s=>[s.name,s.time]))
  const megabytes=(await stat(path)).size/1e6
  console.log(file,megabytes.toFixed(1)+' MB',picture.width,picture.height,picture.nb_frames,'frames',
    picture.avg_frame_rate,'fps',audio.sample_rate+' Hz',chapters.length,'chapters')
  const test=spawnSync('ffmpeg',['-v','error','-xerror','-i',path,'-map','0:v','-map','0:a','-f','null','-'],{encoding:'utf8'})
  assert.equal(test.status,0,test.stderr)
  console.log('Full decode OK')
}
