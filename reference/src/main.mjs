import {Line,validate,validX} from './engine.mjs'
const $=s=>document.querySelector(s)
const names=['校验','压缩','上传']
const input=$('#x'),scene=$('#scene')
const fmt=n=>String(Number(n.toFixed(3)))
function start(cfg,svg){
  const template=new DOMParser().parseFromString(svg,'image/svg+xml')
  if(template.querySelector('parsererror'))throw Error('workshop.svg 解析失败')
  scene.replaceChildren(template.documentElement)
  const stations=names.map((name,i)=>{
    const btn=document.createElement('button')
    btn.innerHTML=`<div><b>0${i+1} </b>${name}</div><small>权重 ${cfg.weights[i]}%</small><span></span><strong></strong><small></small>`
    btn.onclick=()=>{selected=i;describe(machine)}
    $('#stations').append(btn)
    return btn
  })
  let selected=-1
  const describe=s=>{
    const i=selected<0?(s.done?2:s.index):selected
    stations.forEach((btn,n)=>btn.setAttribute('aria-pressed',i===n))
    $('#readout').textContent=`${selected<0?'当前':'选中'} · ${names[i]} 计入 ${fmt(s.parts[i]*cfg.weights[i]/10000)} / ${cfg.weights[i]} 点`
  }
  const tr=(selector,x,y)=>$(selector).setAttribute('transform',`translate(${x} ${y})`)
  const show=(selector,active)=>$(selector).style.display=active?'inline':'none'
  const media=matchMedia('(max-width:690px)')
  const camera=(x)=>{
    const left=Math.min(492,Math.max(0,x-354))
    $('#scene svg').setAttribute('viewBox',media.matches?`${left} 0 708 369`:'0 0 1200 369')
  }
  const render=s=>{
    const {raw,status,parts,index,running,done}=s
    const failed=status==='error'
    const x=cfg.rail.left+(cfg.rail.right-cfg.rail.left)*raw/100
    scene.dataset.run=running
    camera(x)
    tr('#cargo',x,0)
    $('#cargo').dataset.position=raw
    $('#travel').setAttribute('width',x-cfg.rail.left)
    const phase=parts[1]/10000
    const depth=index===1?Math.round(19*phase+(1-Math.cos(phase*8*Math.PI))*6):0
    tr('#press',0,96+depth)
    $('#piston').setAttribute('height',45+depth)
    tr('#layers',0,phase*39)
    $('#wheel').setAttribute('transform',`translate(801 173) rotate(${raw*4})`)
    $('#smallWheel').setAttribute('transform',`translate(862 198) scale(.55) rotate(${-raw*8})`)
    $('#rollers').setAttribute('patternTransform',`translate(${x} 0)`)
    show('#seal',done);show('#open',!done);show('#beam',!done&&!failed);show('#head',index===0||index===1)
    show('#scanner',index===0);tr('#scanner',0,141+parts[0]/100)
    show('#uplink',index===2);tr('#uplink',0,39-(parts[2]/100%20)*2)
    $('#meter').dataset.raw=raw
    $('#meter').setAttribute('aria-valuenow',raw)
    $('#percent').innerHTML=Number(raw.toFixed(2))+'<i>%</i>'
    $('#status').dataset.stage=status
    $('#status').textContent=done?'已封箱 · 任务完成':names[index]+' · '+({waiting:'等待启动',paused:'已暂停',running:'进行中',error:'中断，请重试'})[status]
    input.value=parts[1]/100
    stations.forEach((btn,i)=>{
      btn.querySelector('strong').textContent=parts[i]/100+'%'
      btn.dataset.complete=parts[i]===10000
      btn.querySelector('small:last-child').textContent=parts[i]===10000?'已完成':i!==index?'未开始':failed?'中断':running?'进行中':status==='paused'?'已暂停':'待启动'
      btn.style.setProperty('--pct',parts[i]/100+'%')
    })
    $('#play span').textContent=({waiting:'启动',paused:'继续',running:'暂停',error:'重试',done:'完成'})[status]
    $('#play path').setAttribute('d',running?'M4 4H8V16H4ZM12 4H16V16H12Z':'M5 4L15 10L5 16Z')
    $('#fail').disabled=$('#step').disabled=failed||done
    $('#play').disabled=done
    describe(s)
  }
  const machine=new Line(cfg,render)
  media.addEventListener('change',()=>camera(cfg.rail.left+(cfg.rail.right-cfg.rail.left)*machine.raw/100))
  const clear=()=>{$('#error').textContent='';input.removeAttribute('aria-invalid')}
  function action(task){clear();selected=-1;task()}
  $('#play').onclick=()=>action(()=>machine.running?machine.pause():machine.run())
  $('#step').onclick=()=>action(()=>machine.advance())
  $('#replay').onclick=()=>action(()=>machine.replay())
  $('#fail').onclick=()=>action(()=>machine.fail())
  $('#reset').onclick=()=>action(()=>machine.set(cfg.x))
  input.oninput=()=>{
    const draft=input.value
    clear()
    machine.pause()
    input.value=draft
  }
  $('form').onsubmit=e=>{
    e.preventDefault()
    const draft=input.value.trim()
    try{
      const x=validX(/^\d+(?:\.\d{1,2})?$/.test(draft)?Number(draft):NaN)
      action(()=>machine.set(x))
    }catch(err){
      $('#error').textContent=err.message
      input.setAttribute('aria-invalid','true')
    }
  }
}
async function get(name){
  const r=await fetch(name)
  if(!r.ok)throw Error(name+' HTTP '+r.status)
  return r.text()
}
try{
  const [data,svg]=await Promise.all(['case.json','workshop.svg'].map(get))
  start(validate(JSON.parse(data)),svg)
}catch(e){
  $('#status').textContent='输入错误'
  $('#error').textContent=e.message
  document.querySelectorAll('button,input').forEach(e=>e.disabled=true)
}
