import {records,timeline} from './sources.js'
import {chapters,idsFor} from './chapters.js'
import {indexLabel,pathFor} from './config.js'
import {$,svg} from './icons.js'

const panel=$('#panel'),article=$('article'),viewer=$('#document')
const label=s=>'<span class="eyebrow">'+s+'</span>'
const related=key=>'<button class="related" data-record="'+key+'">'+svg('file')+'<span>'+records[key].title+'</span>'+svg('right')+'</button>'
const links=keys=>'<h4>相关史料</h4>'+keys.map(related).join('')
const tabs=index=>'<nav class="tabs">'+['大事记','分场景史料','档案图版'].map((s,i)=>
  '<button data-tab="'+i+'" aria-pressed="'+(i===index)+'">'+s+'</button>').join('')+'</nav>'
const note='<p class="note">内容涉及屠杀与性暴力。部分原始资料及馆方外链含有可能引起不适的文字或影像。</p>'
let history=[]
function show(title,body,append=false,scroll=0){
  if(append) history.push([$('#panelTitle').textContent,article.innerHTML,article.scrollTop])
  else history=[]
  $('#panelTitle').innerHTML=(append?'<button aria-label="返回" data-back>'+svg('back')+'</button>':'')+title
  article.innerHTML=body
  if(!panel.open)panel.showModal()
  panel.querySelector('[data-close]').focus({preventScroll:true})
  article.scrollTop=scroll
}
function back(){
  const [title,body,scroll]=history.pop()
  const previous=history
  show(title,body,false,scroll)
  history=previous
  if(previous.length)$('#panelTitle').insertAdjacentHTML('afterbegin','<button aria-label="返回" data-back>'+svg('back')+'</button>')
}
function limit(c){
  return '<aside><h4>复原边界</h4><p>'+c.limit+'</p></aside>'
}
export function readChapter(c,p){
  const when=label(c.date+'　 /　 '+c.place)
  if(p){
    show('场景标注',when+'<h3>'+p.label+'</h3><p>'+p.text+'</p>'+limit(c)+links(p.sources)+
    '<button class="inline" data-chapter="'+c.id+'">阅读本场景全部史实 '+svg('arrow')+'</button>')
  }else{
    show('阅读史实',when+'<h3>'+c.title+'</h3><p>'+c.context+'</p>'+
      c.points.map(p=>'<h4>'+p.label+'</h4><p>'+p.text+'</p>'+p.sources.map(related).join('')).join('')+
      (c.extra?links(c.extra):'')+limit(c)+note)
  }
}
function scans(key){
  const r=records[key]
  return r.scans.map((img,i)=>'<button class="scan" data-scan="'+img+'" data-key="'+key+'">'+
    '<img loading="lazy" src="'+pathFor('evidence/'+img)+'" alt="'+r.title+'">'+svg('zoom')+
    '<span>'+r.title+(r.scans.length>1?' · '+(i+1):'')+'</span></button>').join('')
}
function record(key){
  const r=records[key]
  show('史料详情',label(r.owner)+'<h3>'+r.title+'</h3><p>'+r.note+'</p>'+
    '<div class="scans">'+scans(key)+'</div><a class="inline" href="'+r.url+'" target="_blank" rel="noopener noreferrer">查阅发布原页 '+
    svg('external')+'</a>'+note,true)
}
export function archive(index=0){
  const parts=[
    '<h3>从沦陷到审判</h3>'+note+timeline.map(([d,t,k])=>
      '<section class="event">'+label(d)+'<p>'+t+'</p>'+related(k)+'</section>').join(''),
    chapters.map((c,i)=>'<h4>'+indexLabel(i)+'　'+c.title+'</h4>'+idsFor(c).map(related).join('')).join(''),
    '<p class="note">点击题名查看档案馆、纪念馆的资料说明和原页链接。若本地已加入图版，可点击放大。</p>'+
      Object.keys(records).filter(key=>records[key].hasPlates).map(key=>'<div class="scans">'+scans(key)+'</div>'+related(key)).join('')
  ]
  show('史料档案',tabs(index)+parts[index])
}
export function about(exportMesh){
  show('复原说明',label('南京 · 1937')+'<h3>如何阅读这些场景</h3>'+
    '<p>本项目独立制作。叙事依据中国第二历史档案馆、南京市档案馆及侵华日军南京大屠杀遇难同胞纪念馆等机构公开的材料。六个场景按主题排列，时间有重叠。可在大事记中按时间阅读。</p>'+
    '<h4>场景复原</h4><p>根据档案描述和馆方公布的历史照片，以 AI 生成写实素材，再通过估计相对深度、反投影成三角网格的方式在 Three.js 中呈现。人物均为虚构的合成形象。镜头有意限制在原视点附近，遮挡后的空间无法由一个视点确认，边缘偶有拉伸。</p><button class="inline" id="reliefSave">导出单视点模型 GLB '+svg('download')+'</button>'+
    '<h4>三维沙盘</h4><p>按各场景分别建模，可旋转查看，也可导出 GLB。地形、尺度、物件、人物数量和站位只用于解释空间关系。没有对应实测图纸，请勿从模型推断现场精确距离和人数。</p>'+
    '<h4>图像与史料</h4><p>4K 将当前视角按 16∶9 重新取景，输出 3840 × 2160 的 PNG 文件。写实纹理源图为 1672 × 941。图版栏列出馆方公开资料的说明和出处，权利归相应权利人所有。</p>'+
    '<h4>操作方式</h4><p>拖动查看，滚轮或双指缩放。方向键切换场景，加减键缩放，0 复位，H 隐藏或恢复界面，Esc 关闭资料。手机可横屏查看全景。</p>'+
    '<button class="inline" data-tab="0">打开史料档案 '+svg('arrow')+'</button>'+note)
  const button=$('#reliefSave')
  button.hidden=!exportMesh
  button.onclick=()=>{panel.close();exportMesh()}
}
panel.addEventListener('click',e=>{
  const btn=e.target.closest('button')
  if(!btn)return
  const {tab,record:key,scan,chapter}=btn.dataset
  if(tab!==undefined)archive(Number(tab))
  if(key)record(key)
  if(chapter)readChapter(chapters.find(c=>c.id===chapter))
  if(btn.hasAttribute('data-back'))back()
  if(scan){
    const r=records[btn.dataset.key]
    $('#document .bar span').textContent=r.title+'　·　'+r.owner
    const img=$('#document img')
    img.src=pathFor('evidence/'+scan)
    img.alt=r.title
    img.classList.remove('large')
    viewer.showModal()
    $('.paper').scrollTo(0,0)
  }
})
$('#document img').onclick=e=>e.target.classList.toggle('large')
for(const dialog of [panel,viewer]){
  dialog.querySelector('[data-close]').onclick=()=>dialog.close()
  dialog.addEventListener('click',e=>{
    if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()
  })
}
