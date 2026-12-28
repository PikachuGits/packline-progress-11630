import {fileURLToPath} from 'node:url'
import {readFileSync, readdirSync, existsSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const require=createRequire(new URL('../reference/package.json',import.meta.url))
const {PNG}=require('pngjs')
const base=fileURLToPath(new URL('../',import.meta.url))
const text=f=>readFileSync(join(base,f),'utf8')
const json=f=>JSON.parse(text(f))
const digest=data=>createHash('sha256').update(data).digest('hex')
function list(prefix=''){
  return readdirSync(join(base,prefix),{withFileTypes:true}).flatMap(e=>{
    if(['node_modules','.git','.DS_Store'].includes(e.name))return []
    const path=prefix+e.name
    return e.isDirectory()?list(path+'/'):[path]
  })
}
const manifest=json('rubric/registry.json')
const entries=Object.keys(manifest)
let png=0,licenses=0
for(const f of entries){
  const item=manifest[f]
  const path=join(base,f)
  if(!existsSync(path)||(process.argv.includes('--missing')&&f==='rubric/evidence/phone-done.png'))throw Error('缺失证据 '+f)
  const data=readFileSync(path)
  assert.equal(digest(data),item.sha256,f+' 摘要')
  assert(item.author&&item.method&&item.purpose&&item.license&&item.version,f+' 来源')
  if(f.endsWith('.png')){
    const image=PNG.sync.read(data)
    assert.equal(image.width,f.includes('wide-')?1280:390)
    assert(image.height>800)
    png++
  }
  if(f.startsWith('licenses/')){
    const upstream=join(base,'reference/node_modules/',f.slice(9))
    assert.deepEqual(readFileSync(upstream),data,f)
    licenses++
  }
}
assert.deepEqual(list().filter(f=>f!=='rubric/registry.json').sort(),entries.sort(),'归档清单')
const lock=json('reference/package-lock.json')
for(const key of Object.keys(lock.packages).filter(Boolean)){
  const pack=lock.packages[key]
  assert(pack.integrity&&pack.resolved.startsWith('https://registry.npmjs.org/'))
  assert.equal(pack.version,json('reference/'+key+'/package.json').version)
}
let count=0
for(const [name,len] of [['session',48],['replay',6]]){
  const results=json('rubric/evidence/'+name+'.json')
  assert.deepEqual(results.faults,[])
  assert.equal(results.notes.length,len)
  for(const item of results.notes){
    assert.equal(item.pass,'是')
    assert(item.operation&&item.expected&&item.actual)
    assert(Math.abs(item.expected.raw-item.actual.raw)<1e-6)
    assert.equal(item.screenshot,item.id+'.png')
    assert(manifest['rubric/evidence/'+item.screenshot])
    assert.equal(item.log,name+'.json')
    assert(text('rubric/evidence/'+name+'.log').includes(item.id))
    count++
  }
}
assert.equal(png,count)
console.log('审计通过',entries.length,'项登记，另有登记表自身。',png,'份 PNG，',licenses,'份上游原文，',count,'项记录。')
