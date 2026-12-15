import {mix,ramp} from './score.js'

// All dimensions are metres in the portrait's unrotated coordinate system.
// The last section sits inside the gown. Keep chin and throat independent.
const neck={
  start:-.087,base:-.137,centre:-.014,depth:.055,width:.06,
  collar:-.188,flare:.005,chin:[.046,.026],nape:[-.032,-.066]
}
export const lid={
  span:.0158,spanFade:.0036,depth:[.074,.089],height:.014,
  line:-.0036,bow:.002,corner:.0006,rise:.0016,crease:.00075
}

function restingNeck(x,y,z){
  const n=neck
  const throat=ramp(...n.chin,z)
  const back=ramp(...n.nape,z)
  const reach=ramp(n.start,n.base,y)*throat
  const root=ramp(n.start,n.base,y)*ramp(n.chin[0]+.005,n.chin[1],z)
  const angle=Math.atan2(x,z-n.centre)
  const width=n.width+n.flare*reach
  return [
    mix(x,width*Math.sin(angle),root),
    y+reach*(n.collar-n.base),
    mix(z,n.centre+n.depth*Math.cos(angle),root*(1-.23*back))
  ]
}

// Shape the rim into a curved closed lid before normals are calculated. Do
// not squash an open eye flat or translate an eyeball through the cheek.
export function repose(x,y,z,eye,shape){
  if(y<neck.start)return restingNeck(x,y,z)
  const l=lid
  const offset=Math.abs(x)-eye
  const arc=offset/l.span
  const across=ramp(l.span+l.spanFade,l.span,Math.abs(offset))
  const band=ramp(l.height,.004,Math.abs(y))*ramp(...l.depth,z)*across
  if(!band)return [x,y,z]
  const line=l.line+l.bow*arc*arc+l.corner*arc
  const opening=y>shape.eyeY?shape.hi+.00045:shape.lo-.00035
  const height=y+(line-opening)*band
  const curve=shape.depth+l.rise-.0058*arc*arc
  const relief=curve-.28*Math.abs(height-line)+l.crease*ramp(line,line+.002,height)
  return [x,height,mix(z,relief,band)]
}
