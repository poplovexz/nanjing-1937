import {locations,localMoments} from '../tour/chapters.js'
import {shots,labels} from '../film/score.js'

export const prefs={
  open:'street',seek:2,speeds:[1,.75,.5],
  view:{longEdge:2048,pixelBudget:2100000,slowBudget:860000,mobileBudget:1100000,
    shadow:1536,distant:8,zoom:1.26,field:43,portrait:57,near:.046,far:340,panSpeed:1,
    pitchMax:Math.PI*.49,pitchMin:.09,aimTime:440,stationaryHz:12},
  pin:{margin:6,offset:13},slowFrame:74,noticeTime:2700
}
const definitions={
  room:{title:'闯入民宅',where:'南京城内',focus:[0,1.19,-.36],eye:[.28,1.69,3.53],zoom:[1.05,5.3],
    limit:[[-1.93,.58,-1.73],[1.93,1.75,1.15]],still:3.52,
    points:[
      ['闯入的日军士兵',{person:0},'据刘永兴回忆，当天下午约三时，一名日军士兵进了他们家，向兄弟二人招手，示意他们跟他走。'],
      ['被带走的兄弟',{person:1},'刘永兴当年二十四岁，是一名裁缝。场景用两个虚构的成年人物表现他和弟弟被带走的经过。']
    ]},
  road:{title:'押往下关',where:'南京城内 · 通往江岸的街道',focus:[-2.2,1.03,0],eye:[2.45,2.21,5.74],zoom:[1.4,13],
    limit:[[-10,.25,-2.3],[4,3.1,2.3]],still:2.34,
    points:[
      ['被押市民',{person:2},'兄弟二人被带到了下关中山码头。这段街道用来衔接民宅与码头，证言未给出沿途的具体街名。'],
      ['押解队伍',{person:17},'队伍中的人物、衣着、间隔和经过的建筑均为示意。无法从画面推断当时队伍的实际人数。']
    ]},
  quay:{title:'中山码头',where:'南京下关 · 江岸拘押',focus:[-.8,1.21,-2.2],eye:[-8.9,4.68,-8.61],
    still:1,points:[
      ['被押市民',[-2.75,1.81,-2.82],'据幸存者刘永兴回忆，他们到达中山码头时，江边已有数千名被抓来的人。画面只展示其中一部分人群。'],
      ['江岸栈桥',[7.62,1.08,4.39],'刘永兴指明了下关中山码头这一地点。栈桥、石阶和江面船只用于交代空间关系，具体形制未经现场测绘。'],
      ['日军看守',[.3,2.65,-7.31],'刘永兴回忆，日军命令被抓来的人在江边坐下。画面中人物的站位、人数与动作均为示意。']
    ]},
  bound:{title:'江边捆绑',where:'南京下关 · 中山码头',focus:[0,.97,-1.34],eye:[2.94,2.14,-2.98],
    still:2.06,points:[
      ['被拘押的市民',[0,1.37,-1],'刘永兴回忆，日军命令人们在江边坐下，随后从后面捆绑他们。'],
      ['江岸人群',[-4.14,1.07,-3.2],'模型用不同的动作表现被拘押的人群。每个人的动作和相貌均为创作，并未据此辨认具体遇难者。']
    ]},
  bank:{title:'集体屠杀',where:'南京下关 · 中山码头',focus:[-2,1.01,-3.48],eye:[-9.7,4.97,6],
    still:.84,points:[
      ['遇难现场',[-1.48,.8,-2.3],'据刘永兴的证言，日军向江边人群扫射。画面用人群倒伏表现这一经过。模拟声音、动作和时长不能用来还原现场的精确细节。'],
      ['幸存者的经历',[1.1,.46,.19],'据曾外孙女谢静雯转述，扫射时，刘永兴跳入长江，侥幸生还。他的弟弟在这次屠杀中遇害。',1]
    ]},
  smoke:{title:'纵火灭迹',where:'南京下关 · 中山码头',focus:[.02,1.24,-2.65],eye:[-4.26,2.5,10.96],
    still:2.61,points:[
      ['江岸烟火',[.41,1.08,-1.76],'刘永兴回忆，扫射后日军纵火焚烧遇难者遗体，企图毁灭证据。这里用烟雾和火光表现。']
    ]},
  water:{title:'幸存者的回忆',where:'南京下关 · 长江',focus:[.16,.06,5.7],eye:[1.79,.74,3.74],zoom:[.71,10],
    limit:[[-4,-.04,3],[4,1.5,9]],still:2.19,points:[
      ['江上的布帽',{hat:true},'刘永兴跳入长江后生还，弟弟却没能回来。漂浮的布帽是为悼念遇难者加入的意象，证言中没有提到这件物品。',1]
    ]}
}
const shore={zoom:[2.1,31],limit:[[-16,.21,-6.5],[16,4.25,7.2]]}
const waterfront=shots.flatMap((shot,i)=>definitions[shot.id]?
  [{...shore,...shot,...definitions[shot.id],until:shots[i+1].time}]:[])
export let site,moments,first,last
export function choose(id){
  site=locations.find(s=>s.id===id)??locations[0]
  moments=site.id==='river'?waterfront:localMoments(site)
  first=moments[0].time
  last=moments.at(-1).until
}
choose(prefs.open)
export const at=id=>moments.find(m=>m.id===id)
export const momentAt=t=>moments.find(m=>t<m.until)??moments.at(-1)
export const captionAt=t=>momentAt(t).caption??labels.find(([a,b])=>t>=a&&t<b)?.[2]??labels.at(-1)[2]
export const limitTime=t=>Math.min(Math.max(t,first),last)
export const anchor=(pos,frame)=>{
  if(Array.isArray(pos))return pos
  if(pos.hat)return frame.hat
  const person=frame.list[pos.person]
  return [person.x,(person.floor??0)+1.87,person.z]
}
export const sensitive=t=>site.id==='home'?t>=moments[1].time&&t<moments[2].time:
  site.id==='river'&&t>=at('bound').time&&t<at('water').time
export const resumeTime=()=>site.id==='river'?at('water').time:moments.at(-1).time
