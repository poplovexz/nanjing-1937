import {stops} from '../../src/walk/route.js'
import {config} from '../../src/film/score.js'
import {settings} from '../../src/config.js'

export const rate=config.rate
export const size=settings.frame
export const title='南京大屠杀 · 城内与江岸'
export const description='三维情境推演，非历史实拍。空间与时间均作压缩。全片为合成中文旁白。'
export const record={
  proofWidth:768,quality:.945,parallel:3,fade:.88,airFog:.0129,
  subtitleHeight:70,creditLength:6,margin:164,
  audioRate:48000,loudness:-17,tempoLimit:1.16
}
// Each pair gives the camera and its target in city metres at the start and end of a take.
// The first time is local to the matching part of the walking exhibition.
const takes=[
  ['roofs','南京城','street',5,8,47,[11,24,117,-4,6,47],[4.5,16,102,-3,4,38],{air:true}],
  ['street','城南街市','street',0,7,52,[-.73,2.25,102,.7,1.25,95],[.15,1.83,99.89,1,1.23,93]],
  ['goods','沿街商铺','street',4.95,6,45,[-.67,1.63,98.77,-3.98,1.17,96.08],[-1.28,1.72,98.32,-3.75,1.18,95.62]],
  ['fire','城南街区','street',4,7,52,[.32,1.98,99,4.12,1.76,93.8],[-.46,2.35,96.9,4.45,2.22,92.8]],
  ['home','新路口五号','home',7.5,7,52,[3.3,1.75,69.63,7.84,1.18,69.58],[4.18,1.77,69.14,8.22,.84,69.59]],
  ['lane','逃难的街巷','lane',5.62,6,45,[-1.6,1.57,56.66,-8.49,1.12,54.92],[-1.86,2.29,55.94,-8.74,.91,54.69]],
  ['stall','五条巷','stall',9.09,7,52,[-.52,1.88,42.1,0,1.09,37.82],[1.04,1.66,41.49,3.09,.92,37.78]],
  ['search','五条巷附近','stall',15.2,6,43,[3.23,2.51,34.9,-1.42,1.12,30.2],[2.45,2.07,30.13,-1.76,1.13,26.61]],
  ['refuge','金陵女子文理学院','college',11,8,52,[-8.51,1.8,16.88,-13.39,1.19,12.82],[-10.09,1.67,14.94,-12.48,1.23,12.2]],
  ['hospital','鼓楼医院','hospital',14.1,7,53,[19.44,2.38,-10.68,16.16,1.19,-10.09],[18.21,2.07,-10.75,15.97,1.104,-10]],
  ['gate','通往下关的街道','river',9.5,7,45,[-2.95,2.49,-40.43,.18,1.21,-47.38],[-2.44,2.09,-48.7,.15,1.17,-56.5]],
  ['shore','下关 · 中山码头','river',23,8,44,[12.92,4.03,-71.43,4.39,.57,-79.52],[10.25,3.49,-71.91,3.99,.28,-79.86]],
  ['bank','中山码头江岸','river',31,8,42,[-4.88,2.73,-72.52,3.72,.55,-79.77],[-3.91,3.55,-71.75,4.43,.06,-79.87]],
  ['water','南京长江沿岸','river',39,7,48,[-6.06,3.8,-73.29,2.85,.6,-84.6],[-8.72,4.83,-73.91,1.53,.6,-87.25]],
  ['burial','南京城郊','burial',16.7,8,49,[-30.94,1.94,-64.57,-35.24,1.01,-60.73],[-32.13,1.72,-63.24,-35.65,.81,-60.86]],
  ['city','南京城与长江','burial',32,10,47,[-19,16,-109,0,2,-49],[-25,29,-132,0,3,-45],{air:true}]
]
let elapsed=0
export const shots=takes.map(([id,place,chapter,local,length,fov,from,to,extra])=>{
  const start=elapsed
  elapsed+=length
  const origin=stops.find(s=>s.id===chapter).start+local
  return {id,place,start,length,origin,fov,from,to,...extra}
})
export const runTime=elapsed
export const duration=runTime+record.creditLength
export function lens(shot,time){
  const u=Math.min(1,Math.max(0,time/shot.length))
  const w=u*(.72+.28*u*(3-2*u))
  const point=shot.from.map((v,i)=>v+(shot.to[i]-v)*w)
  return {eye:point.slice(0,3),aim:point.slice(3),air:shot.air,fov:shot.fov,
    fog:shot.air?record.airFog:shot.fog,focus:shot.focus}
}
