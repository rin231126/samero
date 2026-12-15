import {$,clamp,ease,icon,reduce,surface,chime} from './ui.js'
import {state as s,emit,on,dna} from './state.js'
import {TAU,halo,color,dot,path,flare,seed,hash} from './brush.js'
import {creature} from './ray.js'
const {sin,cos,PI,abs,round}=Math
const art=new Image()
art.onload=()=>emit('loaded')
art.src=new URL('./sprites.webp',import.meta.url).href
// Atlas in native pixels. Head pivots at the collar. Paws pivot at the flippers.
const atlas={
 awake:[6,23,598,578],blink:[633,23,598,578],torso:[6,752,578,448],curl:[634,668,611,560]
}
const move=(a,b,t)=>a+(b-a)*t
function stamp(c,part,x,y,w){
 if(!art.naturalWidth)return
 const [sx,sy,sw,sh]=atlas[part],h=w*sh/sw
 c.drawImage(art,sx,sy,sw,sh,x-w/2,y-h,w,h)
}
export function portrait(t,chapter){
 const c=$('guide').getContext('2d')
 c.clearRect(0,0,132,132)
 c.save();c.translate(66,65);c.rotate(.06*sin(t*2)+(chapter===1?.13:0))
 stamp(c,t%3.26>3.1?'blink':'awake',0,60+2*sin(t*3),127)
 if(chapter===7)flare(c,-45,-39,15)
 c.restore()
}
const poses=[
 ['Thư giãn','smile',745,'Samero đang ngắm đàn cá ngoài cửa sổ.'],
 ['Làm việc','code',850,'Samero đang gõ trên bàn phím.'],
 ['Suy nghĩ','idea',820,'Một ý tưởng mới vừa lóe lên.'],
 ['Khám phá','lens',935,'Samero đang dõi theo Tideprint của bạn.'],
 ['Đi ngủ','moon',257,'Chiếc ổ ấm nhất dưới đáy đại dương.'],
 ['Thức dậy','sun',743,'Vươn vai rồi đón một ngày mới.'],
 ['Ăn mừng','spark',758,'Một sinh vật mới đã ra đời!'],
 ['Vuốt ve','heart',0,'Samero rất thích được xoa đầu.']
]
function limb(c,ax,ay,x,y,up){
 c.save()
 c.lineCap='round'
 for(const [width,col] of [[48,'#0b1332'],[39,'#1c54b9'],[28,'#287ee1']])
  path(c,[[ax,ay],[x,y]],null,col,width)
 const a=Math.atan2(y-ay,x-ax)
 c.translate(x,y);c.rotate(a-PI/2)
 const circle=(x,y,r,col)=>dot(c,x,y,r,col)
 circle(0,0,28,'#18112a');circle(0,-1,24,'#d66d34')
 circle(-2,2,22,'#ffb745');circle(-3,7,17,'#ffe3a3')
 if(up){
  circle(0,0,10,'#e57753')
  for(let i=-1;i<=1;i++)circle(i*12,13-abs(i)*4,4,'#e57753')
 }else for(let i of [-1,1])path(c,[[i*6,14],[i*7,21]],null,'#bb683c',2)
 c.restore()
}
function dog(c,t,x,y,w,pose,p,walk,pet,turn,settle){
 const work=pose===1&&!walk,think=pose===2&&!walk,watch=pose===3&&!walk,fest=pose===6&&!walk
 const waking=pose===5&&p<2.3
 const stretch=waking?sin(PI*clamp(p/2.3)):0
 const yawn=waking?Math.max(0,sin(PI*clamp((p-.35)/1.3))):0
 const joy=fest?powJump(p):0
 const breath=sin(t*2.56),step=sin(t*15)
 const bounce=walk?abs(step)*12:0
 const closed=(t%4.15>3.98||pet>.1||yawn>.24||settle>.38||fest&&joy>.56)
 c.save()
 c.translate(x,y-joy*64-bounce)
 c.scale(turn*w/300,w/300)
 c.globalAlpha=1-ease((settle-.64)/.36)
 let slouch=settle*107+pet*9+stretch*8
 if(walk){
  for(const dir of [-1,1]){
   const xx=dir*(64+step*20)
   limb(c,dir*55,-85,xx,-15+dir*18*cos(t*15),false)
  }
 }
 stamp(c,'torso',-6,walk?-31:0,276-settle*65)
 c.save()
 const follow=watch?sin(t*1.4):0
 const tilt=work?.095+.021*cos(10*t):think?-.132+.035*breath:watch?-.16+.14*follow:walk?.03*step:.055*sin(t*1.5)
 c.translate(8+(work?21:watch?16*follow:think?-15:0),-156+slouch+3.4*breath+(walk?-26:0)-20*stretch)
 c.rotate(tilt+settle*.13-.11*pet+joy*.09)
 stamp(c,closed?'blink':'awake',0,0,315)
 if(yawn>.15){
  dot(c,70,-83,9+12*yawn,'#431c35');dot(c,70,-74,10*yawn,'#ff8181')
 }
 if(!closed){
  for(const [i,j] of [[23,-104],[94,-123]]){
   const glance=work?4:think?-5:watch?follow*6:4*sin(t*1.3)
   dot(c,i+glance,j+(work?4:-4),3.4,'#fff')
  }
 }
 c.restore()
 if(!walk)for(let d of [-1,1]){
  let xx=37+d*53,yy=-89+breath*2
  if(work){xx=97+d*39+3*cos(5*t);yy=-106+10*d*sin(17*t)}
  if(think&&d===-1){xx=43;yy=-176+4*breath}
  if(watch&&d===1){xx=144+12*cos(2*t);yy=-159+26*follow}
  if(fest||stretch>.1||pet>.2){xx=147*d;yy=-163-58*(joy+stretch)+d*12*sin(t*6)}
  if(settle>.1)yy+=settle*48
  limb(c,36+54*d,-109,xx,yy,fest||stretch>.1||pet>.2)
 }
 c.restore()
 if(settle>.64){
  c.save();c.globalAlpha=ease((settle-.64)/.36)
  stamp(c,'curl',x,y+4,w*(1.06+.015*breath))
  c.restore()
 }
}
function powJump(p){return Math.max(0,sin(5*p))**1.4}
function desk(c,t,work,d,closed){
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 for(const x of [944,1238]){
  box(x,623,27,112,'#120e26');box(x+5,623,8,101,'#874d35');box(x+3,694,21,6,'#d89743')
 }
 box(892,611,418,37,'#100f27');box(893,613,414,26,'#67402f');box(894,616,413,6,'#e29655')
 for(let i=0;i<54;i++)box(902+hash(i)*360,625+hash(i*4)*9,hash(i+1)*40,2,'#472841')
 box(910,633,383,4,'#2b1830')
 box(926,604,283,12,'#192850');box(933,605,258,5,'#7fbdde')
 for(let i=0;i<12;i++)box(925+i*11,598,9,6,work&&i===Math.floor(t*13)%12?'#fff':'#4195c8')
 box(906,611,378,3,'#d9a46b')
 for(let i=0;i<3;i++){
  box(949+i*10,631,5,3,'#ecbf73')
  box(1210+i*10,631,5,3,'#ecbf73')
 }
 if(work){
  halo(c,1015,501,110,130,color(d.hue,56,.42))
  for(let i=0;i<5;i++){
   const z=(t*.55+i*.2)%1
   c.fillStyle=color(d.hue,80,.9*sin(PI*z))
   c.font='bold 23px monospace';c.fillText(['{ }','<>','/','*','+'][i],1005+8*sin(t+i),527-103*z)
  }
 }
 c.save();c.translate(0,607);c.transform(1-closed*.15,0,closed*.62,1-.95*closed,closed*80,0);c.translate(0,-607)
 const quad=(a,col)=>path(c,a,col,'#061933',6)
 quad([[1054,605],[1082,468],[1270,468],[1244,608]],'#274476')
 path(c,[[1061,603],[1087,475],[1264,475],[1256,516]],'#3d639d')
 path(c,[[1059,603],[1085,474],[1260,474]],null,'#91cbeb',4)
 if(work){halo(c,1015,542,128,119,color(d.hue,61,.5));box(1064,551,4,23,'#aefbff')}
 flare(c,1166,535,28,work?'#dfffff':'#a7b9dc')
 for(let i=0;i<4;i++)box(1083+i*8,584,5,8,'#76a9c4')
 path(c,[[1213,492],[1240,492],[1233,515],[1206,515]],'#fac175')
 path(c,[[1213,502],[1218,508],[1233,498]],null,'#734158',4)
 path(c,[[1063,594],[1242,594]],null,'#0b2144',4)
 c.restore()
 box(1245,601,53,10,'#c7884b')
}
export function sanctuary(){
 const cv=$('living'),c=cv.getContext('2d'),wall=$('wall')
 let t=0,elapsed=0,from=745,position=745,originSleep=0,settle=0,pet=0,camera=-1
 function choose(i){
  if(i===7){pet=1.65;chime(4);$('reaction').textContent=poses[i][3];wake();return}
  if(i===5&&s.pose!==4){settle=1;position=257}
  elapsed=0;from=position;originSleep=settle
  s.pose=i;s.rest=false
  if(i===4)s.lamp=false
  if(i===5||i===1)s.lamp=true
  buttons.forEach((b,j)=>b.ariaPressed=String(i===j))
  $('reaction').textContent=poses[i][3]
  sync();chime(i)
 }
 const buttons=poses.map(([text,k],i)=>{
  let b=document.createElement('button'),em=document.createElement('i')
  if(i===7)em.textContent='♡'
  else{em.style.display='flex';icon(em,k)}
  b.append(em,text);b.onclick=()=>choose(i);b.ariaPressed=String(i===0)
  $('poses').append(b)
  return b
 })
 function sync(){
  $('lamp').ariaPressed=String(s.lamp)
  icon($('lamp'),s.lamp?'sun':'moon',s.lamp?'Tắt đèn':'Bật đèn')
  icon($('rest'),s.rest||s.paused?'play':'pause',s.rest||s.paused?'Phát hoạt ảnh':'Dừng hoạt ảnh')
  wake()
 }
 function paint(dt){
  const still=s.rest||s.paused
  if(!still){
   t+=dt;elapsed+=dt
   if(pet>0){pet=Math.max(0,pet-dt);if(!pet)$('reaction').textContent=poses[s.pose][3]}
  }
  const d=dna()
  const pose=s.pose,target=poses[pose][2]
  const p=still&&elapsed===0?(s.pose===5?.98:6):elapsed
  const pre=pose===5?2.2:originSleep>.3?.64:0
  const duration=abs(target-from)/365
  const progress=duration?ease((p-pre)/duration):1
  position=move(from,target,progress)
  const walking=progress>0&&progress<1
  settle=pose===4?ease((p-duration)/.72):originSleep*(1-ease(p/.59))
  const bed=ease((510-position)/242),y=731-40*bed
  const mobile=$('cabin').offsetWidth/$('cabin').offsetHeight<1.9
  const cam=mobile?clamp((pose===4?.202:pose===3?.616:pose===5&&p<2.2?.235:.507),.2,.8):.5
  if(camera!==cam){
   const gap=($('cabin').offsetWidth/2)/$('interior').offsetWidth
   const focus=gap>=.5?.5:clamp(cam,gap,1-gap)
   $('interior').style.left='calc(50% + '+((.5-focus)*$('interior').offsetWidth)+'px)'
   camera=cam
  }
  $('stroke').style.left=(position/19)+'%'
  $('bed').style.visibility=bed>.55?'hidden':'visible'
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height)
  c.setTransform(cv.width/1900,0,0,cv.height/825,0,0)
  c.save()
  c.beginPath();c.ellipse(965,282,306,303,0,0,TAU);c.clip()
  for(let i=0;i<43;i++){
   const x=660+hash(3*i)*593+sin(t*.72+i)*11,b=1+(i%4),y=600-(hash(i)*730+24*t)%734
   c.strokeStyle='#dcfcff99';c.lineWidth=1;c.beginPath();c.arc(x,y,b,0,TAU);c.stroke()
  }
  for(let i=0;i<15;i++){
   const x=1350-(t*42+hash(i)*390)%1040,y=284+45*sin(i*.28)+hash(i)*58+sin(t*3+i)*4
   path(c,[[x,y],[x+14,y-5],[x+25,y],[x+32,y-6],[x+32,y+6],[x+24,y],[x+12,y+4]],'#0734589e')
  }
  c.restore()
  c.fillStyle=s.lamp?'#03133229':'#030a2fa6';c.fillRect(0,0,1900,825)
  if(s.lamp)for(const [x,y] of [[553,258],[1385,252],[1758,424]]){
   halo(c,x,y,169,201,'rgba(255,160,44,'+(.36+.025*sin(t*3+x))+')')
  }
  for(let i=0;i<43;i++){
   const x=448+hash(i)*1024,y=639+hash(i+71)*103
   path(c,[[x,y],[x+10+30*sin(i+t*1.4),y]],null,color(d.hue,74,.18+.13*sin(i+t*2)),3)
  }
  // The same artifact as the chamber, with the same cut, hue and pulse.
  const displayX=1320+47*sin(1.4*t),displayY=333+23*cos(1.4*t)
  halo(c,displayX,displayY,226,202,'#021d49ed')
  halo(c,displayX,displayY,167,140,color(d.hue,56,.32))
  c.save();c.translate(displayX,displayY)
  const z=pose===3||pose===6?.56:.37
  c.scale(z,z)
  if(s.awakened||s.seen||s.version)creature(c,d,39+t,{mini:true,environment:false})
  else seed(c,0,0,147,d,t,1)
  c.restore()
  halo(c,1345,676,218,31,color(d.hue,53,.68))
  halo(c,position,y+6,205,37,'#04071ed9')
  const work=pose===1&&!walking
  if(work)desk(c,t,work,d,0)
  dog(c,t,position,y,bed*11+300,pose,p,walking,clamp(pet),walking&&target<from?-1:1,settle)
  if(!work)desk(c,t,work,d,pose===4?ease(p):pose===5?1-ease(p/1.5):0)
  else{
   // Front edge of the laptop occludes the paws only at the far end of the keyboard.
   c.save();c.beginPath();c.rect(1045,435,280,318);c.clip();desk(c,t,true,d,0);c.restore()
  }
  if(bed>.35&&wall.naturalWidth){
   c.save();c.beginPath();c.moveTo(0,633);c.lineTo(227,692);c.lineTo(412,682);c.lineTo(483,653);c.lineTo(483,805);c.lineTo(0,805);c.closePath();c.clip()
   c.drawImage(wall,0,0,1900,825)
   c.fillStyle=s.lamp?'#03133229':'#030a2fa6';c.fillRect(0,0,490,826);c.restore()
  }
  if(settle>.7||pose===2&&!walking){
   c.font='bold 32px monospace'
   for(let j=0;j<3;j++){
    const q=(j/3+t*.45)%1
    c.fillStyle=color(190,94,sin(PI*q));c.fillText(settle>.7?'z':'·',position+103+q*55,y-(settle>.7?264:356)-69*q)
   }
  }
  if(pet>0||pose===6&&!walking){
   for(let j=0;j<12;j++){
    const v=(j/12+t*.56)%1,xx=position+(j%2?-1:1)*(135+hash(j)*78)
    c.globalAlpha=sin(PI*v)
    if(pet){c.font='40px serif';c.fillStyle='#ff839d';c.fillText('♥',xx,y-241-241*v)}
    else flare(c,xx,y-150-331*v,15+hash(j)*14,j%2?'#ffdf84':'#bcfdff')
   }
   c.globalAlpha=1
  }
  if(pose===5&&p>3.85&&!still)choose(0)
  return !still
 }
 const wake=surface(cv,paint,undefined,30)
 for(const [id,key] of [['stroke',7],['bed',4],['desk',1],['specimen',3]])$(id).onclick=()=>choose(key)
 $('rest').onclick=()=>{if(s.paused){s.paused=false;s.rest=false;emit('motion')}else s.rest=!s.rest;sync()}
 $('lamp').onclick=()=>{s.lamp=!s.lamp;chime(2);sync()}
 wall.addEventListener('load',wake)
 new ResizeObserver(()=>{camera=-1;wake()}).observe($('cabin'))
 on('config',wake);on('loaded',wake);on('motion',sync)
 on('reset',()=>{s.lamp=true;pet=0;choose(0)})
 sync()
}
