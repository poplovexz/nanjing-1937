import {execFileSync} from 'node:child_process'
import {lines} from '../../src/walk/route.js'
import mix from './mix.json' with {type:'json'}
const lead=.25,tail=.42
const intro=lines.filter(l=>l.id==='street')
const ward=lines.filter(l=>l.id==='hospital'&&l.role!=='旁白')
const groups=[intro.slice(0,intro.findIndex((l,i)=>i>0&&l.role==='旁白')),ward]
const ranges=groups.map((group,i)=>{
  const start=Math.max(0,group[0].time-lead)
  const last=group.at(-1)
  const end=last.time+last.length+tail
  return '[0:a]atrim=start='+start+':end='+end+',asetpts=PTS-STARTPTS[clip'+i+']'
})
const join=groups.map((_,i)=>'[clip'+i+']').join('')+'concat=n='+groups.length+':v=0:a=1[voice]'
execFileSync('ffmpeg',['-nostdin','-y','-v','error','-i','public/walk/walk-voice.mp3',
  '-filter_complex',[...ranges,join].join(';'),'-map','[voice]','-c:a','libmp3lame','-b:a',mix.mp3Rate,
  '-metadata','title=南京 · 1937　城南与鼓楼医院 · 合成配音试听',
  '-metadata','comment=AI 合成语音 · MiniMax / mcode','study/voice-preview.mp3'])
