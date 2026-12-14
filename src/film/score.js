export const shots=[
  {id:'intro',time:0,name:'中山码头',place:'南京下关'},
  {id:'room',time:5,name:'闯入民宅',place:'南京城内'},
  {id:'road',time:14,name:'押往下关',place:'通往江岸的街道'},
  {id:'quay',time:22,name:'江岸拘押',place:'下关 · 中山码头'},
  {id:'bound',time:30,name:'被强行捆绑',place:'下关 · 中山码头'},
  {id:'bank',time:36,name:'集体屠杀',place:'下关 · 中山码头'},
  {id:'smoke',time:44,name:'纵火灭迹',place:'下关 · 中山码头'},
  {id:'water',time:50,name:'幸存者的回忆',place:'长江'},
  {id:'end',time:57,name:'史料出处',place:'南京'}
]
export const length=64
export const events={sit:23.1,tie:31.2,attack:38.25,fire:43.75,step:.55}
export const soundCues=[.03,.15,.28,.37,.53,.84,1.11,1.26,1.36,1.59,1.72,1.9,2.32,2.43,2.57,2.78,2.96,3.1].map(n=>events.attack+n)
export const labels=[
  [5,9.3,'下午三时左右，一名日本兵闯进一户南京市民家中。'],
  [9.3,14,'他向屋里两兄弟挥手，要他们跟着走。'],
  [14,18.2,'日军将抓来的南京市民押往下关。'],
  [18.2,22,'兄弟俩被带到了长江边的中山码头。'],
  [22,26,'据幸存者回忆，到达时已有数千人被抓到这里。'],
  [26,30,'日军命令他们在江边坐下。'],
  [30,36,'日军从人群后面捆绑被押的市民。'],
  [36,38.25,'日军将被押的市民围在江岸。'],
  [38.25,44,'日军向人群扫射，大批市民在江边遇害。'],
  [44,50,'扫射之后，日军又纵火焚尸，企图毁灭证据。'],
  [50,53.6,'那位幸存的裁缝叫刘永兴，当时二十四岁。'],
  [53.6,57,'他跳江幸存，弟弟却遇害了。']
]
export const references=[
  ['侵华日军南京大屠杀遇难同胞纪念馆','刘永兴关于中山码头集体屠杀的证言','https://www.19371213.com.cn/sylm/xwzx/202601/t20260114_5766258.html'],
  ['中共江苏省委新闻网','刘永兴曾外孙女谢静雯讲述家族记忆','https://zgjssw.gov.cn/yaowen/202612/t20261214_8600965.shtml']
]
export const frameAt=t=>shots.findLastIndex(s=>t>=s.time)
export const config={rate:24,previewPixels:2304000,seed:193712,shadowSize:2048,fade:.44,level:.52,audioRate:48000,jpegQuality:.956}
export const ramp=(a,b,t)=>{
  const x=Math.min(1,Math.max(0,(t-a)/(b-a)))
  return x*x*(3-2*x)
}
export const mix=(a,b,f)=>a+(b-a)*f
export const tau=Math.PI*2
export const randomSeries=(seed=config.seed)=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
