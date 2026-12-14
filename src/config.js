export const settings = {
  frame:{ width:3840, height:2160, scaleLimit:2, pixelLimit:3840*2160, shadow:2048 },
  lens:{
    field:44, clipNear:.05, clipFar:220,
    near:2, far:34, margin:.037, sway:.35, travel:.044,
    maxZoom:3.25, meshStep:2, portraitFocus:.7
  },
  orbit:{ field:33, yaw:.61, pitch:.54, minPitch:.13, maxPitch:1.49, minZoom:.65, maxZoom:3.8, speed:4.2 },
  steps:{ control:1.25, wheel:.0012, easing:.22, threshold:.0002 },
  exportLabel:'南京大屠杀历史场景复原　·　AI 辅助示意，非历史照片',
  title:'南京大屠杀历史场景复原',
  idleMessage:2800
}
export const pathFor = name=>globalThis.embeddedAssets?.[name]??'./'+name
export const asset = (id,ext='webp')=>pathFor('scene/'+id+'.'+ext)
export const indexLabel = i=>String(i+1).padStart(2,'0')
