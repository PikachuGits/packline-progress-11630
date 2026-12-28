import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {cpSync,readFileSync as read,writeFileSync as write,mkdtempSync,rmSync} from 'node:fs'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {build} from '../reference/scripts/build.mjs'
import {serve} from '../reference/scripts/serve.mjs'
import {live,rebuilt,corrupt,screens,samples} from './cases.mjs'
const require=createRequire(new URL('../reference/package.json',import.meta.url))
const {chromium}=require('playwright'),{PNG}=require('pngjs')
const root=fileURLToPath(new URL('../',import.meta.url))
const source=join(root,'inputs')
const cfg=JSON.parse(read(join(source,'case.json')))
const fault=process.argv.includes('--fault')
const replay=fault||process.argv.includes('--replay')
const record=process.argv.includes('--record')&&!fault
const temp=mkdtempSync(join(tmpdir(),'scene-test-'))
const evidence=record?join(root,'rubric/evidence'):temp
const key=replay?'replay':'session',notes=[],faults=[]
const timeout=setTimeout(()=>{console.error('浏览器验收超时');process.exit(1)},200000)
let browser
async function examine([name,width,height],dist,j){
  const {server,url}=await serve(dist)
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce',hasTouch:width<600})
  try{
    const p=await ctx.newPage()
    p.setDefaultTimeout(6500)
    p.on('pageerror',e=>faults.push(e.message))
    p.on('request',r=>{if(!r.url().startsWith(url))faults.push(r.url())})
    p.on('response',r=>{if(!r.ok())faults.push(r.status()+' '+r.url())})
    await p.clock.install({time:new Date('2026-01-01T00:00:00Z')})
    await p.clock.pauseAt(new Date('2026-01-01T00:00:02Z'))
    const r=await p.goto(url)
    assert.equal(r.status(),200)
    const take=async (label,operation,expected,actual,check)=>{
      const id=name+'-'+label,screenshot=id+'.png'
      const data=PNG.sync.read(await p.screenshot({path:join(evidence,screenshot),fullPage:true}))
      const row={id,operation,expected,actual,pass:'否',screenshot,log:key+'.json'}
      notes.push(row)
      await check(data,row)
      row.pass='是'
      console.log(id,operation,'期望',expected.raw,'实际',actual.raw,'是')
      return row
    }
    const harness={p,take,width,height,url,cfg}
    if(j===null)await live(harness)
    else await rebuilt(harness,j)
  }finally{await ctx.close();server.close()}
}
try{
  if(!record)await import('./audit.mjs')
  if(!replay)await import('../offline.mjs')
  browser=await chromium.launch()
  for(const screen of screens){
    if(!replay){await examine(screen,undefined,null);continue}
    for(const [j,[x]] of samples.entries()){
      const base=join(temp,screen[0]+j),input=join(base,'inputs'),dist=join(base,'out')
      cpSync(source,input,{recursive:true})
      write(join(input,'case.json'),JSON.stringify({...cfg,x}))
      build(input,dist)
      if(fault&&j===1){
        const target=join(dist,'main.mjs')
        write(target,corrupt(read(target,'utf8')))
      }
      await examine(screen,dist,j)
    }
  }
  assert.deepEqual(faults,[])
  if(fault)throw Error('损坏的第二步未被检测')
  write(join(evidence,key+'.json'),JSON.stringify({engine:browser.version(),screens,notes,faults},null,2)+'\n')
  console.log(key,notes.length,'条记录通过，异常 0')
}catch(e){console.error(e.message);process.exitCode=1}
finally{
  clearTimeout(timeout)
  await browser?.close()
  rmSync(temp,{force:true,recursive:true})
}
