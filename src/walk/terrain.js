export const materials={
  paving:{asset:'cobblestone_floor_02',repeat:3.2,tint:0xddd6cb,bump:.86},
  earth:{asset:'brown_mud_03',repeat:4.4,tint:0xc8b9a4,bump:.7},
  wood:{asset:'dark_wooden_planks',repeat:2.35,tint:0xe0cdbb,bump:.69},
  brick:{asset:'brick_wall_02',repeat:2.6,tint:0x9bafbe,bump:.82},
  rubble:{asset:'plaster_stone_wall_02',repeat:3.8,tint:0xb7b1a5,bump:.78},
  plaster:{asset:'painted_plaster_wall',repeat:3.8,tint:0xe1dbcb,bump:.58}
}
export const city={
  walls:[-79,79,-84,109],quay:[6,-84],edge:-73,
  grids:[[84,105],[59,76],[33,51],[7,25],[-19,-1],[-45,-27],[-66,-54]],
  columns:[10,24,38,54,68],depth:8,gate:-49,gateGap:5.4,seed:193712,
  streetWidth:12,blockWidth:6.3,limit:33,actorLimit:29,quayLimit:42,castLimit:420,crowdLimit:1152,
  portraitRange:9.8,shadowMargin:4.2,detailZoomLimit:1.5,
  eye:1.59,step:2.35,run:4.9,skyHeight:63,renderScale:1.45,
  motionPixels:1920*1080,lowPixels:1100*632,shadowSize:2048,shadowExtent:24
}
export const heightAt=(x,z)=>Math.min(0,.105*Math.floor(z-city.edge+.5))
