// Make an isolated voice stem and frame-independent caption times for rebuilding the cut.
import {writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {shots,duration,record} from './shots.js'
import book from '../../src/tour/voicebook.json' with {type:'json'}
import lines from './narration.json' with {type:'json'}

const cache=process.argv[2]
if(!cache)throw Error('Supply the voice.py cache directory')
const project=resolve('scripts/documentary')
const hz=record.audioRate
const pcm=['-f','f32le','-ar',String(hz),'-ac','1']
const master=new Float32Array(duration*hz)
const captions=[]
const [speaker,speed]=book.speakers['旁白']
const gap=.17,preRoll=.21,postRoll=.24
const leadIn={street:.68,burial:.24}
const ffmpeg=(args,input)=>execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y',...args],
  {input,maxBuffer:master.byteLength})
function wave(args,input){
  const bytes=ffmpeg([...args,...pcm,'pipe:1'],input)
  return new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4)
}
for(const shot of shots){
  const text=lines[shot.id]
  const clips=[]
  for(const [i,phrase] of text.entries()){
    const id=createHash('sha256').update([speaker,phrase,speed].join('-')).digest('hex').slice(0,16)
    const file=join(cache,[shot.id,i,id].join('-')+'.wav')
    const samples=wave(['-i',file])
    clips.push(samples)
  }
  const advance=leadIn[shot.id]??0
  const available=shot.length+advance-preRoll-postRoll-gap*(clips.length-1)
  const seconds=clips.reduce((a,s)=>a+s.length/hz,0)
  const tempo=Math.max(1,seconds/available)
  if(tempo>record.tempoLimit)throw Error('Shorten the narration of '+shot.id+' ('+tempo+')')
  let t=shot.start-advance+preRoll+Math.max(0,available-seconds/tempo)*.46
  if(captions.at(-1)?.end>=t)throw Error("Overlapping narration")
  for(const [i,clip] of clips.entries()){
    const filters=['highpass=f=78','atempo='+tempo.toFixed(6),
      'loudnorm=I='+record.loudness+':TP=-2:LRA=8','afade=t=in:d=0.012']
    const adjusted=wave([...pcm,'-i','pipe:0','-af',filters.join(',')],Buffer.from(clip.buffer,clip.byteOffset,clip.byteLength))
    const taper=Math.round(hz*.046)
    for(let n=0;n<taper;n++)adjusted[adjusted.length-1-n]*=n/taper
    master.set(adjusted,Math.round(t*hz))
    const end=t+adjusted.length/hz
    if(end>shot.start+shot.length)throw Error('Voice crosses cut: '+shot.id)
    captions.push({id:shot.id,start:+t.toFixed(3),end:+Math.min(shot.start+shot.length,end+.12).toFixed(3),text:text[i]})
    t=end+gap
  }
  console.log(shot.id,seconds.toFixed(2),'s, tempo',tempo.toFixed(3))
}
ffmpeg([...pcm,'-i','pipe:0','-c:a','flac','-sample_fmt','s16',join(project,'narration.flac')],Buffer.from(master.buffer))
await writeFile(join(project,'captions.json'),JSON.stringify(captions,null,2)+'\n')
