import {$,reduce,clamp,icon,surface,chime} from './ui.js'
import {chapters,end,evaluate} from './score.js'
import {createRenderer} from './ice.js'

const pad=n=>String(n).padStart(2,'0')
export function player(){
  const canvas=$('ice'),studio=$('studio'),seek=$('seek')
  const options={yaw:0,power:1,hue:0,size:1,tech:false,particles:true,jewels:true,grid:false}
  let t=0,playing=false,started=false,dragging=false,speed=1,last=-1,logKey='',renderer
  let following=true,lastClock=-1
  const buttons=chapters.map(([at,title],index)=>{
    const btn=document.createElement('button')
    btn.innerHTML='<b>'+pad(index+1)+'</b>'+title
    btn.onclick=()=>{
      // Hold the middle of the selected shot if the viewer paused for inspection.
      const sample=[3.2,7,18.8,28,33,43]
      if(t>=end&&!reduce.matches)start(true)
      jump(playing?at:sample[index])
    }
    $('chapters').append(btn)
    return btn
  })
  const thread=$('thread')
  thread.onscroll=()=>{following=thread.scrollHeight-thread.scrollTop-thread.clientHeight<12}
  function transcript(log){
    const key=log.length+'-'+log.at(-1).copy.length
    if(logKey===key)return
    logKey=key
    const messages=$('messages')
    while(messages.childElementCount>log.length)messages.lastChild.remove()
    log.forEach(({user,copy,typing},i)=>{
      let item=messages.children[i]
      if(!item){
        item=document.createElement('div')
        item.innerHTML='<strong>'+(user?'BẠN':'SAMERO')+'</strong><span></span>'
        messages.append(item)
      }
      item.className='msg'+(user?' user':'')+(typing?' typing':'')
      if(item.lastChild.textContent!==copy)item.lastChild.textContent=copy
    })
    if(following)thread.scrollTop=thread.scrollHeight
  }
  function start(value){
    playing=value
    icon($('play'),playing?'pause':'play',playing?'Tạm dừng':'Phát')
    if(playing)wake()
  }
  function jump(value){
    started=true
    following=true
    t=clamp(value,0,end)
    if(t===end)start(false)
    wake()
  }
  function tick(dt){
    if(playing&&!dragging){
      t=clamp(t+dt*speed,0,end)
      if(t===end)start(false)
    }
    const {index,log}=evaluate(t,reduce.matches)
    transcript(log)
    if(last!==index){
      if(last>=0&&!dragging)chime(index)
      last=index
      $('status').lastElementChild.textContent=chapters[index][3]
      $('shot').textContent=pad(index+1)+' / '+chapters[index][2]
      buttons.forEach((el,i)=>el.ariaPressed=String(i===index))
    }
    buttons.forEach((el,i)=>{
      const pct=clamp((t-chapters[i][0])/((chapters[i+1]?.[0]??end)-chapters[i][0]))
      el.style.setProperty('--fill',pct*100+'%')
    })
    if(!dragging)seek.value=t
    seek.style.setProperty('--pos',t/end*100+'%')
    if(Math.floor(t)!==lastClock){
      lastClock=Math.floor(t)
      $('clock').textContent='00:'+pad(lastClock)
      seek.setAttribute('aria-valuetext',lastClock+' giây, '+chapters[index][1])
    }
    renderer??=createRenderer(canvas)
    const angle=renderer(t,options)
    if(angle!==undefined)$('angle').textContent='Y '+((angle+360)%360)+'°'
    return playing&&!dragging
  }
  const wake=surface(canvas,tick,()=>{if(following)thread.scrollTop=thread.scrollHeight})
  new IntersectionObserver(([entry])=>{
    if(entry.intersectionRatio>=.55&&!started){
      started=true
      if(!reduce.matches)start(true)
      else jump(3.2)
    }
  },{threshold:.55}).observe(canvas)
  reduce.addEventListener('change',()=>{if(reduce.matches)start(false)})
  const toggle=()=>{started=true;if(t>=end)jump(0);start(!playing)}
  $('play').onclick=toggle
  $('restart').onclick=()=>{options.yaw=0;jump(0);start(true)}
  $('prev').onclick=()=>jump(t-3)
  $('next').onclick=()=>jump(t+3)
  $('rate').onchange=e=>{speed=+e.target.value}
  seek.oninput=()=>jump(+seek.value)
  seek.onpointerdown=e=>{seek.setPointerCapture(e.pointerId);dragging=true}
  seek.onlostpointercapture=()=>{dragging=false;wake()}
  seek.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();jump(t+(e.key==='ArrowLeft'?-1:1))}}
  for(const a of [$('launch'),document.querySelector('#end .cta')]){
    a.addEventListener('click',()=>{
      started=true;options.yaw=0
      jump(0);start(true)
    })
  }
  function mode(tech){
    options.tech=tech
    $('tech').ariaPressed=String(tech)
    $('beauty').ariaPressed=String(!tech)
    wake()
  }
  $('tech').onclick=()=>mode(true)
  $('beauty').onclick=()=>mode(false)
  function adjust(open){
    $('tune').ariaExpanded=String(open)
    $('adjust').hidden=!open
  }
  $('tune').onclick=()=>adjust($('adjust').hidden)
  $('close').onclick=()=>adjust(false)
  function expand(value){
    document.body.classList.toggle('expanded',value)
    $('expand').ariaPressed=String(value)
    icon($('expand'),value?'shrink':'expand',value?'Thu nhỏ':'Mở rộng')
    for(const other of document.querySelectorAll('header,footer,main>section:not(#lab),#lab .partHead,.skip'))other.inert=value
    if(!value)studio.scrollIntoView({block:'center',behavior:'instant'})
    wake()
  }
  $('expand').onclick=()=>expand(!document.body.classList.contains('expanded'))
  function settings(){
    for(const input of $('adjust').querySelectorAll('input')){
      if(input.type==='range'){
        input.previousElementSibling.value=input.value+input.dataset.unit
        options[input.id]=input.value/(input.id==='hue'?1:100)
      }else options[input.id]=input.checked
    }
    wake()
  }
  $('adjust').oninput=settings
  $('defaults').onclick=()=>{
    for(const el of $('adjust').querySelectorAll('input')){
      if(el.type==='range')el.value=el.defaultValue
      else el.checked=el.defaultChecked
    }
    settings()
  }
  settings()
  let x=0
  canvas.onpointerdown=e=>{
    adjust(false);x=e.clientX;canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return
    options.yaw+=(e.clientX-x)*.013;x=e.clientX;wake()
  }
  $('resetCam').onclick=()=>{options.yaw=0;wake()}
  canvas.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();options.yaw+=(e.key==='ArrowLeft'?-1:1)*.14;wake()}
    if(e.code==='Space'){e.preventDefault();toggle()}
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(!$('adjust').hidden)adjust(false)
      else if(document.body.classList.contains('expanded'))expand(false)
    }
  })
}
