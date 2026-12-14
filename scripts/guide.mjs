import {chapters,idsFor} from '../src/chapters.js'
import {timeline,records} from '../src/sources.js'
import {writeFile} from 'node:fs/promises'
import {indexLabel} from '../src/config.js'

const link=id=>'['+records[id].title+']('+records[id].url+')'
const stamp=(c,i)=>indexLabel(i)+'　'+c.title
const blocks=[
  '# 南京 · 1937　史料导读',
  '1937年12月13日，侵华日军攻占南京。此后六个多星期，日军在城内外大规模屠杀平民和放下武器的军人，强奸妇女，抢劫和焚烧民宅、商铺。1947年南京审判战犯军事法庭在谷寿夫案判决中认定，被害总数达30万人以上。参见'+link('street')+'所在的纪念馆专题及'+link('trial')+'。',
  '本导读选取六处场景，先看一条街和一个家庭的遭遇，再看沿江集体屠杀、收容救治及收殓工作。地点之间不构成连续路线。部分材料涉及性暴力和杀戮，原始网页可能含有令人不适的影像。',
  '## 日期与事件',
  ...timeline.map(([date,text,key])=>'**'+date+'**　'+text+'　'+link(key)),
  '## 六处场景'
]
chapters.forEach((c,i)=>{
  blocks.push('### '+stamp(c,i),c.date+'　｜　'+c.place,c.context,
    ...c.points.map(p=>'**'+p.label+'**　'+p.text+'　'+p.sources.map(link).join('、')),
    '> 复原边界　'+c.limit,
    ...idsFor(c).map(id=>'- '+link(id)+'　'+records[id].owner+'。'+records[id].note))
})
blocks.push('## 材料是怎样形成的',
  '日记写于事发期间，记录中有亲眼所见，也有作者听来的消息。口述证言呈现具体个人的遭遇。战后调查表和法院笔录又有各自的提问、登记与核对方式。它们的细节有时会不同。',
  '例如，陆李秀英在1946年讯问笔录里说遇害时怀孕六个月，纪念馆刊出的接诊回忆写作七个月。两者都记述她在日军施暴后重伤、被送医并失去腹中孩子。场景没有选定一个孕期数字。见'+link('testimony')+'和'+link('ward')+'。',
  '收殓表记的是特定组织、地点、时段的掩埋工作，不能和法院认定的遇难人数相加。调查委员会登记的案件数也不等于被害人数。见'+link('numbers')+'、'+link('inquiry')+'和'+link('trial')+'。',
  '档案图版请通过资料条目的链接查阅档案馆、纪念馆发布的原页。复原图像系独立制作的 AI 辅助示意。请勿将其当作档案照片、现场测绘或特定个人的真实肖像。')
await writeFile('study/史料导读.md',blocks.join('\n\n')+'\n')
