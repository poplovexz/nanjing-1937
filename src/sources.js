const memorial = '侵华日军南京大屠杀遇难同胞纪念馆'
const second = '中国第二历史档案馆'
const city = '南京市档案馆藏 · 江苏省档案局、江苏省档案馆发布'
const collection = 'https://www.dajs.gov.cn/art/2022/2/17/art_123_9670.html'
const museum = 'https://www.19371213.com.cn/'
const issue = path => museum + 'information/news/' + path + '.html'
const localFiles=typeof __NANJING_PLATES__==='undefined'?null:new Set(__NANJING_PLATES__)
const record = (title, owner, url, note, scans = []) => ({
  title,owner,url,note,hasPlates:scans.length>0,
  scans:localFiles?scans.filter(file=>localFiles.has(file)):scans
})

export const records = {
  templePlan: record('南京夫子庙的庙前布局','中国孔庙保护协会',
    'https://www.kmbhxh.cn/txwm/zg/2017-03-06/147.html',
    '核对秦淮河北岸、文德桥、泮池、照壁、牌坊与庙门的相对位置。现存建筑经历复建，不能直接视为1937年的实景。'),
  timberArch: record('明清之际，南京老牌坊知多少','南京晨报 · 新浪转载',
    'https://k.sina.com.cn/article_2188202475_826d51eb02000kq0y.html',
    '参看清末“天下文枢”木牌坊照片。三段高低檐、支撑木和石栏形制取自早期影像，无法确认1937年12月各构件的保存状态。'),
  pond: record('南京旧影中的泮池大照壁','新浪新闻转载 · 1939年图注',
    'https://k.sina.cn/article_6466247502_1816b1b4e02000irlu.html',
    '照片拍摄年代晚于本段情境。模型借鉴了沿河广告墙和圆孔石栏，墙上的字样、排列与颜色为推演。'),
  campusPlan: record('私立金陵女子大学旧址建筑群','南京党史网',
    'https://dsb.nanjing.gov.cn/yzyj/201311/t20131106_2083923.html',
    '校舍沿东西轴线展开。100号楼、200号科学馆与300号文学馆均为两层，建成于1923年。'),
  campusWalk: record('走进金陵女子大学旧址','南京市文化和旅游局',
    'https://wlj.nanjing.gov.cn/whyw/202409/t20240919_4768029.html',
    '从东侧进入随园，沿林荫道可看到围绕草坪的建筑群。各楼之间用中式外廊连接。'),
  campusPhoto: record('李敏《永生金陵——魏特琳与金女大的故事》','南京师范大学金陵女子学院',
    'https://jny.njnu.edu.cn/__local/3/6B/AE/29D8847AC1BEC1B76DC7EAF9D9D_48143F0E_1636952.pdf?e=.pdf#page=74',
    '参见刊物第72至73页（PDF 第74至75页）的1930年代校园照片、柱廊及列队合影。用来核对建筑轮廓和草坪边界。'),
  campusFront: record('金陵女大建筑群的保护与修复','江南时报 · 澎湃新闻转载',
    'https://www.thepaper.cn/newsDetail_forward_31938991',
    '100号楼正面照片用于辅助辨认中央屋顶和两翼。照片反映修缮后的面貌，未照搬纪念标识与后建的中大楼。'),
  diary: record('《程瑞芳日记》手稿选页',second,'https://www.shac.net.cn/sy_59/njdatu/201512/t20151210_3458.html',
    '程瑞芳在金陵女子文理学院难民所负责卫生工作。她从1937年12月8日记到1938年3月1日。馆方原页提供手稿选页，街区叙述据馆方释文整理。',['journal0.jpg','journal1.jpg','journal2.jpg']),
  street: record('遭日军焚烧破坏后的南京街景',memorial,issue('202412/t20241211_5030151'),
    '照片显示残墙、瓦砾、倾倒的电杆和仍在通行的行人。馆方图注未标明具体街段，此处仅作环境参照。',['street.png']),
  loss: record('南京大屠杀期间市民损失了多少财产？',memorial,issue('202503/t20250326_5104429'),
    '整理市民呈文、木行损失调查报告和1938年3月清理道路计划，记录了劫掠与纵火如何切断一家人的生计。'),
  xia: record('夏淑琴口述 · 那一年，父亲永远成为回忆中的背影',memorial,issue('201806/t20180617_2248298'),
    '在夏淑琴的证言中，可以核对住址、日期、房主开门以及父亲遇害的经过。'),
  family: record('夏家户籍卡、调查表与哈马氏呈文','南京党史网 · 南京日报报道南京市档案馆馆藏',
    'https://dsb.nanjing.gov.cn/yw/202512/t20251204_5705172.html',
    '报道对读了幸存者户籍卡、聂燮卿呈报的夏廷恩遇害调查表以及邻居的呈文。不同材料对家庭成员遇害人数的记载有出入，场景采用夏淑琴本人的回忆。'),
  shore: record('中山码头、煤炭港、草鞋峡的历史记录',memorial,museum+'sylm/xwzx/202601/t20260114_5766258.html',
    '中山码头部分收录裁缝刘永兴的幸存证言。煤炭港与幕府山是另外的遇害地点，须分别阅读。'),
  lu: record('鲁甦陈述日军在草鞋峡集体屠杀的结文',city,collection,
    '战后书面陈述，记述难民和退却的军人被俘、拘禁、押往草鞋峡及遇害的经过。地点与中山码头有别。',['arch4.jpg']),
  sites: record('南京大屠杀死难者丛葬地碑文',memorial,issue('202112/t20211209_3225967'),
    '馆方汇录花神庙、汉中门、燕子矶、草鞋峡等地点的碑文。这些后立的碑文用于核对地名和纪念范围。'),
  college: record('王瑞颐回忆金女大东院粥厂',memorial,issue('202311/t20231122_4103700'),
    '文章收录王瑞颐对篱笆、白袖标和每天两次领粥的回忆。馆方原页附魏特琳与红十字会施粥处员工合影，馆方注明采自《南京一九三七》。',['kitchen.jpg']),
  zone: record('南京安全区示意图与金女大收容记事',memorial,issue('202505/t20250514_5562305'),
    '示意图用于查阅安全区范围。馆方文章记述首批女难民到校及日军闯入校园的经过。外链涉及性暴力和自杀。',['zone.jpg']),
  relief: record('中国红十字会南京分会请求援助的报告',city,collection,
    '致南京难民区国际委员会。报告涉及城内外房屋被焚、难民无家可归的情形，不能用来推算单个收容所的规模。',['arch2.jpg']),
  li: record('陆李秀英口述证词',city,collection,
    '南京市临时参议会调查报告中的证词页。可将其与中国第二历史档案馆公布的法庭问答逐项对读。',['arch3.jpg']),
  testimony: record('活着的证据 · 陆李秀英的证词',second,
    'https://www.shac.net.cn/sy_59/njdatu/201512/t20151210_3455.html',
    '馆方刊出战争罪犯处理委员会档案中的问答，记有受害日期、家人送医、住院和出庭作证等情况。'),
  ward: record('沈文俊回忆李秀英被送抵鼓楼医院',memorial,issue('201812/t20181219_2232772'),
    '纪念馆整理的接诊经过提到门板担架和一楼大病房。与法庭笔录对照时，怀孕月份等细节有差异。'),
  numbers: record('南京市崇善堂掩埋队工作一览表',city,collection,
    '按队别、日期、掩埋地点和人数登记。表内每一行都有自己的统计时段和地域，不能代表全市的死亡总数。',['arch1.jpg']),
  work: record('安葬难民工作所需物品清单',memorial,museum+'sylm/xwzx/202512/t20251211_5711516.html',
    '馆方介绍1937年冬南京红十字会埋葬工作中的领物凭据及市民崔金贵的回忆。'),
  mats: record('收殓工作的同期记录',memorial,issue('202403/t20240325_4194555'),
    '纪念馆整理的1938年3月4日报告提到草席、石灰与运送遗体的车辆。'),
  inquiry: record('南京大屠杀案敌人罪行调查委员会档案公布','国家档案局',
    'https://www.saac.gov.cn/daj/c100322/201512/e5e25930f35943cea47c27a6eda30dbb.shtml',
    '1946年6月，南京市临时参议会决定组织专门委员会调查罪行。调查按案件登记，一案可能涉及多名被害人。'),
  verdict: record('《战犯谷寿夫判决书》正本封面',city,collection,
    '南京市档案馆所藏判决书正本封面。判决日期、被害总数和判决原文节录见纪念馆发布的审判资料。',['arch6.jpg']),
  trial: record('南京审判 · 谷寿夫案判决节录',memorial,issue('202304/t20230426_3898778'),
    '1947年3月10日作出终审判决。判决认定南京大屠杀被害总数达30万人以上。')
}

export const timeline = [
  ['1937.12.08','金陵女子文理学院开始接收女难民。此时，南京还没有沦陷。','college'],
  ['1937.12.13','日军攻占南京。此后六个多星期，侵华日军在城内外大规模屠杀平民和被俘、解除武装的军人，实施强奸、抢劫和纵火。','street'],
  ['1937.12.15','日军将从安全区搜捕的平民和已解除武装的军警押往汉中门外杀害。','sites'],
  ['1937.12.18','据草鞋峡丛葬地碑文，日军当晚将被关押的军民押往江边集体杀害。','sites'],
  ['1937.12.19','李秀英在避难处抵抗日军性侵，遭刺伤，后由父亲送至鼓楼医院。','testimony'],
  ['1937.12 下旬起','南京市民和多个慈善团体收殓、掩埋遇难者，工作持续到次年。','work'],
  ['1946.06.23','南京市临时参议会决定成立专门委员会，调查南京大屠杀案。','inquiry'],
  ['1947.03.10','南京审判战犯军事法庭在谷寿夫案中认定，被害总数达30万人以上。','trial']
]
