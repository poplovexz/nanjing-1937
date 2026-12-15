import * as T from 'three'
import {atelier,tailoring} from './needle.js'

// A single inert costume silhouette. No articulating parts or interactions.
const silhouette=[
  [-.49,0,0,.03],[-.487,.056,.024,.03],[-.465,.056,.024,.03],
  [-.26,.031,.023,.006],[-.2,.026,.023],[-.16,.032,.025],
  [-.09,.032,.026],[-.082,.051,.024,.019],[-.014,.051,.024,.019],
  [-.009,.028,.023],[.043,.028,.023],[.049,.024,.022],
  [.252,.022,.02],[.255,.023,.021],[.277,.023,.021],
  [.28,.021,.019],[.407,.018,.018],[.417,.018,.018],[.419,.012,.012],
  [.612,.012,.012],[.63,.014,.014],[.64,.014,.014],[.642,0,0]
]
const leather=0x523924,wood=0x703e24,iron=0x343231
export function stageProp(){
  const k=atelier()
  const shell=tailoring(silhouette,0,12)
  k.add(shell,(x,y,z)=>{
    const band=y<-.471||y>.407||y>.254&&y<.279||y>-.169&&y<.047&&x<.002
    return new T.Color(band?iron:wood).multiplyScalar(.9+.18*Math.sin(z*250+x*305+y*16))
  })
  k.ribbon([[.055,-.41,0],[.119,-.169,0],[.124,.013,0],[.088,.232,0],[.017,.398,0]],.027,.005,leather,[0,0,1])
  return k.close()
}
export const propPose={
  front:{center:[.016,.232,.323],tilt:-.826,variation:.125,offset:.022},
  back:{center:[-.204,.19,-.211],tilt:.216,variation:.012,offset:.012},
  accent:[0,silhouette.at(-1)[0],0],hands:[-.185,.163]
}
export function forCostume(actor){
  if(!actor.military)return
  const busy=actor.stowed||actor.grab!==undefined||actor.parcel||actor.bind
  return busy?propPose.back:propPose.front
}
