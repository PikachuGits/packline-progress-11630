import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
import {Line,validate} from './reference/dist/engine.mjs'
const cfg=JSON.parse(read(new URL('inputs/case.json',import.meta.url)))
for(const name of ['src/index.html','src/main.mjs','src/engine.mjs','src/style.css','../inputs/workshop.svg','../inputs/case.json']){
  const file=f=>read(new URL('reference/'+f,import.meta.url))
  assert.deepEqual(file(name),file('dist/'+name.split('/').pop()))
}
let now=0,counter=0
const queue=new Map()
const clock={
  now:()=>now,after(fn,delay){queue.set(++counter,{fn,at:now+delay});return counter},cancel:id=>queue.delete(id)
}
function advance(ms){
  const end=now+ms
  while(queue.size){
    assert.equal(queue.size,1)
    const [id,event]=[...queue][0]
    if(event.at>end)break
    now=event.at;queue.delete(id);event.fn()
  }
  now=end
}
const line=new Line(cfg,()=>{},clock)
assert.equal(line.raw,32)
for(const x of [null,undefined,true,'',NaN,Infinity,-1,100.01,4.333]){
  assert.throws(()=>line.set(x),/x /)
  assert.equal(line.raw,32)
}
for(const [field,change] of [['delay',0],['id','zip'],['step',1.1]]){
  const c=structuredClone(cfg)
  c.events[0][field]=change
  assert.throws(()=>validate(c),e=>e.message.includes('events[0].'+field))
}
for(let i=0;i<=10000;i++){
  line.set(i/100)
  assert(Math.abs(20+i/200-line.raw)<1e-6)
  assert(!line.done)
}
const stale=[]
function save(){stale.push([...queue.values()][0].fn)}
for(const x of [100,35.14,16,80,24,0,24,80,16,35.14,100]){
  line.set(x);line.run();save();advance(98);line.pause()
  assert(!queue.size);advance(10000)
  line.run();save();advance(99)
  assert.equal(line.parts[1],Math.round(x*100))
  line.fail();assert(!queue.size)
  line.run();save()
}
line.replay();save();advance(179);line.set(80);line.run()
for(const cb of stale.reverse())assert.equal(cb(),false)
advance(259);assert.equal(line.raw,60)
advance(1);assert.equal(line.raw,62)
for(let cycle=0;cycle<2;cycle++){
  line.replay()
  for(const [ms,expect] of [[1799,18],[1,20],[6499,68],[1,70],[3999,98.5],[1,100]]){
    advance(ms);assert.equal(line.raw,expect)
    assert.equal(line.done,expect===100)
  }
  assert.equal(queue.size,0)
}
line.set(cfg.x)
assert.equal(line.raw,32)
console.log('通过 10001 个压缩率、12 个错误输入、34 个旧回调和两轮边界时刻。全部结束后 0 个定时器。')
