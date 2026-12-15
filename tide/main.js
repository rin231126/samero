import {$,icon} from './ui.js'
import {opening,horizon} from './ocean.js'
import {player} from './player.js'
import {room} from './pixel.js'

const menu=$('menu'),nav=document.querySelector('nav')
function toggleMenu(open){
  nav.classList.toggle('open',open)
  menu.ariaExpanded=String(open)
  icon(menu,open?'close':'menu')
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.composedPath().includes(menu)&&nav.classList.contains('open'))toggleMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)})
const links=[...nav.children]
const sections=links.map(a=>document.querySelector(a.hash))
const heroText=document.querySelector('.heroText')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
function active(){
  const progress=Math.min(1,Math.max(0,scrollY/innerHeight))
  if(!reduce.matches){
    heroText.style.transform='translateY('+(-progress*55)+'px)'
    heroText.style.opacity=Math.max(0,1-progress*1.6)
  }else{heroText.style.transform='';heroText.style.opacity=1}
  const index=sections.findLastIndex(s=>s.getBoundingClientRect().top<innerHeight*.43)
  links.forEach((a,i)=>{if(i===index)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
reduce.addEventListener('change',active)
window.addEventListener('scroll',active,{passive:true})
active()
const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('reveal');reveal.unobserve(entry.target)}
}))
document.querySelectorAll('.partHead').forEach(h=>reveal.observe(h))
opening()
player()
room()
horizon()
