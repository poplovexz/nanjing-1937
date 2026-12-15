import {mix,ramp} from './score.js'

// All dimensions are metres in the portrait's unrotated coordinate system.
// The last section sits inside the gown. Keep chin and throat independent.
const neck={
  start:-.087,base:-.137,centre:-.014,depth:.055,width:.06,
  collar:-.188,flare:.005,chin:[.046,.026],nape:[-.032,-.066]
}
export const lid={
  span:.0152,bow:.0022,corner:.00055,aperture:.0106,
  width:1.29,rise:.00115,crease:.00028,edge:-.0012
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

// A continuous upper and lower lid over the eye socket. The crease runs
// through the lash roots and recedes toward the outer canthus.
export const lashLine=(u,shape)=>shape.seam+lid.bow*u*u+lid.corner*u
export const lidRadius=(u,y)=>Math.hypot(u/lid.width,(y+.0012)/lid.aperture)
export function lidSurface(u,y,shape){
  const d=y-lashLine(u,shape)
  const dome=shape.depth+lid.rise-.00485*u*u-.0025*u
  const pad=.00114*Math.exp(-(((d-.004)/.0041)**2))
  const fold=lid.crease*Math.exp(-((d/.00071)**2))
  return dome+pad-fold+.11*d-.00076*ramp(0,.006,-d)
}
export function repose(x,y,z,eye,shape){
  if(y<neck.start)return restingNeck(x,y,z)
  const u=(Math.abs(x)-eye)/lid.span
  const r=lidRadius(u,y)
  if(r>1.42||z<.068)return [x,y,z]
  const blend=ramp(1.42,.97,r)*ramp(.068,.081,z)
  const surface=lidSurface(u,y,shape)+lid.edge*ramp(.925,.67,r)
  return [x,y,mix(z,surface,blend)]
}
