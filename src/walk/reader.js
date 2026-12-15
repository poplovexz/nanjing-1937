import {viewpoints} from './viewpoints.js'
import {scenes} from './incidents.js'
import {records} from '../sources.js'
import {chapters,idsFor} from '../chapters.js'
import {plot,campusPlot} from './districts.js'
import {qinhuai as q} from '../landmarks/qinhuai.js'
import {city} from './terrain.js'
import {route,stops,clock} from './route.js'
import {indexLabel,pathFor} from '../config.js'
const $=s=>document.querySelector(s)
const landmarks=viewpoints.filter(v=>v.landmark)
const markers=[
  {id:'fuzimiao',label:'夫子庙',x:q.axis,z:q.arch},
  {id:'suiyuan',label:'金女大',x:(campusPlot.west+campusPlot.east)*.5,z:campusPlot.axis}
]
const markerWidth=25,markerHeight=10
const testimony=(title,slug,note)=>({title,note,owner:records.shore.owner,url:new URL(slug,records.shore.url).href})
const archive={...records,
  diaries:testimony('程瑞芳、魏特琳日记对读','/information/news/202404/t20240430_4657689.html','12 月 14 日和 21 日的日记分别写到街头的遇难者和遭劫掠、焚毁的商店。'),
  chen:testimony('陈德寿回忆父亲救火时被抓走','/information/news/202111/t20211112_3189018.html','注意区分父亲被抓和后来得知父亲遇害这两件事。场景仅推演市民被带走。'),
  wu:testimony('巫吉英的逃难回忆','/sylm/xwzx/202205/t20220526_3429036.html','见纪念馆刊载的巷中逃难段落。巫吉英回忆了七位老人和此后进入难民营的经历。'),
  yi:testimony('易兰英亲历五条巷暴行','/information/news/202502/t20250218_5076938.html','见易兰英口述中关于早点摊和当天临近中午搜捕的段落。原文另涉及性暴力。')}
function chart(pos,stop){
  const map=$('#chart'),ctx=map.getContext('2d')
  const [west,east,north,south]=city.walls
  const scale=map.width/(east-west+12)
  map.height=Math.ceil(scale*(south-north+38))
  ctx.scale(scale,scale)
  ctx.translate(6-west,22-north)
  const rect=(x,z,w,d,color)=>{ctx.fillStyle=color;ctx.fillRect(x,z,w,d)}
  rect(west-6,north-22,east-west+12,south-north+38,'#34322d')
  rect(west-6,north-22,east-west+12,22,'#45585f')
  rect(west-6,city.gate-1.5,east-west+12,3,'#837969')
  for(const [a,b] of city.grids)for(const col of city.columns)for(const side of [-1,1]){
    const x=side*col
    if(stops.slice(1).some(({point:[u,v]})=>Math.abs(u-x)<10&&v>a&&v<b))continue
    const parcel=plot(x,a,b)
    if(parcel)rect(x-city.depth/2,parcel[0],city.depth,parcel[1]-parcel[0],'#534e45')
  }
  rect(q.west,q.bank,q.east-q.west,q.opposite-q.bank,'#53767a')
  rect(q.bridge-q.span/2,q.bank,q.span,q.opposite-q.bank,'#bba487')
  rect(campusPlot.west,campusPlot.axis-campusPlot.half,campusPlot.east-campusPlot.west,campusPlot.half*2,'#4b533f')
  for(const {x,z} of scenes)rect(x-1.42,z-1.42,2.84,2.84,'#ee9875')
  ctx.strokeStyle='#e6b883';ctx.lineWidth=1.22;ctx.beginPath()
  route.forEach(([,x,z])=>ctx.lineTo(x,z))
  ctx.stroke()
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='6px sans-serif';ctx.fillStyle='#dcd7c8';ctx.fillText('长　江',0,north-12)
  for(const [i,s] of stops.entries()){
    const [x,z]=s.point
    ctx.beginPath();ctx.arc(x,z,5.5,0,Math.PI*2)
    ctx.fillStyle=s===stop?'#b94b38':'#e5d3b1';ctx.fill()
    ctx.fillStyle=s===stop?'#fff':'#211f1b'
    ctx.fillText(String(i+1),x,z+.4)
  }
  for(const {label,x,z} of markers){
    rect(x-markerWidth/2,z-markerHeight/2,markerWidth,markerHeight,'#855032')
    ctx.fillStyle='#fff1d9'
    ctx.fillText(label,x,z+.4)
  }
  ctx.translate(pos.x,pos.z);ctx.rotate(pos.yaw)
  ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(3.7,4);ctx.lineTo(0,2.4);ctx.lineTo(-3.7,4);ctx.closePath()
  ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=.96;ctx.strokeStyle='#533626';ctx.stroke()
}
function exhibits(record){
  if(!record.scans?.length)return ''
  const label='查看图版 · '+record.scans.length+' 张'
  return '<details><summary>'+label+'</summary>'+record.scans.map((file,i)=>
    '<div class="scan"><img loading="lazy" tabindex="0" role="button" aria-pressed="false" src="'+pathFor('evidence/'+file)+'" alt="'+record.title+' · 图版 '+(i+1)+'，点击缩放"></div>').join('')+'</details>'
}
function notes(stop){
  const book=chapters.find(c=>c.id===stop.id)
  const ids=new Set([...(stop.extra||[]),...book?idsFor(book):[]])
  const context=stop.id==='river'?'被搜捕的人中包括平民和已放下武器的中国军人。这里依据刘永兴回忆的中山码头案，演示被带走、押解、拘押、杀害和事后纵火的过程。':book?.context
  return '<p>'+(stop.intro||book.intro)+'</p>'+(context?'<p>'+context+'</p>':'')+
    '<h3>复原边界</h3><p>'+(stop.limit||book.limit)+'</p><p>这条步行线把不同幸存者的记忆与不同时日的档案并置。人物为匿名成年模型。街巷走向、火势、相邻建筑、对白及目击者的路线均为创作。地图不按地理比例绘制。</p>'+
    '<h3>中方公开史料</h3>'+Array.from(ids,id=>{
      const r=archive[id]
      return '<article><small>'+r.owner+'</small><a href="'+r.url+'" target="_blank" rel="noopener">'+r.title+' ↗</a><p>'+r.note+'</p>'+exhibits(r)+'</article>'
    }).join('')
}
const guide=`<h3>做一名见证者</h3>
<p>全程以第一人称沿街步行。时间轴把多处事件串成一段行程，右上角的步行地图可以定位和回看。现场含模拟枪声和集体杀害，可暂停、静音或跳到下一段。</p>
<p>按 W A S D 或拖动屏幕摇杆可自行行走，按住 Shift 加快。拖动画面环顾，方向键也可转头，滚轮改变视野。自由步行时，走近下一处会开始讲述。走近街角时，周围的情境会同时展开。走进支巷，配音转为当地的讲述。离开后继续主线。按 R 在原地回看周围的事件。点击底部“回到路线”恢复跟随。</p>
<p>从步行地图上方可以直达夫子庙、文德桥和金陵女子文理学院。选择“人物与场景近看”，或按 C 切换近景。进入时画面暂停，可拖动观察或用滚轮调整视野。空格暂停或继续，V 俯瞰，H 隐藏界面，M 静音。双击画面也能恢复界面。相机按钮可导出 3840 × 2160 图片。</p>
<h3>女性证言</h3><p>从顶部笔记本图标进入五节专题，含战时性暴力的文字和讲述。可切换章节，拖动环顾，按 WASD 移动。按 Esc 返回街区。</p>
<h3>阅读这座城</h3>
<p>三维街区压缩了南京城的距离。由档案、日记和幸存者口述支持的事件与为连贯叙事补足的空间分别说明。声音为合成配音，情境对白为创作。</p>
<p>材质取自 <a href="https://polyhaven.com/license" target="_blank" rel="noopener">Poly Haven</a>，成年面部基于 MakeHuman，均为 CC0 资产。</p>`
export function showPanel(kind,stop,pos,jump,visit,closeup,witness){
  const layer=$('#panel')
  const content=$('#details')
  $('#panel h2').textContent=kind==='map'?'步行地图':kind==='help'?'操作与复原说明':stop.title+' · 史料'
  if(kind==='map'){
    content.innerHTML='<p>点击地名直达建筑近景。白色箭头标出你的位置。点击橙色方块可回看街头情境，或在下方按事件选一条支巷。相同类型会在多处出现。</p><div class="grid"><canvas id="chart" width="540" height="870" aria-label="步行路线示意图"></canvas><div class="links"></div></div>'
    const shortcuts=document.createElement('div')
    shortcuts.className='landmarkViews'
    content.querySelector('.grid').before(shortcuts)
    const testimony=document.createElement('button')
    testimony.className='w-map'
    testimony.textContent='女性证言　·　利济巷与日军“慰安妇”制度　↗'
    testimony.onclick=()=>{layer.close();witness('lijixiang')}
    shortcuts.before(testimony)
    chart(pos,stop)
    const map=$('#chart')
    const [west,east,north]=city.walls
    const scale=map.width/(east-west+12)
    const locate=e=>{
      const box=map.getBoundingClientRect()
      const x=(e.clientX-box.left)*map.width/box.width/scale+west-6
      const z=(e.clientY-box.top)*map.height/box.height/scale+north-22
      const gap=s=>Math.hypot(s.x-x,s.z-z)
      const marker=markers.find(m=>Math.abs(x-m.x)<=markerWidth/2&&Math.abs(z-m.z)<=markerHeight/2)
      if(marker)return ()=>closeup(landmarks.find(v=>v.id===marker.id))
      const station=stops.find(s=>Math.hypot(s.point[0]-x,s.point[1]-z)<5.5)
      if(station)return ()=>jump(station.start)
      const nearest=scenes.filter(s=>gap(s)<5.1).sort((a,b)=>gap(a)-gap(b))[0]
      if(nearest)return ()=>visit(nearest)
    }
    map.onpointermove=e=>map.style.cursor=locate(e)?'pointer':'default'
    map.onclick=e=>{const go=locate(e);if(go){layer.close();go()}}
    content.insertAdjacentHTML('beforeend','<h3>走入支巷</h3><div class="alleys"></div><p>这些情境根据同类记录推演。各处相对位置和出现次数不代表案件地点或统计。按 R 可在原地重看。</p>')
    const types=new Set()
    for(const s of scenes){
      if(s.main||types.has(s.kind))continue
      types.add(s.kind)
      const b=document.createElement('button')
      b.textContent=s.title
      b.dataset.incident=s.kind
      b.onclick=()=>{layer.close();visit(s)}
      $('.alleys').append(b)
    }
    content.querySelector('.grid').insertAdjacentHTML('afterend','<h3>人物与场景近看</h3><div class="alleys" id="views"></div><p>选定机位后暂停。选择播放后可继续行走，按 C 切换近景。</p>')
    for(const v of viewpoints){
      const b=document.createElement('button')
      b.textContent=v.title
      b.dataset.view=v.id
      b.onclick=()=>{layer.close();closeup(v)}
      if(v.landmark)shortcuts.append(b)
      else $('#views').append(b)
    }
    stops.forEach((s,i)=>{
      const b=document.createElement('button')
      b.classList.toggle('active',s===stop)
      b.dataset.location=s.id
      b.innerHTML=indexLabel(i)+'<strong>'+s.title+'</strong><small>'+clock(s.start)+'</small>'
      b.onclick=()=>{layer.close();jump(s.start)}
      $('.links').append(b)
    })
  }else content.innerHTML=kind==='help'?guide:notes(stop)
  if(!globalThis.embeddedAssets)content.insertAdjacentHTML('beforeend','<p><a href="./tour.html#'+stop.id+'" target="_blank">六处独立场景 ↗</a>　<a href="./archive.html" target="_blank">档案出处与大事记 ↗</a></p>')
  for(const scan of content.querySelectorAll('.scan img')){
    scan.onclick=()=>{
      const expanded=scan.classList.toggle('large')
      scan.setAttribute('aria-pressed',expanded)
    }
    scan.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();scan.click()}
    }
  }
  $('#close').onclick=()=>layer.close()
  layer.showModal()
  layer.scrollTop=0
}
