import {execFileSync} from 'node:child_process'
import {randomSeries,ramp,tau} from '../../src/film/score.js'
import story from '../../src/walk/story.json' with {type:'json'}
const hz=24000,folder='public/walk/'
const rng=randomSeries()
const seconds=story.reduce((a,s)=>a+s.duration,0)
for(const stem of ['feet','air']){
  const track=new Float32Array(seconds*hz)
  let offset=0,rumble=0,grain=0
  for(const {id,duration} of story){
    let samples
    if(!['lane','stall'].includes(id)){
      const src=execFileSync('ffmpeg',['-loglevel','error','-i','public/audio/'+id+'-'+stem+'.mp3',
        '-f','f32le','-ar',String(hz),'-ac','1','pipe:1'],{maxBuffer:hz*seconds*4})
      samples=new Float32Array(src.buffer,src.byteOffset,src.length/4)
    }
    for(let i=0;i<hz*duration;i++){
      const t=i/hz
      let v=samples?.[i]||0
      const seed=rng()*2-1
      if(stem==='air'){
        rumble+=.014*(seed-rumble)
        grain+=.2*(seed-grain)
        v+=rumble*(.21+.04*Math.cos(t*1.9))+.009*grain
        const effects={home:[11.9,17.08],street:[4.31,8.91,18.13],lane:[9.3,9.7,10.05],stall:[13.8],river:[2.8]}
        for(const moment of effects[id]||[]){
          const d=t-moment
          if(d>0&&d<1.4)v+=Math.exp(-d*7)*(Math.sin(tau*72*d)*.16+grain*.45)*ramp(0,.003,d)
        }
      }else if(!v){
        const f=t%.53
        v=.064*seed*Math.exp(-f*27)*ramp(0,.01,f)*Math.cos(f*220)
      }
      track[offset+i]=Math.tanh(v)*ramp(0,.18,t)*ramp(duration,duration-.22,t)
    }
    offset+=hz*duration
  }
  for(const [key,data] of [['walk',track],['side',track.subarray(0,hz*story[0].duration)]])
    execFileSync('ffmpeg',['-loglevel','error','-y','-f','f32le','-ar',String(hz),'-ac','1','-i','pipe:0',
    '-c:a','libmp3lame','-b:a','48k',folder+key+'-'+stem+'.mp3'],{input:Buffer.from(data.buffer,data.byteOffset,data.byteLength)})
}
