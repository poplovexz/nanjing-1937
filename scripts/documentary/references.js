import {records} from '../../src/sources.js'
const museum='https://www.19371213.com.cn/'
const history='https://dsb.nanjing.gov.cn/xxcb/201311/t20131105_2084215.html'
const verdict='https://www.saac.gov.cn/zt/2014-12/11/content_77681.htm'
const diary=museum+'information/news/202404/t20240430_4657689.html'
const yi=museum+'information/news/202502/t20250218_5076938.html'
export const sources={
  roofs:['南京党史网 · 南京大屠杀',history],
  street:['战后审判档案',verdict,history],
  goods:['《魏特琳日记》',diary,records.loss.url],
  fire:['《程瑞芳日记》',diary,records.diary.url],
  home:['夏淑琴口述',records.xia.url,records.family.url],
  lane:['巫吉英口述',museum+'sylm/xwzx/202205/t20220526_3429036.html'],
  stall:['易兰英口述',yi],
  search:['易兰英口述',yi],
  refuge:['王瑞颐回忆及难民所记录',records.college.url],
  hospital:['鼓楼医院救治记录与幸存者证词',records.testimony.url,records.ward.url],
  gate:['长江沿岸屠杀史料',records.shore.url],
  shore:['刘永兴口述',records.shore.url],
  bank:['刘永兴口述',records.shore.url],
  water:['刘永兴口述及草鞋峡案档案',records.shore.url,records.lu.url],
  burial:['崇善堂掩埋队工作一览表',records.numbers.url,records.work.url],
  city:['一九四七年谷寿夫案判决书',verdict]
}
