import {readFileSync as read, mkdirSync, copyFileSync} from 'node:fs'
import {resolve,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
import {validate} from '../src/engine.mjs'
const base=fileURLToPath(new URL('../',import.meta.url))
export function build(input=resolve(base,'../inputs'),target=resolve(base,'dist')){
  let c
  try{ c=validate(JSON.parse(read(resolve(input,'case.json'),'utf8'))) }
  catch(e){ throw Error('case.json · '+e.message) }
  const sources=['index.html','main.mjs','engine.mjs','style.css'].map(n=>resolve(base,'src',n))
  const assets=['case.json','workshop.svg'].map(n=>resolve(input,n))
  mkdirSync(target,{recursive:true})
  for(const item of [...sources,...assets]) copyFileSync(item,resolve(target,basename(item)))
  console.log('构建成功，输入 x',c.x)
}
if(process.argv[1]===fileURLToPath(import.meta.url))build()
