import {$,reduce,clamp,icon,surface,chime} from './ui.js'
import {state as s,emit,on,dna,forms,rates,pigments,update} from './state.js'
import {size} from './brush.js'
import {phases,score,creature} from './ray.js'
import {portrait} from './companion.js'
const pad=n=>String(n).padStart(2,'0')
const narrow=matchMedia('(max-width:730px),(max-aspect-ratio:1/1) and (max-width:1100px)')
export function chamber(){
 const cv=$('stage'),seek=$('seek')
 let lastIndex=-1,scrubbing=false
 const groups=[]
 function choices(id,field,labels,draw){
  const list=labels.map((title,i)=>{
   const b=document.createElement('button')
   b.title=title;b.ariaLabel=title;draw(b,i,title)
   b.onclick=()=>{update({[field]:i});chime(i+2)}
   $(id).append(b)
   return b
  })
  groups.push(()=>list.forEach((b,i)=>b.ariaPressed=String(i===s.config[field])))
 }
 const marks=[
 'M2 6Q10 13 16 5Q22 13 30 6Q24 17 18 18L16 26L14 18Q8 17 2 6Z',
 'M16 14C-6 -7 0 21 11 16C0 23 13 31 16 20C20 31 32 24 21 16C32 20 38 -7 16 14Z',
 'M16 9L30 2L23 13L29 12L20 18L22 24L16 20L10 24L12 18L3 12L9 13L2 2Z']
 choices('forms','form',forms,(b,i,title)=>{
  b.innerHTML='<svg viewBox="0 0 32 28" fill="none" stroke="currentColor" stroke-width="1.4"><path d="'+marks[i]+' M16 8v17"/></svg>'+title
 })
 choices('beats','beat',['Êm','Vừa','Nhanh'],(b,i,t)=>b.textContent=t)
 choices('colors','pigment',pigments.map(p=>p[0]),(b,i)=>b.style.setProperty('--chip',pigments[i][2]))
 const steps=phases.map(([at,label],i)=>{
  const b=document.createElement('button')
  b.innerHTML='<b>'+pad(i+1)+'</b>'+label
  b.onclick=()=>jump(s.playing?at:at+([2,3.8,4,4,4,3,4,4][i]))
  $('steps').append(b)
  return b
 })
 function draw(dt){
  if(s.playing&&!s.paused&&!scrubbing){
   s.time=clamp(s.time+dt*s.speed,0,40)
   if(s.time>=40)play(false)
  }
  const t=s.time,d=dna(),index=score(t).index
  const base=size(cv)
  if(!base)return false
  const {c,w,h}=base
  const small=narrow.matches,full=document.body.classList.contains('full'),edit=s.edit&&!full
  const freeH=h-(edit&&small?119*base.d:!full&&!edit?58*base.d:0)
  const z=Math.min(w/(edit&&!small?930:750),freeH/452)
  c.save();c.translate(w*(edit&&!small?.592:.5),freeH*.51+(small?13:0)*base.d);c.scale(z,z)
  creature(c,d,t,{tech:s.inspect,turn:s.yaw,small,labelSize:Math.max(12,10*base.d/z)})
  c.restore()
  if(!scrubbing)seek.value=t
  seek.style.setProperty('--percent',t*2.5+'%')
  $('time').textContent='00:'+pad(Math.floor(t))
  if(lastIndex!==index){
   if(lastIndex!==-1&&s.playing&&!scrubbing)chime(index)
   lastIndex=index;steps.forEach((b,i)=>b.ariaPressed=String(index===i))
  }
  let msg=phases[index][2]
  if(index===0)msg='Hạt sáng đang mở. Hãy xem phần lõi biến thành đôi cánh.'
  if(index===7)msg=d.shape+' đã thức tỉnh. Thử đổi hình thái hoặc mang bạn nhỏ về nhà.'
  const elapsed=t-phases[index][0]
  $('cue').textContent=msg.slice(0,reduce.matches?msg.length:Math.floor(elapsed*42)+1)
  portrait(t,index)
  return s.playing&&!s.paused&&!scrubbing
 }
 const wake=surface(cv,draw)
 function config(){
  groups.forEach(f=>f())
  $('radius').value=s.config.radius
  $('radius').style.setProperty('--percent',(s.config.radius-70)*2+'%')
  $('radiusText').value=s.config.radius+'%'
  for(const key of ['trails','satellites'])$(key).checked=s.config[key]
  $('code').textContent=JSON.stringify(dna(),null,2)
  $('copy').textContent='Sao chép JSON'
  wake()
 }
 $('radius').oninput=e=>update({radius:+e.target.value})
 for(const key of ['trails','satellites'])$(key).onchange=e=>update({[key]:e.target.checked})
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('code').textContent);$('copy').textContent='Đã sao chép'}
  catch{const range=document.createRange();range.selectNodeContents($('code'));getSelection().removeAllRanges();getSelection().addRange(range);$('copy').textContent='Đã chọn văn bản'}
 }
 function play(value){
  s.playing=value
  icon($('play'),s.playing&&!s.paused?'pause':'play',s.playing&&!s.paused?'Tạm dừng':'Phát')
  wake()
 }
 function jump(t){s.time=clamp(t,0,40);s.seen=true;if(s.time>=40)play(false);wake()}
 function resume(){if(s.paused){s.paused=false;emit('motion')}play(true)}
 function toggle(){
  s.seen=true
  if(s.playing&&!s.paused)return play(false)
  if(s.time===40)jump(0)
  resume()
 }
 function mode(edit){
  s.edit=edit
  $('genesis').classList.toggle('crafting',edit)
  $('edit').ariaPressed=String(edit);$('gen').ariaPressed=String(!edit)
  $('act').textContent=edit?'03   /   REALITY':'02   /   GENESIS'
  $('actTitle').textContent=edit?'Reality Forge':'Genesis Chamber'
  if(edit&&s.time<34){jump(37);play(false)}
  if(!edit&&!s.seen)begin()
  emit('navigation');wake()
 }
 function begin(){
  s.seen=true;s.awakened=true
  jump(s.paused?2.4:0);play(!s.paused);emit('awaken')
 }
 on('genesis',()=>mode(false))
 on('forge',()=>mode(true))
 $('gen').onclick=()=>{mode(false);history.replaceState(null,'','#genesis')}
 $('edit').onclick=()=>{mode(true);history.replaceState(null,'','#forge')}
 on('replay',()=>{s.yaw=0;jump(0);mode(false);resume()})
 on('reset',()=>{
  s.time=0;s.yaw=0;s.seen=false;s.edit=false
  if(s.inspect)$('inspect').click()
  $('data').hidden=true;$('source').ariaExpanded='false'
  s.speed=1;$('speed').value=1;play(false)
  $('genesis').classList.remove('crafting')
  $('edit').ariaPressed='false';$('gen').ariaPressed='true'
  $('actTitle').textContent='Genesis Chamber';$('act').textContent='02   /   GENESIS'
 })
 new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting&&entry.intersectionRatio>=.45&&!s.seen)begin()
 },{threshold:[0,.45]}).observe(cv)
 $('play').onclick=toggle
 $('back').onclick=()=>jump(s.time-3)
 $('forward').onclick=()=>jump(s.time+3)
 $('again').onclick=()=>{s.yaw=0;jump(0);resume()}
 seek.oninput=()=>jump(+seek.value)
 seek.onpointerdown=e=>{seek.setPointerCapture(e.pointerId);scrubbing=true}
 seek.onlostpointercapture=()=>{scrubbing=false;wake()}
 seek.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(s.time+(e.key==='ArrowLeft'?-1:1))}}
 $('speed').onchange=e=>{s.speed=+e.target.value}
 $('inspect').onclick=()=>{s.inspect=!s.inspect;$('inspect').ariaPressed=String(s.inspect);wake()}
 function data(open){$('source').ariaExpanded=String(open);$('data').hidden=!open}
 $('source').onclick=()=>data($('data').hidden)
 $('close').onclick=()=>data(false)
 $('expand').onclick=()=>{
  const full=document.body.classList.toggle('full')
  $('expand').ariaPressed=String(full);icon($('expand'),full?'shrink':'expand',full?'Hiện điều khiển':'Ẩn điều khiển')
  for(const el of document.querySelectorAll('header,main>section:not(#genesis),.skip'))el.inert=full
  if(!full)$('genesis').scrollIntoView({behavior:'instant'})
  wake()
 }
 let drag=0
 cv.onpointerdown=e=>{data(false);cv.setPointerCapture(e.pointerId);drag=e.clientX}
 cv.onpointermove=e=>{
  if(!cv.hasPointerCapture(e.pointerId))return
  s.yaw+=(e.clientX-drag)*.011;drag=e.clientX;wake()
 }
 $('zero').onclick=()=>{s.yaw=0;wake()}
 cv.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();s.yaw+=e.key==='ArrowLeft'?-.1:.1;wake()}
  if(e.code==='Space'){e.preventDefault();toggle()}
 }
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   if(!$('data').hidden)data(false)
   else if(document.body.classList.contains('full'))$('expand').click()
  }
 })
 on('motion',()=>play(s.playing))
 on('config',config);on('loaded',wake)
 config()
}
