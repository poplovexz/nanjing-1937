import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {shots,duration,runTime,size,record,title,description} from './shots.js'
import {sources} from './references.js'
export const root=resolve(process.env.DOC_DIR??'output/documentary')
export const stem='nanjing-1937'
const cues=JSON.parse(await readFile('scripts/documentary/captions.json','utf8'))
const {width:w,height:h}=size
const {margin,subtitleHeight}=record
const center=w/2
const ass=[]
const serif='Noto Serif CJK SC',sans='Noto Sans CJK SC'
const ivory='&H00EBF3F7',sand='&H00B7D5E3',white='&H00FFFFFF'
const styles=[
  ['Place',serif,86,ivory,1,7,1.6],['Source',sans,53,sand,0,7,1],
  ['Stamp',sans,50,ivory,0,9,1.4],['Title',serif,202,ivory,1,7,1.6],
  ['Deck',serif,87,ivory,0,7,1],['Caption',sans,subtitleHeight+26,white,0,5,2.5],
  ['Credit',sans,66,ivory,0,5,0],['Dedication',serif,116,ivory,1,5,0],
  ['Shape',sans,24,ivory,0,7,0]
]
const pad=(n,width=2)=>String(n).padStart(width,'0')
function time(t,srt=false){
  const rate=srt?1000:100
  const value=Math.round(t*rate)
  const whole=Math.floor(value/rate)
  return [pad(Math.floor(whole/3600),srt?2:1),pad(Math.floor(whole/60)%60),pad(whole%60)].join(':')+
    (srt?',':'.')+pad(value%rate,srt?3:2)
}
const event=(start,end,style,x,y,body,tags='',layer=3)=>{
  const pos=String.raw`\pos(${x},${y})`
  ass.push(`Dialogue: ${layer},${time(start)},${time(end)},${style},,0,0,0,,{${pos}${tags}}${body}`)
}
const fading=(fadeIn,fadeOut)=>String.raw`\fad(${fadeIn},${fadeOut})`
const box=(s,e,x,y,width,height,hex,alpha,fx='',layer=1)=>{
  const ink=String.raw`\p1\1c&H${hex}&\1a&H${alpha}&\shad0\bord0`
  event(s,e,'Shape',x,y,`m 0 0 l ${width} 0 ${width} ${height} 0 ${height}`,ink+fx,layer)
}
const ink='121416',brick='4339B7'
function typeset(){
  const opening=shots[0]
  const fx=fading(680,750)
  box(0,opening.length,0,0,w,h,ink,'9B',fx,0)
  box(.23,opening.length-.36,margin,783,149,11,brick,'00',fx)
  event(.23,opening.length-.36,'Source',margin,676,'一九三七年冬',fx)
  event(.23,opening.length-.36,'Title',margin-6,850,'南京大屠杀',fx)
  event(.23,opening.length-.36,'Deck',margin,1110,'城内与江岸',fx)
  const note='三维情境推演　·　非历史实拍'
  box(.1,runTime,w-margin-580,111,593,83,ink,'72',fading(360,380))
  event(.1,runTime,'Stamp',w-margin-18,124,note,fading(360,380))
  for(const s of shots.slice(1)){
    const start=s.start+.07,end=s.start+Math.min(4.48,s.length-.42)
    const fade=fading(230,510)
    const label=sources[s.id][0]
    const width=Math.ceil(Math.max(s.place.length*68,label.length*40)+115)
    box(start,end,margin,118,width,214,ink,'52',fade)
    box(start,end,margin,118,10,214,brick,'00',fade,2)
    event(start,end,'Place',margin+43,137,s.place,fade)
    event(start,end,'Source',margin+46,240,label,fade)
  }
  for(const c of cues){
    const y=h-margin-24
    const width=Math.round(c.text.length*(subtitleHeight+5)+104)
    const fade=fading(65,78)
    box(c.start,c.end,Math.round(center-width/2),y-65,width,130,ink,'65',fade)
    event(c.start,c.end,'Caption',center,y,c.text,fade)
  }
  const credits=[
    ['Dedication',770,'悼念南京大屠杀遇难同胞'],
    ['Credit',1130,'史料来源　中国第二历史档案馆　·　南京市档案馆'],
    ['Credit',1230,'侵华日军南京大屠杀遇难同胞纪念馆'],
    ['Credit',1460,'三维情境推演　 / 　中文合成旁白']
  ]
  box(runTime,duration,0,0,w,h,ink,'00',fading(230,450),0)
  box(runTime,duration,center-77,955,154,9,brick,'00',fx)
  for(const [style,y,text] of credits)event(runTime,duration,style,center,y,text,fx)
}
export async function titles(){
  await mkdir(root,{recursive:true})
  const srt=cues.map(({start,end,text},i)=>[i+1,time(start,true)+' --> '+time(end,true),text].join('\n')).join('\n\n')
  await writeFile(join(root,stem+'-zh.srt'),srt+'\n')
  const chapters=[';FFMETADATA1','title='+title,'comment='+description]
  for(const s of [...shots,{place:'悼念遇难同胞',start:runTime,length:duration-runTime}]){
    chapters.push('[CHAPTER]','TIMEBASE=1/1000','START='+s.start*1000,'END='+(s.start+s.length)*1000,'title='+s.place)
  }
  await writeFile(join(root,'chapters.ffmeta'),chapters.join('\n')+'\n')
  typeset()
  const style=styles.map(([name,font,fs,color,bold,align,border])=>
    `Style: ${name},${font},${fs},${color},${color},&H6F141110,&H86000000,${-bold},0,0,0,100,100,0,0,1,${border},${border},${align},0,0,0,1`)
  const body=['[Script Info]','ScriptType: v4.00+','PlayResX: '+w,'PlayResY: '+h,
    'ScaledBorderAndShadow: yes','YCbCr Matrix: TV.709','WrapStyle: 2','','[V4+ Styles]',
    'Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding',
    ...style,'','[Events]','Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text',...ass]
  await writeFile(join(root,'titles.ass'),body.join('\n')+'\n')
}
