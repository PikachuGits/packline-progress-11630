export function validX(x){
  if(typeof x!=='number'||!Number.isFinite(x)||x<0||x>100||Math.round(x*100)/100!==x)throw Error('x 压缩完成率为 0 至 100 的数字，最多两位小数')
  return x
}
export function validate(c){
  validX(c?.x)
  if(JSON.stringify(c.weights)!=='[20,50,30]')throw Error('weights 需按顺序为 20、50、30')
  if(c.rail?.left!==120||c.rail?.right!==1080)throw Error('rail.left 和 rail.right 应为 120 与 1080')
  if(!Array.isArray(c.events)||c.events.length!==3)throw Error('events 应有三条工序')
  c.events.forEach((e,i)=>{
    if(e?.id!==['check','zip','send'][i])throw Error('events['+i+'].id 工序错误')
    for(const [key,min,max] of [['delay',100,5000],['step',1,100]])if(!Number.isInteger(e[key])||e[key]<min||e[key]>max)throw Error('events['+i+'].'+key+' 数值越界')
  })
  return c
}
const clock={now:()=>performance.now(),after:(fn,ms)=>setTimeout(fn,ms),cancel:id=>clearTimeout(id)}
export class Line {
  constructor(config,paint,c=clock){
    this.cfg=validate(config)
    this.paint=paint
    this.clock=c
    this.epoch=0
    this.timer=null
    this.set(config.x)
  }
  get index(){return this.parts.findIndex(v=>v<10000)}
  get raw(){return this.parts.reduce((a,v,i)=>a+v*this.cfg.weights[i],0)/10000}
  get done(){return this.index<0}
  get event(){return this.cfg.events[this.index]}
  get running(){return this.status==='running'}
  stop(){
    this.epoch++
    if(this.timer!==null)this.clock.cancel(this.timer)
    this.timer=null
  }
  set(x,fromStart=false){
    validX(x)
    this.stop()
    this.parts=fromStart?[0,0,0]:[10000,Math.round(x*100),0]
    this.status='waiting'
    this.left=this.event.delay
    this.paint(this)
  }
  schedule(){
    const request=++this.epoch
    this.due=this.clock.now()+this.left
    this.timer=this.clock.after(()=>this.receive(request),this.left)
  }
  receive(id){
    if(id!==this.epoch||!this.running)return false
    this.advance(true)
    return true
  }
  advance(auto=false){
    if(this.done||this.status==='error')return
    this.stop()
    this.parts[this.index]=Math.min(10000,this.parts[this.index]+100*this.event.step)
    this.left=this.done?0:this.event.delay
    this.status=this.done?'done':auto?'running':'paused'
    if(this.running)this.schedule()
    this.paint(this)
  }
  run(){
    if(this.running||this.done)return
    this.status='running'
    this.schedule()
    this.paint(this)
  }
  pause(){
    if(!this.running)return
    this.left=Math.max(0,this.due-this.clock.now())
    this.stop()
    this.status='paused'
    this.paint(this)
  }
  fail(){
    if(this.done)return
    this.stop()
    this.status='error'
    this.left=this.event.delay
    this.paint(this)
  }
  replay(){this.set(0,true);this.run()}
}
