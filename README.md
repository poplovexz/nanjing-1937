# 南京 · 1937

基于 Three.js 的互动历史情境推演。你可以沿街行走、观察人物活动，也可以查看史料出处、编辑路线和镜头，或加入新的三维场景。

> 本项目含模拟枪声、杀害和逃难场景。女性证言专题含战时性暴力的文字与讲述。画面及声音为创作。历史资料和推演范围见[史料导读](study/史料导读.md)和各节的“查阅史料”。

![南京 · 1937 第一人称交互网页的城南街市开场](study/preview.jpg)

[打开六组同机位对照图](study/compare.jpg)　·　[患者面部四个角度](study/ward-angles.jpg)　·　[4K 面部近景](study/ward-face.jpg)　·　[下载 2.6 版离线交互网页](https://github.com/poplovexz/nanjing-1937/releases/download/city-walk-v2.6/nanjing-1937-walk.html)

## 2.6 版 · 女性的证言

点网页顶部的“女性证言”从第一节开始，或从“步行地图”直达利济巷。专题约 2 分 48 秒。可暂停、拖动环顾、滚轮缩放、用 WASD 走近物件，触屏可按住箭头前后移动。点“查阅史料”阅读出处、画面说明与旁白全文。按 Esc 关闭史料，再按一次返回街区。

[查看实机画面](study/witness.jpg)　·　[试听专题旁白](https://github.com/poplovexz/nanjing-1937/releases/download/city-walk-v2.6/witness-voice.mp3)

| 章节 | 内容与资料 | 在本地网址末尾添加 |
| --- | --- | --- |
| 金女大 | [魏特琳的日记](https://www.19371213.com.cn/information/news/202205/t20220519_3422157.html)记录 1937 年 12 月 15 至 18 日校门内外的避难者 | `?witness=diary` |
| 利济巷 | [普庆新村](https://www.19371213.com.cn/lijixiang/introduction/)如何被日军改作慰安所 | `?witness=lijixiang` |
| 十九号房 | [朴永心的记忆与 2003 年的指认](https://www.19371213.com.cn/information/news/201811/t20181122_2232756.html)，从二楼走廊到朝北的窗户 | `?witness=room19` |
| 汤山 | [雷桂英保存的药瓶](https://www.19371213.com.cn/information/news/202109/t20210922_3138436.html)如何成为物证 | `?witness=tangshan` |
| 口述史 | [张双兵走访侯冬娥等受害者](https://www.19371213.com.cn/information/news/201906/t20190621_2232845.html)，从山西的申诉到南京的口述史采集 | `?witness=recording` |

各节有独立的地点与年代。金女大避难者和两位幸存者各有其经历。专题用空景和物件讲述日军性奴役制度，未演绎性暴力。窗外操场和水塘的相对方位、房间尺寸、药瓶外观及录音室布置为示意。旁白为 mcode 合成，未使用当事人原声。八段主线与视频保持原有时长。

## 2.5 版 · 中文配音

[试听城南与鼓楼医院，26 秒](https://raw.githubusercontent.com/poplovexz/nanjing-1937/main/study/voice-preview.mp3)　·　[音色、台词和混音说明](scripts/dubbing/README.md)

步行主线、支巷和六处独立场景共 100 处发声，使用 mcode 的语音工具生成 69 条独立录音。旁白由同一男声讲述，另外 13 个角色分别配音。网页字幕根据实际录音长度显示。人物对白为情境创作。视频沿用 2.2 版的画面，重新合成了 16 个镜头的旁白，更新了画内字幕和独立字幕时间。

## 2.4 版 · 夫子庙和随园

步行地图顶部有三个建筑近景入口。跟随讲述时，约 00:28 从文德桥回望夫子庙，约 02:09 从领粥队伍后面望向随园。独立场景可选“城南街市”中的“夫子庙前”和“金女大难民所”中的“随园与大草坪”。视频保留原有剪辑。

[四个机位实机图](study/landmarks.jpg)　·　[夫子庙](study/fuzimiao.jpg)　·　[泮池与照壁](study/qinhuai.jpg)　·　[100 号楼](study/suiyuan.jpg)　·　[东院领粥](study/east-court.jpg)

夫子庙的前后关系参照[中国孔庙保护协会](https://www.kmbhxh.cn/txwm/zg/2017-03-06/147.html)的布局说明。建模参考了[南京晨报刊载的清末木坊老照片](https://k.sina.com.cn/article_2188202475_826d51eb02000kq0y.html)与[标注为 1939 年的泮池照片](https://k.sina.cn/article_6466247502_1816b1b4e02000irlu.html)。两张照片分属不同年代。模型中的题字、广告、桥面和建筑破损状态都含有推演。

金陵女子文理学院以[南京师范大学刊物中的早期校园照片，第 72 至 73 页](https://jny.njnu.edu.cn/__local/3/6B/AE/29D8847AC1BEC1B76DC7EAF9D9D_48143F0E_1636952.pdf?e=.pdf#page=74)、[南京党史网建筑资料](https://dsb.nanjing.gov.cn/yzyj/201311/t20131106_2083923.html)和[南京市文旅局的布局说明](https://wlj.nanjing.gov.cn/whyw/202409/t20240919_4768029.html)为依据。主楼正面另参照[修缮后照片](https://www.thepaper.cn/newsDetail_forward_31938991)。东院粥厂据[王瑞颐的回忆](https://www.19371213.com.cn/information/news/202311/t20231122_4103700.html)表现，主楼与粥厂之间的距离经过压缩。

建筑几何可在 [src/landmarks](src/landmarks) 中修改。街区为两处建筑腾出了地块，原来分布在这些地块内的通用支巷情境已移至外围街巷。整张地图和建筑尺寸都未按实地测绘。原始照片和校刊仅提供来源链接。

## 往期更新

2.3.1 版调整了鼓楼医院卧床患者的手肘和手腕位置。近景中的双手上下错开，指腹沿被面弧度落下，呼吸时双手与被面一起起伏。打开步行地图，选择“患者双手近看”，也可直接用 `?view=hands` 进入。

[手部姿势同机位对照，左旧右新](study/hand-poses.jpg)　·　[4K 双手近景](study/ward-hands.jpg)

2.3 版交互网页更新了病号服、医护长衣和街上人物的冬装。打开步行地图，选择“病衣与袖口近看”，拖动可绕着胸前的衣片观察，滚轮缩放，按 WASD 回到床边。服装剪裁和颜色为美术推演。近景袖子随关节角度弯曲，衣摆随步幅和俯身程度变化，未做逐根纱线的物理仿真。

[三组同机位服装对照，左侧为旧版](study/garments.jpg)　·　[4K 病衣近景](study/ward-gown.jpg)　·　[下载六处场景离线版](https://github.com/poplovexz/nanjing-1937/releases/download/city-walk-v2.5/nanjing-1937-explore.html)

## 纪实导览视频《南京大屠杀 · 城内与江岸》

[下载 1080p MP4](https://github.com/poplovexz/nanjing-1937/releases/download/city-walk-v2.5/nanjing-1937-1080p.mp4)　·　[下载 4K MP4](https://github.com/poplovexz/nanjing-1937/releases/download/city-walk-v2.5/nanjing-1937-4k.mp4)　·　[独立中文字幕](study/nanjing-1937-zh.srt)　·　[逐镜史料与剪辑说明](study/城内与江岸.md)

2.2 版更新了鼓楼医院五名虚构成年患者的面部模型和皮肤纹理，重拍了视频 01:02 开始的医院镜头。交互网页打开 `?view=face` 可在 03:07 环看患者面部，`?view=ward` 可查看床边全景。[上版手部与颈部对照](study/ward-comparison.jpg)　·　[往期版本](https://github.com/poplovexz/nanjing-1937/releases)

全片 2 分 03 秒。16 个动态镜头由同一套三维街区渲染，只有中文合成旁白，画面内附字幕。影片涉及杀害、押解、纵火和遇难者收殓。街区、人物和镜头顺序均为情境推演。

## 下载与编辑

[下载可编辑源码 ZIP](https://github.com/poplovexz/nanjing-1937/archive/refs/heads/main.zip)，解压后在含有 `package.json` 的项目目录打开终端。也可用 Git 获取项目。

```bash
git clone https://github.com/poplovexz/nanjing-1937.git
cd nanjing-1937
```

安装 Node.js 22.12 或更新版本，建议使用 Node.js 22 LTS。首次安装依赖需要联网。项目已附网页运行所需的 MP3、纹理及网格，无需下载模型权重。

```bash
npm ci
npm run dev
```

打开终端显示的本地地址，默认是 [http://localhost:5173/](http://localhost:5173/)。在代码编辑器中打开整个项目目录。试着修改 [story.json](src/walk/story.json) 第一段的 `title`，保存后在浏览器中点“沿街见证”查看效果。开发时保留终端运行，完成后按 Ctrl+C 停止。

| 想改什么 | 编辑入口 |
| --- | --- |
| 步行主线、人物台词、镜头 | [story.json](src/walk/story.json)、[route.js](src/walk/route.js) |
| 女性证言专题 | [章节和旁白](src/witness/chapters.json)、[史料](src/witness/archive.js)、[建筑](src/witness/places.js)、[展品](src/witness/objects.js)、[镜头](src/witness/view.js) |
| 街口与支巷的事件分布、触发范围 | [incidents.js](src/walk/incidents.js) |
| 人物动作、走位、街上人群 | [people.js](src/walk/people.js)、[actions.js](src/walk/actions.js)、[passing.js](src/walk/passing.js) |
| 面部纹理定位与眼神 | [likeness.js](src/film/likeness.js)、[skin.js](src/film/skin.js)、[八张虚构成年面孔的图集](src/film/identities.webp) |
| 病人、病床、枕头和被褥 | [患者](src/tour/patients.js)、[头颈与眼睑](src/film/rest.js)、[手臂和袖口](src/tour/bedArms.js)、[姿势](src/tour/bedPose.js)、[被褥](src/bedding.js) |
| 行道树、货车与手推车 | [winter.js](src/winter.js)、[lorry.js](src/walk/lorry.js)、[parts.js](src/parts.js) |
| 街巷与江岸的动作、烟尘和声音时点 | [beats.js](src/walk/beats.js)、[echo.js](src/film/echo.js)、[score.mjs](scripts/walk/score.mjs) |
| 人物头部、发型、表情、动作 | [portrait.js](src/film/portrait.js)、[figures.js](src/film/figures.js) |
| 军服和帽徽、日常衣物、手与鞋 | [uniform.js](src/film/uniform.js)、[costume.js](src/film/costume.js)、[accessories.js](src/film/accessories.js) |
| 人物近景、镜头与光影 | [viewpoints.js](src/walk/viewpoints.js)、[optics.js](src/walk/optics.js)、[world.js](src/walk/world.js) |
| 房屋、江水、火势 | [blocks.js](src/walk/blocks.js)、[river.js](src/walk/river.js)、[smoke.js](src/walk/smoke.js) |
| 支巷配音文本、配音生成 | [side.json](src/walk/side.json)、[配音工具](scripts/dubbing/README.md) |
| 六处独立场景 | [src/tour](src/tour)、[src/explore](src/explore) |
| 中方史料索引与场景说明 | [sources.js](src/sources.js)、[chapters.js](src/chapters.js)、[reader.js](src/walk/reader.js) |

修改台词会改变字幕，已经录制的 MP3 需要另行更新。若修改主线时长，请同时重建声音和时长表。下文列出了资源重建命令。

## 在街上近看人物

打开步行地图，选择“人物与场景近看”，也可以按 C 依次切换十五个位置。画面会暂停，拖动环顾、滚轮改变视野，按空格继续播放。点击“回到路线”恢复跟随。链接可使用 `?view=guard`、`?view=crowd`、`?view=onlookers`、`?view=cloth`、`?view=truck`、`?view=avenue`、`?view=fuzimiao`、`?view=qinhuai`、`?view=suiyuan`、`?view=ward`、`?view=face`、`?view=gown`、`?view=hands`、`?view=transfer`、`?view=quay`。每个入口使用同一座城、同一组人物和同一条时间轴。

服装轮廓参照[南京大学档案馆图 4 所示的 1937 年 12 月 17 日日军入城式](https://historymuseum.nju.edu.cn/info/1201/70961.htm)。立领、领章与竖式肩章的时代区分参考[军服考辨文章](https://www.thepaper.cn/newsDetail_forward_3225226)，帽盔上的星形标记参考[南京考古报道](https://www.zgjssw.gov.cn/shixianchuanzhen/nanjing/202504/t20250403_8473003.shtml)。入城式照片只用于比较服装外形，不证明街口事件的经过。模型的具体衣色、磨损、个人装束、表情、动作均为美术推演，不据以识别军衔、部队或个人。

病房和送医门板分别设置卧姿人物、病衣、枕头和被褥。观察床边可见随呼吸变化的被面和病人的手。床位数量、伤员相貌、医护动作、车身造型与树种均属美术推演。开场街口的两次枪声用于说明综合情境，不能当作某一案件的原始记录。中山码头一段依据[纪念馆刊载的刘永兴证言](https://www.19371213.com.cn/sylm/xwzx/202601/t20260114_5766258.html)表现集体屠杀，具体动作、时间间隔和烟尘由创作者编排。

修改服装可从 [织物材质](src/film/weave.js)、[病号服裁片](src/tour/gown.js)、[医护长衣](src/film/smock.js)、[街头棉袄](src/film/jacket.js) 和 [动态衣袖](src/film/sleeves.js) 入手。执行 `node tests/garments.mjs` 检查网格、袖口和手腕的对齐。执行 `npm run walk` 后用 `WARD_VIEW=gown node tests/face.mjs` 检查离线网页的衣服近景操作。用 `WARD_VIEW=hands node tests/face.mjs` 检查双手近景。

“患者面部近看”支持拖动环看、滚轮缩放，按 WASD 即可恢复床边行走。[患者面部制作说明](study/ward-textures.md)包含贴图、五官参数、光照和测试步骤。

面部图集 `src/film/identities.webp` 使用八张 AI 生成的虚构成年面孔。替换图集时，同步修改 `likeness.js` 中的图像尺寸与五官定位坐标。它和下面的 MakeHuman 底图是两份独立资源。

人物使用成人头部网格和 [MakeHuman 系统素材中的六份 CC0 面部纹理](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html)。仓库已包含处理好的网格和图集。需要重做时，先运行下列命令。最后一个参数指向解压后包含 `skins/` 的目录。脚本只提取面部区域。

```bash
python3 scripts/film/heads.py .cache/heads
python3 scripts/film/heads.py .cache/heads --female
node scripts/film/atlas.mjs /path/to/unpacked/assets
```

执行 `npm run test:models` 可检查床位网格、树木和声画时点。单独运行 `node tests/ward.mjs` 可验证 12 张病床及门板上患者的颈部形状、腕部方向与呼吸起伏时的指腹间距。保持开发服务器运行，执行 `node tests/characters.mjs` 可检查头部、全身、服装、近景链接和交互。用 `node tests/portraits.mjs guard crowd onlookers cloth truck avenue fuzimiao qinhuai suiyuan ward face gown hands transfer quay` 从网页导出十五张带有复原标注的 4K 图。镜头拉近后会按画面中心的距离调整景深，俯瞰与低负载模式会简化实时光影。4K 指导出的像素尺寸。

## 构建与协作

- `npm run build` 生成 `dist/`，可用 `npm run preview` 在本地预览。
- `npm run walk` 生成单文件 `output/南京1937-沿街见证.html`，用支持 WebGL 2 的浏览器打开。
- `npm run explore`、`npm run offline` 和 `npm run film` 分别生成独立六场景版、档案浏览版和中山码头时间轴版。生成文件不随源码提交。
- 想提交修改，可在 GitHub 上 Fork 本项目，在自己的分支修改并发起 Pull Request。增改史实请附原始出处，将有文献依据的内容与空间、人物、对白推演分开说明。

## 许可和素材

原创代码采用 [MIT 许可](LICENSE)，可修改和再发布，请保留许可文本。第三方依赖、图像、录音和史料不自动适用代码许可。三维表面材质来自 Poly Haven，头部网格和面部纹理源自 MakeHuman。具体来源见下文及[第三方声明](public/NOTICE.txt)。

公开源码保留史料题名、说明和发布机构链接，不附第三方档案扫描件、照片及示意图。若持有可使用的本地图版，可按 [sources.js](src/sources.js) 中的文件名放进 `public/evidence/` 后重启开发服务。该目录由 Git 忽略，但本地构建会包含这些文件，请在分享构建产物前核对。

## 第一人称连续街区

用支持 WebGL 2 的浏览器打开 `npm run walk` 生成的“沿街见证”网页。也可以运行 npm run dev 后进入首页。网页内含暴力叙述、遇害动作、集体杀害场景与模拟枪声，适合在了解内容后自主选择观看。声音从第一次主动操作开始播放。

- “沿街见证”沿一条连续的三维步行路线前进。全程 5 分 24 秒，共 52 段中文合成配音，含 17 段创作对白。画面、字幕和声音共享时间轴。底部可暂停、回看或跳过某一段。
- “自由步行”可用 W A S D 或触屏摇杆移动，按住 Shift 加速。拖动画面或按方向键环顾，滚轮调视野。移动到下一段入口时切换讲述。停在原处，当前段落结束后会等待。点“回到路线”可重新跟随对应时间的镜头。
- 街区有 16 处沿街情境和 58 个支巷落点，共用八组动作编排及 13 段支巷语音。走近时，多处情境会同时展开。来到支巷，主线讲述暂停，离开后继续。地图的橙色方块和下方八个情境按钮可以直接进入。自由步行时按 R 或点右侧“回看”可从头观看身边的情境。拖动主线时间轴会重置街区。
- 商铺劫掠、日军装车、纵火和街头杀害参照纪念馆发布的[市民财产损失材料](https://www.19371213.com.cn/information/news/202503/t20250326_5104429.html)和[程瑞芳、魏特琳日记对读](https://www.19371213.com.cn/information/news/202404/t20240430_4657689.html)。店主、同行者和逃难者为叙事需要设置的匿名成年角色。
- 按 V 切换高处俯瞰，H 隐藏界面，M 静音，空格暂停。脚步声默认延续上版的 12% 设置。沿用相同浏览器中已保存的音量偏好。“音量”可恢复默认。相机按钮直接渲染带复原标注的 3840 × 2160 PNG，网页实时分辨率受屏幕与设备性能限制。
- “查阅史料”展示当前段落的史料依据和复原边界。有图版的条目可展开、点击缩放。查看发布机构原网页需要联网。

| 起点 | 叙事段落 | 主要中方材料 |
| --- | --- | --- |
| 00:00 | 城南街市 | [《程瑞芳日记》](https://www.shac.net.cn/sy_59/njdatu/201512/t20151210_3458.html)、[陈德寿回忆父亲](https://www.19371213.com.cn/information/news/202111/t20211112_3189018.html) |
| 00:36 | 新路口五号 | [夏淑琴口述](https://www.19371213.com.cn/information/news/201806/t20180617_2248298.html) |
| 01:14 | 逃难的街巷 | [巫吉英回忆巷中七位老人](https://www.19371213.com.cn/sylm/xwzx/202205/t20220526_3429036.html) |
| 01:38 | 五条巷 | [易兰英关于街头杀害和搜捕的口述](https://www.19371213.com.cn/information/news/202502/t20250218_5076938.html) |
| 02:02 | 金女大难民所 | [王瑞颐关于东院施粥的回忆](https://www.19371213.com.cn/information/news/202311/t20231122_4103700.html) |
| 02:45 | 鼓楼医院 | [陆李秀英法庭证词](https://www.shac.net.cn/sy_59/njdatu/201512/t20151210_3455.html) |
| 03:33 | 下关江岸 | [刘永兴关于中山码头的证言](https://www.19371213.com.cn/sylm/xwzx/202601/t20260114_5766258.html) |
| 04:38 | 城郊收殓 | [崇善堂掩埋队工作一览表等馆藏](https://www.dajs.gov.cn/art/2022/2/17/art_123_9670.html)、[谷寿夫案终审判决节录](https://www.19371213.com.cn/information/news/202304/t20230426_3898778.html) |

**复原边界**　步行路线为串联多位目击者记忆所作的叙事设计，不同事件的日期存在重叠和回溯。可走范围限于压缩街区，远景房屋仅构成城市轮廓。城门样式、道路方向、人物数量、火势、店招和支巷位置均为推演。八类情境取材于同类记录，在多条街巷复用。地图标记数不代表独立案件数。动态人物为匿名成年网格，动作和衣着可能重复或相交。画面未重建具名当事人肖像，未演示性侵过程。脚步声、枪声、人物旁白与对白均为合成，未使用当事人原声。

**制作与验证**　首页入口为 index.html。src/walk/story.json 管理顺序、时间、配音及路线关键点。src/walk/terrain.js 配置街区尺度和纹理，src/walk/incidents.js 配置位置与事件，actions.js 和 sidestreets.js 编排人物，loot.js 管理店铺和货物。node tests/streets.mjs 检查支巷落点、同时播放与八类情境的取景。npm run build 构建部署目录，npm run walk 生成单文件离线版，npm run test:walk 检查离线网页。node tests/walk.mjs --branch 额外测试支巷，--live 改用本地开发服务器。开发服务器运行时，node tests/frames.mjs 0 48 140 247 291 可在 output/qa/walk 下检查指定时刻的模型和路径碰撞。

**素材与可选重建**　网页运行所需的资源均在项目内。表面使用 [Poly Haven 的 CC0 素材](https://polyhaven.com/license)，原始资产名见 src/walk/terrain.js。下载对应 1K 漫反射与 OpenGL 法线 JPEG 后，运行 node scripts/walk/materials.mjs 素材目录。基于 MakeHuman HM08 的成年头部几何由 scripts/film/heads.py 处理，选项 --female 可生成成年女性两种年龄的网格。配音重建见[制作说明](scripts/dubbing/README.md)。node scripts/walk/score.mjs 从六处独立场景音轨生成环境和脚步声。

## 六处三维交互场景

打开 `npm run explore` 生成的六场景离线网页，或在项目根目录运行 npm run dev 后进入 tour.html。需要支持 WebGL 2 的浏览器。实景复原使用简化成年人物，声音为合成，部分场景含集体杀害、模拟枪声与暴力叙述。

顶部六个地点分别对应独立时间轴，各地发生的事件存在时间重叠。场景中的时间表示演示进度。可以选择单个阶段，也可点“从头播放本场”听完整配音。选择下关江岸时默认停在中山码头，点“从民宅开始回看”可以听到押解之前的讲述。

| 地点 | 演示时长 | 分段 |
| --- | --- | --- |
| 城南街市 | 30 秒 | 沿街抢掠、夫子庙前、市民逃难 |
| 新路口五号 | 32 秒 | 两户人家、日军闯入、姐妹幸存 |
| 下关江岸 | 52 秒 | 闯入民宅、押往下关、江岸拘押、捆绑、集体屠杀、纵火灭迹、幸存者的回忆 |
| 金女大难民所 | 30 秒 | 随园与大草坪、排队领粥、安置与救助 |
| 鼓楼医院 | 32 秒 | 伤员送医、病房救治、战后证言 |
| 城郊收殓 | 30 秒 | 收殓与转运、记录与核对、安葬与悼念 |

- 拖动环绕，滚轮缩放，右键拖动或 W A S D 平移。双击人物或地面可以改变观察中心。触屏支持单指环绕与双指缩放、平移。按 0 复位，按 H 隐藏或显示界面。点击标注可聚焦并读史料背景。
- 点击播放后有声。空格键暂停，M 静音。点音量图标可单独调节配音、环境和脚步。默认分别为 100%、27%、12%。使用同一浏览器时优先保留自定义分轨音量。手机系统对网页音量的控制可能因浏览器而异。
- 19 段旁白依据中方公开档案和证言整理。16 段情境对白为创作，新路口五号的街坊和邻居为画外音。请勿将对话、动作或配音当成当事人的原话、肖像或录音。幸存者及亲属的姓名仅在史实讲述中出现。史料与说明随当前地点切换。
- 相机按钮保存 3840 × 2160 PNG。网页实时分辨率随设备调整。原有六处档案展览在 archive.html。离线查看原展览时，请把 output/Nanjing-1937.html 保留在新网页旁边。外部史料原页需要联网。
- npm run explore 生成含 18 条独立音轨的单文件网页。npm run test:explore 使用本机 Chromium 或 Chrome 测试六处场景、切换、配音、音量和 4K 截图。npm run build 生成可部署的 dist 目录，含交互首页、tour.html、archive.html 和 film.html。
- 角色动作与场景配置在 src/tour，网页控制在 src/explore。src/tour/voicebook.json 为对白表。发布版使用 mcode 预设音色。[配音工具](scripts/dubbing/README.md) 说明了如何更换音色、重录并重新混音。
- 旧版语音可用 [Sherpa-ONNX 的 Kokoro 中英文多音色模型](https://k2-fsa.github.io/sherpa/onnx/tts/all/Chinese-English/kokoro-multi-lang-v1_1.html) 离线合成。授权见模型包 LICENSE。已附 MP3，无需安装语音模型即可使用网页。
- 若希望改用旧版离线音色，运行 python3 scripts/tour/dub.py 模型目录 缓存目录。依赖 sherpa-onnx、NumPy、SoundFile、FFmpeg 和 [Kokoro INT8 模型包](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-int8-multi-lang-v1_1.tar.bz2)。通过 node scripts/tour/ambience.mjs 重建脚步和环境声。修改后重新打包。

## 相关资料

[中山码头三维动画说明](study/中山码头动画说明.md)。可按说明导出 4K 成片或离线时间轴版。含集体杀害场景和模拟枪声。

以中国档案馆与纪念馆的公开材料为依据制作的独立 Three.js 历史场景复原。六处空间按主题排列，时间相互重叠。建议先读 [史料导读](study/史料导读.md)，或直接打开查看器中的“史料档案”。

## 打开与浏览

使用支持 WebGL 2 的桌面浏览器直接打开 `npm run offline` 生成的 `output/Nanjing-1937.html`。场景、可用的本地图版及代码已嵌入，只有跳转发布机构原页需要联网。文字和外链涉及屠杀与性暴力。

- 选择底部缩略图或使用左右方向键切换场景。可拖动、滚轮或双指缩放，按 0 复位，按 H 隐藏或恢复界面。
- “阅读史实”列出完整场景说明和证据。白色标注随镜头移动，小屏幕会隐藏与界面重叠的标注。
- “史料档案”提供大事记、20 个资料条目与档案图版出处。若已添加本地图版，点击可放大，按 Esc 返回。
- “三维沙盘”可绕场景旋转。右下角可导出 GLB。写实场景的 GLB 导出在“复原说明”里。
- 相机按钮导出 3840 × 2160 PNG。输出按 16∶9 重新取景，保留复原标注。实时渲染分辨率随设备变化。

## 文件与复原范围

| 目录 | 内容 | 如何理解 |
| --- | --- | --- |
| `output/4K` | 六张带复原标识的 PNG | 4K 是渲染尺寸。原始写实素材为 1672 × 941，放大采用三次插值，不会补回史料中不存在的细节。 |
| `output/relief` | 六个带纹理和相机的单视点 GLB | 每幅网格 177276 个顶点。用文件内“复原原视点”相机观看。相对深度没有物理单位，背面和被遮挡的部分没有建模。 |
| `output/models` | 六个独立三维沙盘 GLB | 按场景分别制作建筑、物件和简化人形。需要支持 EXT_mesh_gpu_instancing 及实例颜色的查看器，建议用 Three.js。 |
| `public/evidence`（本地可选） | 中方机构公布的档案影印、历史照片及示意图 | 具体题名、出处和材料范围见 [资料索引](src/sources.js)，权利归相应权利人。 |
| [study/source](study/source) | 六张内置 image_gen 生成的 PNG | [完整提示词](study/prompts)与素材同名。图像根据文字描述生成，未直接修改史料图版。 |
| [public/scene](public/scene) | WebP 纹理、缩略图和相对深度网格 | 运行时读取这些本地资源，无需在线推理。 |

写实人物是综合情境的虚构形象，没有为具体当事人制作可辨认肖像，也没有独立、可绕行或可绑定骨骼的真人全身模型。沙盘和写实图是同一主题的不同表达。两者均不具备实测精度。不要用它们反推建筑尺寸、人数、衣着细节、具体钟点或地理坐标。

## 资料线索

- [中国第二历史档案馆的《程瑞芳日记》](https://www.shac.net.cn/sy_59/njdatu/201512/t20151210_3458.html) 与 [陆李秀英证词](https://www.shac.net.cn/sy_59/njdatu/201512/t20151210_3455.html)。
- [江苏省档案局、江苏省档案馆公布的南京市档案馆藏件](https://www.dajs.gov.cn/art/2022/2/17/art_123_9670.html)，包括鲁甦结文、陆李秀英口述证词和崇善堂掩埋队工作一览表。
- [纪念馆整理的长江沿岸史料](https://www.19371213.com.cn/sylm/xwzx/202601/t20260114_5766258.html) 及 [金陵女子文理学院难民所回忆](https://www.19371213.com.cn/information/news/202311/t20231122_4103700.html)。
- [南京市档案馆馆藏调查表报道](https://dsb.nanjing.gov.cn/yw/202512/t20251204_5705172.html) 与 [国家档案局公布的战后调查材料说明](https://www.saac.gov.cn/daj/c100322/201512/e5e25930f35943cea47c27a6eda30dbb.shtml)。

全部资料条目来自中国机构公开页面，含馆方整理的证言与研究文章。未调阅未公开档案。历史照片和当时手稿、后来的口述和司法调查、后立碑文与复原图分别标明。下关场景参考刘永兴的中山码头证言，鲁甦结文叙述的草鞋峡另列为对照。

## 开发与验证

开发环境为 Ubuntu 和 Node.js 22。项目根目录下执行以下命令。

```bash
npm ci
npm run dev -- --host 127.0.0.1
```

在另一终端运行。若本地开发服务器端口有变化，可设置 EXHIBIT_URL。测试使用 Playwright 和本机 Chrome 或 Chromium，也可用 CHROME_PATH 指定浏览器程序。

```bash
npm run build
npm run offline
npm run guide
npm test
npm run export
npm run test:glb
```

- npm run build 生成适合 HTTP 的 dist 目录。npm run offline 单独构建自包含 HTML。
- npm run export 调用浏览器导出模型和图片。可按场景运行，例如 npm run export -- street。默认输出在 output，支持 OUTPUT_DIR。
- npm run test:glb 通过开发服务器用 Three.js 重新载入模型，核对实例颜色、纹理、顶点及相机。
- [src/config.js](src/config.js) 配置投影、渲染与导出。[src/models.js](src/models.js)、[src/parts.js](src/parts.js) 和 [src/workshop.js](src/workshop.js) 包含沙盘造型参数。[src/chapters.js](src/chapters.js) 管理场景和标注。

### 可选的深度重算

现有素材可直接运行。需要重建时，用 npm run textures 编码纹理，使用 [Depth Anything V2 Small 的 ONNX 版本](https://huggingface.co/onnx-community/depth-anything-v2-small/tree/main/onnx) 中的 model.onnx 和 Python 运行 scripts/depth.py，首个参数为模型文件路径。所用权重 SHA-256 为 `afb6a5c28f3b6bf1618c6e43f02073ef9dfdc70e937502d51603e57b0a1df10c`。测试环境为 NumPy 2.4.4、OpenCV 4.13.0 与 ONNX Runtime 1.24.4。

相对深度保存为小端无符号 16 位网格，前两个数分别为宽和高。在浏览器中沿相机射线反投影并构造网格。人物和建筑轮廓有深度突变，偏离原视点时仍可能出现拉伸。Three.js 与 Lucide 授权说明见 [NOTICE](public/NOTICE.txt)。
