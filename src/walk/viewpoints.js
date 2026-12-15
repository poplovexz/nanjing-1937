// A saved walking position, in city metres. Angles are radians, zoom is a field-of-view ratio.
import {gownName,patientName} from '../tour/bedPose.js'
const bedside={time:187.25,x:13.87,z:-13.64}
const nearBed=3
const portrait={subject:patientName(nearBed),distance:.593,verticalOffset:-.022,minimumZoom:.34,
  pitchMin:-1.54,pitchMax:-.41}
const upperBody={...portrait,subject:gownName(nearBed)}
export const viewpoints=[
  {id:'guard',title:'绸缎铺前的日军',time:3.2,x:-1.65,z:97.032,yaw:-.837,pitch:-.104,zoom:.618},
  {id:'crowd',title:'街口的拦截',time:.23,x:.074,z:99.159,yaw:.037,pitch:-.162,zoom:.687},
  {id:'onlookers',title:'逃难的市民',time:1.21,x:2.01,z:97.2,yaw:.013,pitch:-.153,zoom:.59},
  {id:'cloth',title:'搬走店里的货物',time:6.74,x:-3.15,z:97.39,yaw:-1.18,pitch:-.156,zoom:.62},
  {id:'truck',title:'街旁的货车',time:8.24,x:.24,z:87.37,yaw:-2.46,pitch:-.064,zoom:.81},
  {id:'avenue',title:'城南街道的冬树',time:7.11,x:-1.6,z:93.41,yaw:.54,pitch:.245,zoom:1},
  {id:'fuzimiao',title:'夫子庙 · 天下文枢',time:28.7,x:17.65,z:95.62,yaw:.651,pitch:.159,zoom:.704,landmark:true},
  {id:'qinhuai',title:'文德桥 · 泮池照壁',time:28.7,x:19.98,z:83.13,yaw:2.377,pitch:-.047,zoom:.763,landmark:true},
  {id:'suiyuan',title:'金陵女子文理学院 · 随园',time:129.1,x:-19.93,z:15.96,yaw:-Math.PI/2,pitch:.148,zoom:.922,landmark:true},
  {id:'ward',title:'鼓楼医院病床',...bedside,yaw:1.514,pitch:-.409,zoom:.896},
  {id:'face',title:'患者面部近看',...bedside,yaw:.62,pitch:-1.14,zoom:.581,orbit:portrait},
  {id:'gown',title:'病衣与袖口近看',...bedside,yaw:.37,pitch:-1.16,zoom:.821,
    orbit:{...upperBody,distance:1.059,verticalOffset:-.078}},
  {id:'hands',title:'患者双手近看',...bedside,yaw:.06,pitch:-1.34,zoom:.67,
    orbit:{...upperBody,distance:.93,verticalOffset:-.284}},
  {id:'transfer',title:'送医与救治',time:184.6,x:17.77,z:-10.61,yaw:-1.992,pitch:-.417,zoom:.767},
  {id:'quay',title:'中山码头江岸',time:245.53,x:-2.84,z:-73.34,yaw:.94,pitch:-.142,zoom:.86}
]
export function placeEye(town,{x,z,yaw,pitch,zoom,orbit}){
  Object.assign(town.pos,{x,z,yaw,pitch,orbit})
  town.zoom(0)
  town.zoom(zoom-1)
}
