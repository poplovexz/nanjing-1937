import {spawnSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,unlinkSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import {config,randomSeries,tau,ramp,shots} from '../../src/film/score.js'
import {soundscape} from '../../src/film/sound.js'
import book from '../../src/tour/voicebook.json' with {type:'json'}

const scratch=mkdtempSync(resolve(tmpdir(),'nj-stems-'))
const hz=config.audioRate
const folder=process.env.TOUR_AUDIO??'public/audio'
await mkdir(folder,{recursive:true})
const rnd=randomSeries()
const rand=()=>rnd()*2-1
const walked={street:[[.3,29,.37,.17]],home:[[6.3,17,.55,.14]],college:[[.7,29,.64,.12]],
  hospital:[[.4,14,.52,.16],[17,21,.51,.11]],burial:[[.35,8,.63,.16],[14,20,.63,.08]]}
function encode(data,id,layer){
  const path=folder+'/'+id+'-'+layer+'.mp3'
  const raw=resolve(scratch,id+'-'+layer+'.raw')
  writeFileSync(raw,Buffer.from(data.buffer,data.byteOffset,data.byteLength))
  const args=['-nostdin','-v','error','-y','-f','f32le','-ar',String(hz),'-ac','1','-i',raw,
    '-ar','24000','-b:a','56k',path]
  const p=spawnSync('ffmpeg',args,{stdio:'inherit',timeout:30000})
  unlinkSync(raw)
  console.log(path,p.status)
  if(p.status!==0)throw Error('Encoding '+path+' failed')
}
function hit(buf,t,freq,amount,tail,hiss){
  let low=0
  const offset=Math.round(t*hz)
  for(let i=0;i<tail*hz&&i+offset<buf.length;i++){
    const u=i/hz
    low+=.14*(rand()-low)
    buf[i+offset]+=amount*ramp(0,.002,u)*Math.exp(-6*u/tail)*
      (Math.sin(tau*freq*u)+.26*Math.sin(tau*freq*1.85*u)+hiss*low)
  }
}
for(const [id,{duration}] of Object.entries(book.sites)){
  if(id==='river'){
    const start=shots.find(s=>s.id==='room').time*hz
    for(const stem of ['air','feet'])encode(soundscape(stem).subarray(start,start+duration*hz),id,stem)
    continue
  }
  const air=new Float32Array(hz*duration),feet=new Float32Array(air.length)
  const inside=['hospital','home'].includes(id)
  let wind=0,crackle=0
  for(let i=0;i<air.length;i++){
    const t=i/hz
    wind+=.018*(rand()-wind)
    crackle+=.37*(rand()-crackle)
    air[i]=wind*(.23+.05*Math.sin(t*1.2))*(inside?.42:1)
    if(id==='street')air[i]+=crackle*.032*(.5+ramp(6,14,t))
  }
  if(id==='street')for(let i=0;i<170;i++)hit(air,rnd()*duration,120+rnd()*145,.021*rnd(),.12,2.8)
  if(id==='home')for(const t of [6.96,7.28,7.57,9.85,10.19])hit(air,t,107,.22,.37,2.1)
  if(id==='college')for(const t of [2.2,6.82,10.14,13.6,17.84,22.48,27.39])hit(air,t,713,.081,.56,.29)
  if(id==='hospital')for(const t of [5.8,9.39,14.6,17.9,18.29])hit(air,t,459,.037,.27,.47)
  if(id==='burial')for(let i=0;i<28;i++)hit(air,rnd()*duration,76,.043,.49,3.03)
  for(const [a,b,interval,vol] of walked[id]){
    for(let t=a;t<b;t+=interval+.045*rand()){
      hit(feet,t,73+18*rnd(),vol,.31,1.55)
      hit(feet,t+.07,121+19*rnd(),vol*.26,.2,2.28)
    }
  }
  for(let i=0;i<air.length;i++)air[i]*=ramp(0,.22,i/hz)*ramp(duration,duration-.47,i/hz)
  encode(air,id,'air')
  encode(feet,id,'feet')
}

rmdirSync(scratch)
