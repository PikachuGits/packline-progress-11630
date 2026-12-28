import assert from 'node:assert/strict'
export const screens=[['wide',1280,900],['phone',390,844]]
export const samples=[[24,32],[80,60],[24,32]]
export const corrupt=source=>source.replace('dataset.raw=raw','dataset.raw=32')
const state=()=>{
  const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
  const show=s=>getComputedStyle(q(s)).display!=='none'
  const rect=e=>e.getBoundingClientRect(),overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
  const controls=all('input,button').map(rect)
  const svg=q('#scene svg')
  const position=q('#cargo').transform.baseVal.getItem(0).matrix.e
  const probe=new DOMPoint(position-5,242).matrixTransform(svg.getScreenCTM())
  return {
    raw:Number(q('#meter').dataset.raw),aria:Number(q('#meter').getAttribute('aria-valuenow')),
    label:parseFloat(q('#percent').textContent),status:q('#status').dataset.stage,text:q('#status').textContent,
    parts:all('#stations strong').map(e=>parseFloat(e.textContent)),field:q('#x').value,
    error:q('#error').textContent,selected:q('#readout').textContent,
    position,travel:Number(q('#travel').getAttribute('width')),probe:[Math.round(probe.x+scrollX),Math.round(probe.y+scrollY)],
    seal:show('#seal'),open:show('#open'),head:show('#head'),scanner:show('#scanner'),uplink:show('#uplink'),
    overflow:document.documentElement.scrollWidth>innerWidth||controls.some(r=>r.left<0||r.right>innerWidth+.1),
    overlap:overlap(rect(q('h1')),rect(q('#meter')))||controls.some((a,i)=>controls.slice(i+1).some(b=>overlap(a,b))),
    animations:svg.getAnimations({subtree:true}).length
  }
}
async function snapshot({p,take},id,desc,parts,status,extra={}){
  await p.locator('#cargo').waitFor()
  const actual=await p.evaluate(state)
  const raw=parts[0]/5+parts[1]/2+parts[2]*.3
  const expected={raw,parts,status,field:String(parts[1]),...extra}
  return take(id,desc,expected,actual,png=>{
    if(!Number.isFinite(actual.raw)||Math.abs(actual.raw-raw)>=1e-6)
      throw Error(`${id} 第${extra.step??'-'}步 x=${parts[1]} 期望 ${raw} 实际 ${actual.raw}`)
    assert.equal(actual.aria,actual.raw,id)
    assert.equal(actual.label,Number(actual.raw.toFixed(2)),id)
    assert.deepEqual(actual.parts,parts,id)
    assert.equal(actual.field,expected.field,id)
    assert.equal(actual.status,status,id)
    assert.equal(actual.seal,raw===100,id)
    assert.equal(actual.open,raw<100,id)
    assert.equal(actual.scanner,parts[0]<100,id)
    assert.equal(actual.head,parts[1]<100,id)
    assert.equal(actual.uplink,parts[1]===100&&raw<100,id)
    assert.equal(actual.error!=='',!!extra.invalid,id)
    if(extra.invalid)assert(actual.error.includes('x 压缩完成率'))
    if(extra.selected)assert(actual.selected.includes(extra.selected))
    assert(!actual.overlap&&!actual.overflow&&!actual.animations,id+' 布局或减动')
    assert(Math.abs(actual.position-(120+9.6*raw))<.0001,id+' 箱体位置')
    assert(Math.abs(actual.travel-9.6*raw)<1e-6,id+' 轨道填充')
    const [x,y]=actual.probe
    const colors=[]
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){
      const i=((y+b)*png.width+x+a)*4
      colors.push([...png.data.subarray(i,i+3)])
    }
    actual.match=colors.filter(c=>c.every((v,k)=>Math.abs(v-[247,177,86][k])<=8)).length
    assert(actual.match>=4,id+' 纸箱像素 '+JSON.stringify(colors))
  })
}
export async function rebuilt(h,j){
  const [x]=samples[j]
  await snapshot(h,'build'+(j+1),'独立重建 x='+x,[100,x,0],'waiting',{step:j+1})
}
export async function live(h){
  const {p,width}=h
  const tap=s=>width<600?p.tap(s):p.click(s)
  const fill=async text=>{await p.fill('#x',String(text));await tap('#apply')}
  const snap=(...args)=>snapshot(h,...args)
  const start=[100,24,0],edit=[100,80,0]
  await snap('start','初始进度',start,'waiting')
  await fill(80);await snap('edit','确认 80',edit,'waiting')
  await tap('#stations button:last-child')
  await snap('select','查看上传权重',edit,'waiting',{selected:'选中 · 上传'})
  await tap('#reset');await tap('#reset')
  await snap('reset','连续两次重置',start,'waiting',{selected:'当前 · 压缩'})
  for(const [label,value] of [['empty',''],['negative','-1'],['precision','1.001'],['overflow','101']]){
    await fill(value);await snap(label,'拒绝输入 '+JSON.stringify(value),start,'waiting',{field:value,invalid:true})
  }
  await fill('0');await snap('zero','压缩尚未开始',[100,0,0],'waiting')
  await fill('12.35');await snap('decimal','保留 12.35 输入精度',[100,12.35,0],'waiting')
  await tap('#replay');await p.clock.runFor(540)
  await snap('scan','重放到 540 ms',[30,0,0],'running')
  await p.clock.runFor(1259)
  await snap('scanLast','校验末次回执前 1 ms',[90,0,0],'running')
  await p.clock.runFor(1);await snap('zip','校验完成',[100,0,0],'running')
  await p.clock.runFor(105);await tap('#play');await p.clock.fastForward(20000)
  await snap('pause','暂停 20 秒',[100,0,0],'paused')
  await tap('#play');await p.clock.runFor(154)
  await snap('resume','恢复后 154 ms',[100,0,0],'running')
  await p.clock.runFor(1);await snap('next','恢复后 155 ms',[100,4,0],'running')
  await tap('#step');await snap('step','单步后暂停',[100,8,0],'paused')
  await tap('#play');await p.clock.runFor(259);await tap('#fail')
  await p.clock.fastForward(30000)
  await snap('fail','距离回执 1 ms 时中断',[100,8,0],'error')
  await tap('#play');await p.clock.runFor(260)
  await snap('retry','重试一个完整间隔',[100,12,0],'running')
  for(const [id,list] of [['forward',[24,12.35,80]],['reverse',[80,12.35,24]]]){
    for(const x of list){
      await tap('#play');await p.clock.runFor(128);await fill(x)
    }
    await p.clock.fastForward(25000)
    await snap(id,'快速改值 '+list.join('→'),[100,list.at(-1),0],'waiting')
  }
  await fill(100);await snap('upload','仅压缩满值',[100,100,0],'waiting')
  await tap('#replay');await p.clock.runFor(12299)
  await snap('almost','重放 12299 ms',[100,100,95],'running')
  await p.clock.runFor(1);await p.clock.fastForward(25000)
  await snap('done','满值封箱，等候 25 秒',[100,100,100],'done')
  await p.emulateMedia({reducedMotion:'no-preference'})
  await tap('#replay');await p.clock.runFor(180)
  assert(p.locator('#cargo'))
  const transition=await p.locator('#cargo').evaluate(e=>getComputedStyle(e).transitionDuration)
  assert.notEqual(transition,'0s')
}
