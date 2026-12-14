// A saved walking position, in city metres. Angles are radians, zoom is a field-of-view ratio.
export const viewpoints=[
  {id:'guard',title:'绸缎铺前的日军',time:3.2,x:-1.65,z:97.032,yaw:-.837,pitch:-.104,zoom:.618},
  {id:'crowd',title:'街口的拦截',time:.23,x:-.61,z:97.22,yaw:.705,pitch:-.117,zoom:.66},
  {id:'onlookers',title:'逃难的市民',time:1.21,x:2.01,z:97.2,yaw:.013,pitch:-.153,zoom:.59},
  {id:'cloth',title:'搬走店里的货物',time:6.74,x:-3.15,z:97.39,yaw:-1.18,pitch:-.156,zoom:.62}
]
export function placeEye(town,{x,z,yaw,pitch,zoom}){
  Object.assign(town.pos,{x,z,yaw,pitch})
  town.zoom(0)
  town.zoom(zoom-1)
}
