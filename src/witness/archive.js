const museum='侵华日军南京大屠杀遇难同胞纪念馆'
const source=(title,slug)=>[title,'https://www.19371213.com.cn/'+slug,museum]
export const sources={
  diary:source('魏特琳日记摘录 · 1937 年 12 月 15 至 18 日','information/news/202205/t20220519_3422157.html'),
  statement:source('程瑞芳书面证词与战后取证','information/news/202505/t20250506_5140643.html'),
  site:source('南京利济巷慰安所旧址陈列馆 · 场馆简介','lijixiang/introduction/'),
  system:source('南京日军慰安所的建立始末','sylm/xwzx/202401/t20240123_4152776.html'),
  survey:['南京日军慰安所名录 · B4 东云慰安所','https://armapper.cn/zh/history/5-wei-an-suo-ming-lu/','利济巷 · 旧址调查资料'],
  park:source('《追索》发布 · 朴永心的经历及第 19 号房间','sylm/xwzx/202507/t20250704_5600981.html'),
  return:source('2003 年 11 月 · 朴永心两次重返利济巷','information/news/201811/t20181122_2232756.html'),
  protection:['增补利济巷慰安所旧址为南京市文物保护单位的通知','https://www.nanjing.gov.cn/zdgk/201407/t20140703_1056172.html','南京市人民政府'],
  lei:source('苏智良访谈 · 雷桂英与她留下的药瓶','information/news/202109/t20210922_3138436.html'),
  interview:source('张双兵的寻访与实名诉讼','information/news/201906/t20190621_2232845.html'),
  project:source('中国“慰安妇”永恒的证言项目','information/news/202310/t20231016_4032295.html')
}
export function record(c){
  return '<small>'+c.date+'　·　'+c.where+'</small><h2>'+c.title+'</h2><p>'+c.context+
    '</p><h3>画面说明</h3><p>'+c.limit+'</p><h3>中方资料</h3>'+c.sources.map(id=>{
      const [title,url,owner]=sources[id]
      return '<article><small>'+owner+'</small><a target="_blank" rel="noopener noreferrer" href="'+url+'">'+title+' ↗</a></article>'
    }).join('')+'<h3>本节旁白</h3><p>'+c.lines.join('</p><p>')+'</p>'
}
