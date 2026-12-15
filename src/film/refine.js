// One Loop subdivision step on the indexed adult head mesh. Cache per
// source so that multiple identities can reuse the same neutral skin.
const cache=new WeakMap()
const stride=3
export function refine(raw){
  if(cache.has(raw))return cache.get(raw)
  const {position:p,indices:tri}=raw
  const count=p.length/stride
  const adjacent=Array.from({length:count},()=>new Set())
  const edges=new Map(),position=p.slice(),indices=[]
  function split(a,b,c){
    const key=Math.min(a,b)*count+Math.max(a,b)
    const existing=edges.get(key)
    if(existing){
      for(let k=0;k<stride;k++){
        position[existing.index*stride+k]=(3*(p[a*stride+k]+p[b*stride+k])+p[c*stride+k]+p[existing.other*stride+k])/8
      }
      return existing.index
    }
    const index=position.length/stride
    for(let k=0;k<stride;k++)position.push((p[a*stride+k]+p[b*stride+k])*.5)
    adjacent[a].add(b)
    adjacent[b].add(a)
    edges.set(key,{index,other:c})
    return index
  }
  for(let i=0;i<tri.length;i+=3){
    const a=tri[i],b=tri[i+1],c=tri[i+2]
    const ab=split(a,b,c),bc=split(b,c,a),ca=split(c,a,b)
    indices.push(a,ab,ca,b,bc,ab,c,ca,bc,ab,bc,ca)
  }
  for(let i=0;i<count;i++){
    const ring=adjacent[i],n=ring.size
    if(n<3||p[i*stride+1]<-.119)continue
    const weight=n===3?3/16:3/(8*n)
    for(let k=0;k<stride;k++){
      let delta=0
      for(const j of ring)delta+=p[j*stride+k]-p[i*stride+k]
      position[i*stride+k]+=weight*delta
    }
  }
  const result={position,indices,eye:raw.eye}
  cache.set(raw,result)
  return result
}
