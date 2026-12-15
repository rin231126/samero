import {$,ease,clamp,surface,chime,reduce} from './ui.js'
import {state as s,emit,on,dna,pigments} from './state.js'
import {size,color,TAU,halo,dot,seed,hash,path,flare,oval} from './brush.js'
import {creature} from './ray.js'
const {sin,cos,PI,abs}=Math
export function descent(){
 const cv=$('water'),key=$('seed')
 let t=0,first=-6,phase=-1,mouse=[0,0],ripples=[]
 function paint(dt){
  const result=size(cv,1900)
  if(!result)return false
  const {c,w,h}=result
  if(!s.paused)t+=dt
  const g=dna(),seconds=t-first
  const active=s.awakened?ease(seconds/.84):0
  const p=[key.offsetLeft*1672/cv.clientWidth,key.offsetTop*941/cv.clientHeight]
  const touch=cv.clientWidth<1100
  c.scale(w/1672,h/941)
  c.globalCompositeOperation='lighter'
  // Caustic curtains and moving shafts of surface light, clipped to the water column.
  for(let i=0;i<13;i++){
   const x=1010+i*46+56*sin(t*.29+i*.47),slope=200+116*cos(t*.18+i)
   const alpha=.018+.036*(1+sin(i+t*.9))
   const shaft=c.createLinearGradient(x,0,x-slope*.6,635)
   shaft.addColorStop(0,color(g.hue,79,alpha))
   shaft.addColorStop(1,'transparent')
   path(c,[[x,0],[x+hash(i)*62,0],[x-slope+80,680],[x-slope-80,680]],shaft)
  }
  for(const [x,y,f] of [[1091,292,2],[1191,269,2.9],[1038,272,2.4],[1285,275,3.9],[1215,405,3.4],[1437,525,4.4],[875,246,1.2],[986,236,1.5],[1133,324,4]]){
   const pulse=.5+.5*sin(t*1.47+f*2)
   halo(c,x,y,31,25,color(g.hue,74,pulse*.6))
   flare(c,x,y,1+10*pulse**2,IVORY)
  }
  for(let i=0;i<(touch?44:114);i++){
   const z=hash(i+8),v=(t*(.015+.03*z)+hash(i+43))%1
   const x=hash(i*4+6)*1672+18*cos(v*TAU+i)+mouse[0]*20*z
   const y=939-v*904+mouse[1]*16*z
   const alpha=(.12+.53*z)*sin(v*PI)
   if(i%5===0){
    oval(c,x,y,1+z*3,2+z*3,v,color(185,80,alpha),1.2)
    dot(c,x+1,y-2,1.1,color(193,98,alpha))
   }else{
    dot(c,x,y,.6+z*1.9,color(i%2===0?g.hue:42,77,alpha))
    if(z>.7)halo(c,x,y,11,11,color(g.hue,45,alpha*.6))
   }
  }
  c.globalCompositeOperation='source-over'
  // A school of fish travels under the arches, each tail beating out of phase.
  for(let i=0;i<20;i++){
   const a=t*6+i*1.7
   const x=1640-((t*34+hash(i*61)*200)%1150),y=530+sin(i)*46+sin(x*.014)*31+8*cos(a*.3)
   c.save();c.translate(x,y);c.scale(.52+hash(i)*.64,.52+hash(i)*.64)
   path(c,[[-9,0],[-2,-3],[7,0],[13,-3+2*sin(a)],[13,4+2*sin(a)],[7,1],[-2,3]],'#04294bb0')
   path(c,[[-6,-1],[0,-3],[7,0]],null,'#7df3ff90',1.2)
   c.restore()
  }
  if(active){
   c.globalCompositeOperation='lighter'
   halo(c,...p,490,280,color(g.hue,52,.31*active))
   halo(c,1245,672,135,139,color(g.hue,57,.4*active))
   for(let j=0;j<5;j++){
    const k=clamp((seconds-j*.24)/2.8)
    if(k>0&&k<1)oval(c,...p,32+730*k,25+470*k,-.21,color(g.hue,82,(1-k)*.87),1.7)
   }
   c.globalCompositeOperation='source-over'
  }
  seed(c,...p,53+4*sin(t*1.9)+key.matches(':hover')*7,g,t*g.rhythm,active)
  for(const r of ripples){
   const u=clamp((t-r.at)/1.35)
   oval(c,r.x,r.y,60*u,49*u,.28,color(g.hue,87,.72*(1-u)),1.5)
  }
  ripples=ripples.filter(pt=>t-pt.at<1.35)
  if(phase!==Number(s.awakened)){
   phase=Number(s.awakened)
   key.firstElementChild.style.opacity=phase?0:1
   key.lastElementChild.textContent=phase?'Đổi sắc hạt sáng':'Chạm để đánh thức'
   key.ariaLabel=key.lastElementChild.textContent
   $('begin').firstElementChild.textContent=phase?'Đến buồng kiến tạo':'Bắt đầu hành trình'
   $('invitation').innerHTML=phase?'Samero đã tìm thấy hạt sáng của bạn.<br>Chạm lần nữa để chọn màu cho đôi cánh.':'Đánh thức một hạt sáng giữa lòng đại dương.<br>Nuôi nó thành sinh vật mang dấu ấn của bạn.'
  }
  return !s.paused
 }
 const wake=surface(cv,paint,undefined,30)
 $('home').onpointermove=e=>{mouse=[e.clientX/innerWidth-.5,e.clientY/innerHeight-.5]}
 cv.onpointerdown=e=>{
  const rect=cv.getBoundingClientRect()
  if(!s.paused)ripples.push({x:(e.clientX-rect.left)*1672/rect.width,y:(e.clientY-rect.top)*941/rect.height,at:t})
 }
 key.onclick=()=>{
  if(s.awakened)emit('pigment')
  s.awakened=true;first=t-(s.paused?5:0)
  key.lastElementChild.textContent=pigments[s.config.pigment][0]
  chime(s.config.pigment+2);wake()
 }
 on('awaken',()=>{first=t-5;wake()})
 on('config',wake);on('reset',wake);on('motion',wake)
}
const IVORY='#f6ffff'
export function ascent(){
 let t=0
 function paint(dt){
  const layer=size($('flight'))
  if(!layer)return false
  const {c,w,h}=layer
  if(!s.paused)t+=dt
  const d=dna(),arrival=s.paused?1:ease(t/2.5)
  const y=h*(.326+.065*(1-arrival))
  const factor=Math.min(w/791,h/928)*(.66+.34*arrival)
  halo(c,w*.5,y,430*factor,240*factor,color(d.hue,42,.48))
  c.save();c.translate(w*.5,y);c.scale(factor,factor)
  creature(c,d,38+t,{environment:false,turn:-.6*(1-arrival),small:w<900})
  c.restore()
  for(let i=0;i<38;i++){
   const x=w*hash(i+42),y=h*hash(i)*.68
   const f=.5+.5*sin(t*2+85*i)
   flare(c,x,y,f*4*factor,IVORY)
  }
  for(let i=0;i<56;i++){
   const x=w*(.26+hash(i+8)*.48),y=h*(.75+hash(i+7)*.125)
   path(c,[[x,y],[x+factor*hash(i)*39,y]],null,color(d.hue,79,.21*(1+cos(t*2+i))),1.6)
  }
  return !s.paused
 }
 const wake=surface($('flight'),paint,undefined,30)
 function reflect(){
  const d=dna()
  $('signature').textContent=d.shape+'   ·   '+pigments[s.config.pigment][0]+'   /   TP '+d.seed
  wake()
 }
 on('config',reflect);on('motion',wake);on('reset',()=>{t=0;wake()})
 reflect()
}
export async function poster(){
 const sky=$('sky')
 sky.loading='eager';await sky.decode()
 const cv=document.createElement('canvas')
 cv.width=1920;cv.height=1080
 const c=cv.getContext('2d'),d=dna()
 c.drawImage(sky,0,0,1920,1080)
 const g=c.createLinearGradient(0,672,0,1080)
 g.addColorStop(0,'transparent');g.addColorStop(1,'#02071bf7');c.fillStyle=g;c.fillRect(0,672,1920,408)
 c.save();c.translate(960,423);c.scale(1.87,1.87)
 creature(c,d,39.6,{environment:false});c.restore()
 await document.fonts.load('54px Inscription')
 c.textAlign='center';c.fillStyle='#e1fcff';c.font='58px Inscription'
 c.fillText('S A M E R O',960,917)
 c.fillStyle='#ffe4a7';c.font='24px Be'
 c.fillText($('signature').textContent.toUpperCase(),960,976)
 const link=document.createElement('a')
 const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/png'))
 link.href=URL.createObjectURL(blob);link.download='SAMERO-Tideprint-'+d.seed+'.png';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),12000)
}
