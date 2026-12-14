import {browserTest,errors} from './browser.mjs'
import {chapters} from '../src/chapters.js'
import {indexLabel} from '../src/config.js'
import {makeModel} from '../src/models.js'
import assert from 'node:assert/strict'

const files=chapters.map((c,i)=>{
  const {model}=makeModel(c)
  return {name:indexLabel(i)+'-'+c.title+'.glb',total:model.children.reduce((n,m)=>n+m.count,0)}
})
const {page,browser}=await browserTest()
try{
  const results=await page.evaluate(async files=>{
    const {GLTFLoader}=await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js')
    const loader=new GLTFLoader()
    const checks=[]
    for(const file of files){
      const url=dir=>'/output/'+dir+'/'+file.name
      const structure=await loader.loadAsync(url('models'))
      let colored=0
      structure.scene.traverse(obj=>{
        if(obj.isInstancedMesh&&obj.instanceColor)colored+=obj.count
      })
      const surface=await loader.loadAsync(url('relief'))
      const mesh=surface.scene.getObjectByProperty('isMesh',true)
      checks.push({name:file.name,total:file.total,colored,texture:mesh.material.map.image.width,
        cameras:surface.cameras.length,vertices:mesh.geometry.attributes.position.count})
    }
    return checks
  },files)
  for(const r of results){
    assert.equal(r.colored,r.total)
    assert.equal(r.cameras,1)
    assert(r.texture>0&&r.vertices>100000)
  }
  console.table(results)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
