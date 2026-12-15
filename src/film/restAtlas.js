import {mix,ramp} from './score.js'

// The two source images have the same pixel dimensions. Facial landmarks
// are measured in each image, including the full sheet for the four adults.
export const atlasSize=[1254,1254]
export const faces={
  matron:{sheet:2,female:true,anchor:[418,851,548,379,639,793,639,975,1233,154],
    tone:0xcc9a7e,jaw:1.015,cheek:1.024,age:.57},
  worker:{sheet:1,anchor:[214,423,233,167,323,345,319,431,568,69],
    tone:0xb18169,jaw:1.074,cheek:1.035,age:.66},
  young:{sheet:1,anchor:[217,429,872,806,325,991,325,1082,1208,69],
    tone:0xbc896e,jaw:1.006,cheek:.984,age:.2},
  woman:{sheet:1,female:true,anchor:[845,1046,260,191,949,371,949,452,563,66],
    tone:0xd19e82,jaw:.978,cheek:1,age:.29},
  elder:{sheet:1,female:true,senior:true,anchor:[847,1067,885,804,956,1002,952,1097,1222,74],
    tone:0xba8b71,jaw:1,cheek:1.02,age:.94}
}
// Local millimetres. Reference closed seam, brow, nostrils, mouth, jaw,
// half mouth width, and corneal depth in the underlying adult head meshes.
const landmarks={
  male:[-3.9,15,-45,-73,-115,23,93.3],
  female:[-3.6,14,-40,-63,-100,21,91.3],
  senior:[-3.8,13,-43,-64,-104,21,93]
}
const segment=(a,b,y)=>mix(a[1],b[1],Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))))
function series(rows){
  return y=>{
    let i=1
    while(i<rows.length-1&&y>rows[i][0])i++
    return segment(rows[i-1],rows[i],y)
  }
}

export function register(style,eye){
  const [lash,brow,nose,mouth,chin,lip,depth]=landmarks[style.senior?'senior':style.female?'female':'male']
  const [left,right,eyes,brows,nx,ny,mx,my,cy,half]=style.anchor
  const mid=(left+right)/2,scale=(right-left)/(2*eye*1000)
  const center=series([[mouth,mx],[nose,nx],[lash,mid]])
  const height=series([[chin,cy],[mouth,my],[nose,ny],[lash,eyes],[brow,brows],
    [brow+54,brows-48*scale]])
  const width=series([[mouth,half/lip],[nose,scale*.989],[lash,scale],[brow,scale*.982]])
  const sample=(px,py,pz)=>{
    const x=px*1000,y=py*1000,z=pz*1000,r=Math.abs(x)
    const spread=width(y)
    const u=center(y)+x*spread*(1-.145*ramp(36,72,r))
    const v=height(y)
    const cell=atlasSize[1]/2
    const top=style.sheet===2?0:Math.floor(eyes/cell)*cell
    const fade=ramp(36,71,z)*ramp(69,50,r)*ramp(chin+2,chin+17,y)*ramp(62,48,y)*ramp(68,54,r+Math.max(0,y-23)*.94)
    const perimeter=ramp(1.97,1.58,Math.abs(u-mid)/((right-left)*.5))*ramp(0,6*scale,v-top)
    return [u/atlasSize[0],1-Math.max(top,v)/atlasSize[1],fade*perimeter]
  }
  return {sample,depth:depth/1000,seam:lash/1000,eye}
}
