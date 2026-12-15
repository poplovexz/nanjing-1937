import {inTemple,onCampus} from './districts.js'
import {city} from './terrain.js'

// Local set coordinates in the compressed street plan. These are not case locations.
const captions={
  attack:['街上的杀害','日军拦住市民，两人遇害。同行者转身逃离。','程瑞芳在十二月十四日的日记中写到，安全区的街上也有多人被日军杀害，其中多为青年男子。',['diary','diaries']],
  search:['沿街搜捕','日军把巷里的男子押走，家人在身后张望。','易兰英回忆，闯入难民区的日军挨户搜捕青壮年男子，随后捆绑押走。',['yi','shore']],
  flight:['火中的住家','日军掠走财物，居民抱着包袱向巷外逃去。','程瑞芳在日记里记下了日军的抢劫和纵火。南京市民战后呈报的财产损失也包括家中器物和经营用的工具。',['loss','diary']],
  sack:['洗劫商铺','日军搬空货架，把抢来的货物装上货车。店主赶过来，被推倒在地。','纪念馆公布的照片中，侵华日军用货车运送从商店抢走的物品。魏特琳的日记也写到日军用卡车运走大件物品。李伯潜的呈文记录了丝织业家庭遭到的抢劫。',['loss','diaries']],
  arson:['日军纵火','日军驱赶店前的市民，在门口纵火。火势蔓延到楼上，住户逃到街上。','程瑞芳记下了日军入屋焚烧家具、房屋起火的情形。战后南京市民申报的损失中，有多户商铺、住宅遭焚毁的记录。',['diaries','diary','loss']],
  raid:['街口截杀','逃难的人被日军截住，两名男子先后遇害。同行的人折回，跪在倒地者身边。','程瑞芳在十二月十四日的日记中记述，街上有不少被日军杀害的市民，其中多为青年男子。遇害经过及亲属反应依据多份材料推演。',['diaries','wu','yi']],
  rob:['抢走随身物品','日军拦住一家人，抢走被褥，赶开试图取回包袱的市民。','魏特琳记下被日军劫走的食物、被褥与钱财。战后市民的损失呈文涉及许多维持生计的日用品。',['loss','diaries']],
  roundup:['从家门口被带走','日军闯入民居，把人从屋内赶到街上，绑住后押走。留在门口的人试图追上去。','易兰英回忆，日军在难民区搜捕、捆绑并押走青壮年男子。刘永兴也讲述过自己和弟弟从家中被带走的经过。',['yi','shore']]
}
export const incidentConfig={
  distance:12.6,voiceRange:8.9,streetRange:5.6,duration:22,viewDistance:6.6,
  openingLead:1.72,secondLoad:6.66,ignition:3.05,spread:7.8,approach:2.4,raidTime:2.65,secondDelay:1.37,
  lorry:{offset:3.23,width:1.95,length:4.72,deck:1.04},
  crossStreets:[80,55,29,3,-23],crossRange:3.8
}
// Main street cues also support reproducible seeking on the narrated walk.
// x, z, scene, start in guided time, facing or side of shop.
const boulevard=[
  [.27,96,'raid',0,1],[-3.72,95.65,'sack',0,-1],[4.18,94.5,'arson',0,1],
  [-2.38,81.7,'rob',18,-1],[2.3,76.8,'roundup',22,1],
  [-4.18,67.5,'arson',28,-1],[-1.64,64,'raid',62,-1],
  [2.8,54.5,'rob',68,1],[-4.18,48,'arson',88,-1],
  [3.94,21,'sack',116,1],[2.28,12,'attack',153,1],
  [-3.8,-3,'rob',158,-1],[-4.18,-10,'arson',162,-1],
  [1.38,-21.7,'raid',197,1],[-4.18,-36,'arson',207,-1],
  [3.7,-59,'rob',224,1]
]
const lanes=[
  [-17,94,'attack'],[17,81,'search'],[-31,54,'flight'],[17,29,'attack'],
  [-31,3,'search'],[32,2,'flight'],[17,-32,'search'],[-31,-28,'attack'],
  [17,97,'rob'],[-17,80,'roundup'],[-17,65,'raid'],[-17,42,'rob'],
  [17,45,'raid'],[-17,-9,'roundup'],[-17,-34,'attack'],
  [-31,96,'sack'],[31,96,'roundup'],[-31,81,'rob'],[31,76,'attack'],
  [-31,68,'arson'],[31,61,'sack'],[-31,39,'raid'],[31,42,'arson'],
  [-31,20,'roundup'],[31,17,'rob'],[-31,-11,'rob'],[31,-15,'raid'],
  [31,-37,'roundup'],[31,-60,'attack'],[17,-60,'flight'],
  [-46,97,'flight'],[46,96,'attack'],[46,79,'rob'],[-46,79,'raid'],
  [-46,62,'sack'],[46,67,'arson'],[46,49,'roundup'],[-46,43,'attack'],
  [-46,28,'rob'],[46,30,'raid'],[-46,13,'arson'],[46,12,'search'],
  [-46,-4,'roundup'],[46,-8,'rob'],[-46,-21,'sack'],[46,-26,'attack'],
  [-46,-39,'raid'],[46,-60,'search'],[-61,94,'rob'],[61,81,'raid'],
  [-61,66,'roundup'],[61,46,'attack'],[-61,35,'raid'],[61,17,'rob'],
  [-61,5,'attack'],[61,-6,'roundup'],[-61,-28,'search'],[61,-34,'raid']
]
// Keep generic vignettes on residential streets, outside both historic sites.
const outerLanes=new Map()
const relocated=lanes.map(([x,z,kind])=>{
  const viewerZ=z+incidentConfig.viewDistance
  if(!inTemple(x,z)&&!onCampus(x,z)&&!inTemple(x,viewerZ)&&!onCampus(x,viewerZ))return [x,z,kind]
  const side=Math.sign(x)
  const i=outerLanes.get(side)??0
  outerLanes.set(side,i+1)
  const [lo,hi]=city.grids[i%city.grids.length]
  const centre=(lo+hi)*.5
  const offset=i>=city.grids.length?-city.blockWidth:0
  const front=['arson','sack'].includes(kind)
  const axis=city.columns.at(-1)+city.depth*.5+3
  return [side*axis,centre+offset,kind,undefined,front?-side:side]
})
export const scenes=[...boulevard,...relocated].map(([x,z,kind,at,side],i)=>{
  const [title,stage,intro,extra]=captions[kind]
  const main=at!==undefined
  const sign=side??(['arson','sack'].includes(kind)?Math.sign(x):x<0?1:-1)
  const bias=kind==='arson'?1.33:kind==='sack'?.8:0
  const lead=at===0&&kind!=='arson'?incidentConfig.openingLead:0
  return {lead,x:main?x:x+bias*sign,z,kind,main,sign,at,id:'side'+i,index:i,title,stage,intro,extra,
    date:'街巷见闻 · 综合推演',limit:
    `街头与支巷中的人物、动作、顺序和现场人数属情境推演。${['raid','attack'].includes(kind)?'遇害方式及声画时点为综合示意，无法据此还原某一案件。':''}同类场景在不同街区出现，不代表多起得到逐一核实的案件。`}
})
const {streetRange,distance,voiceRange,crossRange,crossStreets,duration}=incidentConfig
const gap=(s,p)=>Math.hypot(s.x-p.x,s.z-p.z)
export function sideStreet(x,z,current){
  const p={x,z}
  if(inTemple(x,z)||onCampus(x,z))return
  if(current&&gap(current,p)<voiceRange+1)return current
  if(Math.abs(x)<city.streetWidth*.8)return
  return scenes.filter(s=>!s.main&&gap(s,p)<voiceRange&&Math.abs(x-s.x)<streetRange)
    .sort((a,b)=>gap(a,p)-gap(b,p))[0]
}
export function visibleFrom(s,p){
  if(gap(s,p)>distance)return false
  if(Math.abs(s.x-p.x)<streetRange)return true
  if(s.main&&Math.abs(p.x)<city.streetWidth/2)return true
  return crossStreets.some(z=>Math.abs(p.z-z)<crossRange&&Math.abs(s.z-z)<crossRange)
}
export function syncGuided(elapsed,t){
  elapsed.clear()
  for(const s of scenes)if(s.main&&t>=s.at)elapsed.set(s,Math.min(duration,t-s.at+s.lead))
}
export function advanceStreets(elapsed,p,dt,guidedTime){
  const guided=guidedTime!==undefined
  for(const s of scenes){
    const old=elapsed.get(s)
    if(old===undefined){
      if(guided){
        if(!s.main||guidedTime<s.at)continue
        elapsed.set(s,Math.min(duration,guidedTime-s.at+s.lead))
        continue
      }
      if(!visibleFrom(s,p))continue
    }
    if(old!==duration)elapsed.set(s,Math.min(duration,(old??s.lead)+dt))
  }
}
export function vantage(s){
  const dir=s.z+incidentConfig.viewDistance>city.walls[3]?-1:1
  const x=s.main?0:s.x-(s.kind==='arson'?s.sign:0)
  const z=s.z+dir*incidentConfig.viewDistance
  return {x,z,yaw:Math.atan2(s.x-x,z-s.z),pitch:-.09}
}
