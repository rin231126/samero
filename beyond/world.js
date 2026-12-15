import {$,icon,reduce,clamp,ease,chime} from './ui.js'
import {state as s,on,emit,dna,original,save,load,update} from './state.js'
import {descent,ascent,poster} from './ocean.js'
import {chamber} from './chamber.js'
import {sanctuary} from './companion.js'
import {seed} from './brush.js'

const sections=['home','genesis','room','ascent'].map($)
const links=[...document.querySelectorAll('nav a')]
const header=document.querySelector('header')
const nav=document.querySelector('nav')
function menu(open){
 nav.classList.toggle('open',open)
 $('menu').ariaExpanded=String(open)
 icon($('menu'),open?'close':'menu')
}
$('menu').onclick=()=>menu(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.composedPath().includes($('menu'))&&nav.classList.contains('open'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
function target(name){
 if(name==='forge'||name==='genesis')emit(name)
 if(name==='room'&&!s.visited){s.visited=true}
}
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>target(a.hash.substring(1))))
window.addEventListener('hashchange',()=>target(location.hash.substring(1)))
let oldLink=-1
const carrier=$('carrier'),badge=carrier.getContext('2d')
function travel(){
 if(!badge||s.paused||document.body.classList.contains('full')){carrier.hidden=true;return}
 // The little stone crosses each boundary on the same scroll arc in both directions.
 const n=sections.findLastIndex(el=>el.getBoundingClientRect().top<innerHeight)
 if(n<=0){carrier.hidden=true;return}
 const raw=1-sections[n].getBoundingClientRect().top/innerHeight
 if(raw<.09||raw>.86){carrier.hidden=true;return}
 const k=ease((raw-.09)/.77)
 const prev=[$('seed'),$('stage'),$('specimen')][n-1].getBoundingClientRect()
 const next=[$('stage'),$('specimen'),$('flight')][n-1].getBoundingClientRect()
 const ax=prev.x+prev.width*.5,bx=next.x+next.width*.5
 carrier.hidden=false
 carrier.style.left=clamp(ax+(bx-ax)*k+sin(k*3.14)*innerWidth*.12,24,innerWidth-24)+'px'
 carrier.style.top=(innerHeight*(.23+.5*k))+'px'
 carrier.style.opacity=sin(3.14*k)
 badge.setTransform(1,0,0,1,0,0);badge.clearRect(0,0,200,200)
 seed(badge,100,100,55,dna(),k*5,1)
}
const sin=Math.sin
function navigate(){
 let spot=sections.findLastIndex(el=>el.getBoundingClientRect().top<innerHeight*.43)
 header.classList.toggle('sunk',scrollY>innerHeight*.52)
 const idx=spot===1?(s.edit?2:1):spot>1?spot+1:0
 if(oldLink!==idx){
  oldLink=idx;s.spot=links[idx].hash.slice(1)
  links.forEach((a,i)=>i===idx?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
 }
 travel()
}
window.addEventListener('scroll',navigate,{passive:true})
window.addEventListener('resize',navigate)
on('navigation',navigate)
function motion(){
 icon($('motion'),s.paused?'play':'pause',s.paused?'Bật chuyển động':'Tạm dừng chuyển động')
 document.body.classList.toggle('still',s.paused)
 emit('motion');navigate()
}
$('motion').onclick=()=>{s.paused=!s.paused;motion()}
reduce.addEventListener('change',()=>{s.paused=reduce.matches;motion()})
on('motion',()=>{icon($('motion'),s.paused?'play':'pause',s.paused?'Bật chuyển động':'Tạm dừng chuyển động');document.body.classList.toggle('still',s.paused)})
function tell(str){$('notice').textContent=str}
$('save').onclick=()=>{
 const success=save()
 tell(success?'Đã lưu dấu ấn trên trình duyệt này.':'Trình duyệt đang chặn lưu trữ. Bạn vẫn có thể tải ảnh.')
 if(success){$('restore').disabled=false;chime(4)}
}
$('restore').onclick=()=>{
 const previous=load()
 if(!previous){tell('Không tìm thấy dấu ấn đã lưu.');return}
 s.awakened=true;update(previous);emit('awaken');tell('Đã khôi phục dấu ấn trên toàn bộ hành trình.');chime(3)
}
$('restore').disabled=!load()
$('png').onclick=async()=>{
 try{await poster();tell('Đã tạo ảnh Tideprint 1920 × 1080.')}
 catch{tell('Chưa tạo được ảnh. Vui lòng thử lại khi cảnh đã tải xong.')}
}
$('reset').onclick=()=>{
 s.awakened=false
 update(original());s.version=0;emit('reset')
 tell('Đã đặt lại hành trình. Bản lưu của bạn vẫn được giữ.')
 history.replaceState(null,'','#home');$('home').scrollIntoView({behavior:'instant'})
}
$('replay').onclick=()=>{emit('replay');location.hash='genesis'}
on('pigment',()=>update({pigment:(s.config.pigment+1)%4}))
const canDraw=document.createElement('canvas').getContext('2d')
if(canDraw){
 descent();chamber();sanctuary();ascent()
 target(location.hash.slice(1));motion()
}else{
 document.body.classList.add('fallback')
 $('invitation').textContent='Trình duyệt đã tắt Canvas. Bật Canvas để tạo Tideprint.'
 $('begin').href='#room'
 $('begin').firstElementChild.textContent='Xem nhà của Samero'
 document.querySelector('#room .edge span').textContent='Phòng quan sát dưới biển của Samero.'
}
