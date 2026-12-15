import {mix,ramp} from './score.js'

// Landmarks in the source atlas (pixels). Eyelids, nostrils and lip seam are
// registered separately because their ratios differ between the four meshes.
const atlas={width:1536,height:1024}
const portraits={
  stern:  [128,257,202,168,195,298,194,358,450,51,1.02],
  broad:  [511,647,195,152,582,285,582,351,448,60,1.09],
  worker: [898,1028,205,162,966,305,965,368,454,52,.98],
  elder:  [1282,1417,200,163,1353,301,1351,372,458,55,1.04],
  woman:  [133,266,727,686,202,821,202,881,967,49,.97],
  matron: [519,652,719,672,588,816,586,881,971,52,1.08],
  senior: [902,1033,726,684,967,822,967,885,966,49,1.01],
  young:  [1282,1417,717,678,1350,816,1349,877,974,48,.97]
}
// Local coordinates of the eye opening, brow, nose, mouth and jaw in mm.
const anatomy={
  male:[-4.2,2.1,15,-46,-73,-115,23,93.3],
  older:[-5.5,1.2,14,-49,-75,-109,22,91.9],
  female:[-3.8,3,14,-41,-63,-100,21,91.3],
  senior:[-4.3,.9,13,-44,-64,-104,21,93]
}
const lerp=(a,b,t)=>mix(a,b,Math.max(0,Math.min(1,t)))
function curve(rows){
  return y=>{
    let i=1
    while(i<rows.length-1&&y>rows[i][0])i++
    const [a,l]=rows[i-1],[b,r]=rows[i]
    return lerp(l,r,(y-a)/(b-a))
  }
}
export function likeness(style,raw){
  const old=style.age==='old'
  const model=style.female?old?'senior':'female':old?'older':'male'
  const [lo,hi,brow,nose,mouth,chin,lip,depth]=anatomy[model]
  const [left,right,eye,browY,noseX,noseY,mouthX,mouthY,chinY,half,jaw]=portraits[style.face]
  const mid=(left+right)/2,eyeScale=(right-left)/(2000*raw.eye)
  const center=curve([[mouth,mouthX],[nose,noseX],[lo,mid]])
  const height=curve([[chin-10,chinY+15],[chin,chinY],[mouth,mouthY],[nose,noseY],
    [lo,eye+10],[hi,eye-10],[brow,browY],[74,eye-163]])
  const width=curve([[mouth,half/lip],[nose,eyeScale*1.03],[lo,eyeScale]])
  function sample(px,py,pz){
    const x=px*1000,y=py*1000,z=pz*1000,r=Math.abs(x)
    const spread=width(y)
    const u=center(y)+x*spread*(1-.135*ramp(38,76,r))
    const v=height(y)
    const front=ramp(36,70,z)*ramp(75,54,r)*ramp(chin-1,chin+17,y)*ramp(71,45,y)
    const fade=ramp(148,125,Math.abs(u-mid))
    return [u/atlas.width,1-v/atlas.height,front*fade]
  }
  return {sample,jaw,lo:lo/1000,hi:hi/1000,eyeY:(lo+hi)/2000,depth:depth/1000}
}
