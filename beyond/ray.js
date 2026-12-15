import {ease,clamp} from './ui.js'
import {TAU,color,hash,flare,path,dot,halo,oval,seed,jewel} from './brush.js'
const {cos,sin,PI,abs,pow}=Math
const GOLD='#ffe4a7',IVORY='#eaffff'
export const phases=[
 [0,'Hạt sáng','Một hạt sáng đang ngủ dưới đáy biển. Chạm vào nó để bắt đầu.'],
 [4,'Khung','Mình kéo hai đường gân từ lõi để tạo khung cánh.'],
 [9,'Mặt cắt','Các mặt tinh thể đang khép lại dọc theo từng đường gân.'],
 [14,'Dòng chảy','Nhìn dòng sáng chạy từ tim ra phía đầu cánh nhé.'],
 [19,'Sắc độ','Màu của hạt sáng đã thấm vào từng lớp cánh.'],
 [24,'Nhịp cánh','Đôi cánh đã mở. Thử kéo ngang để đổi góc nhìn.'],
 [29,'Cộng hưởng','Những tinh thể nhỏ đang đi theo quỹ đạo quanh lõi.'],
 [34,'Thức tỉnh','Xong rồi! Hãy thử đổi hình thái trong Xưởng rèn hoặc mang bạn nhỏ về nhà.']
]
export function score(t){
 const cue=(a,b)=>ease((t-a)/b)
 return {index:phases.findLastIndex(([s])=>t>=s),bones:cue(4,5),skin:cue(9,5),flow:cue(14,4),
  pigment:cue(19,5),swim:cue(24,4),sea:cue(29,4),alive:cue(34,4),pulse:sin(PI*cue(34,3))}
}
const lerp=(a,b,p)=>a+(b-a)*p
const mix=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u))
// Parametric half wings. Each family has independent leading/trailing edges and folds.
function blade(kind,u){
 const bow=sin(PI*u),tip=pow(u,3),k=1-u
 let width,front,chord
 switch(kind){
  case 0: // manta, pointed swept wing
   width=327*u
   front=-45-74*tip-35*bow
   chord=154*k+45*bow-30*sin(2*PI*u)*k
   break
  case 1: // upper butterfly wing
   width=263*u
   front=-17-103*u-67*bow
   chord=68*k+106*bow
   break
  case 2:
   width=208*u
   front=21+62*tip+17*bow
   chord=57*k+87*bow
   break
  case 3: // three separate feathered sails
   width=318*u;front=-68-80*tip-21*bow;chord=80*k+42*bow
   break
  case 4:
   width=286*u;front=-7-38*tip+9*bow;chord=62*k+42*bow
   break
  default:
   width=212*u;front=30+43*tip+18*bow;chord=50*k+34*bow
 }
 return [width,front,front+chord,kind===2||kind===5?-1:1]
}
function crown(c,h,r,time,form,brightness){
 c.save()
 c.globalAlpha=clamp(brightness)
 const count=8+form*4
 c.rotate(time*.081)
 oval(c,0,0,r,r,0,color(h,78,.4),.8)
 oval(c,0,0,r*.96,r*.96,0,'#ffe7bd82',.7)
 for(let k=0;k<count;k++){
  c.rotate(TAU/count)
  const a=TAU/count
  oval(c,0,0,r*1.036,r*1.036,0,'#ffedc388',1,.05,a-.05)
  path(c,[[0,-r*1.11],[5,-r],[0,-r*.825],[-5,-r]],'#ffe09f44',GOLD,.8)
  for(let j=1;j<9;j++){
   const b=j*a/9
   path(c,[[sin(b)*r*.97,-cos(b)*r*.97],[sin(b)*r*(j===4?1.06:1),-cos(b)*r*(j===4?1.06:1)]],null,'#f7ffff88',.85)
  }
 }
 c.restore()
}
export function creature(c,d,t,params={}){
 const {tech=false,turn=0,mini=false,environment=true,small=false,labelSize=12}=params
 const S=score(t),h=d.hue,w=t*d.rhythm,flap=w*2.1,form=d.plumes-1
 const time=S.swim*w
 const yaw=.14*sin(t*.6)+turn+.67*sin((t-24)*.62)*S.swim*(1-S.alive)
 const size=(1-.06*S.pulse)*(1+.06*S.alive)
 const zoom=1+.37*(1-S.bones)
 const amp=sin(flap)*S.swim
 const radius=d.radius
 const count=mini?12:small?17:23,bands=mini?4:7
 const angleS=sin(yaw),angleC=cos(yaw)
 const anchors=[],faces=[],edges=[],rings=[]
 function project(x,y,z){
  const xx=x*angleC+z*angleS,zz=z*angleC-x*angleS
  return [xx*(1+.00047*zz),y+zz*.2,zz]
 }
 function wing(side,k,u,v){
  const [width,front,back,dir]=blade(k,u)
  const reach=S.bones
  const flutter=sin(flap-2.25*u+.46*v*(1-u)+.1*k)*S.swim
  const fold=sin(PI*u)*sin(PI*v)
  const x=(1.5+width*reach)*side
  const y=lerp(front,back,v)*reach+u*u*(32*flutter*dir-12*S.swim)+7*fold*sin(flap-.8*u)*S.swim
  const z=18+fold*52+u*32*flutter+7*cos(v*PI)*(1-u)-32*k*.12
  return project(x,y,z)
 }
 function face(points,u,v,side,k,odd){
  const z=points.reduce((a,p)=>a+p[2],0)/3
  const fleck=hash(d.seed+u*21+v*3+k+odd*.2)
  const iridescence=sin(u*6+w+v*4)*.5+.5
  const delta=lerp(22+v*5,41*(1-u)+14*iridescence-5*v,S.pigment)
  const shine=lerp(35,17+40*u+11*iridescence,S.pigment)+24*(fleck-.45)+odd*6+6*side*angleS
  const col=color(h+delta,shine,.96,lerp(47,97,S.pigment))
  faces.push({points,z,col})
 }
 c.save()
 c.lineJoin='round';c.lineCap='round'
 c.scale(size*zoom,size*zoom)
 if(environment){
  c.save()
  c.globalCompositeOperation='lighter'
  halo(c,0,15,290+radius*.64,285,color(h+18,35,.26+.26*S.pigment))
  halo(c,0,0,160,164,color(h,47,.35+S.pulse*.51))
  if(S.sea){
   halo(c,0,179,352,38,color(h,51,S.sea*.34))
   for(let i=0;i<56;i++){
    const v=hash(i+d.seed),b=(v*12+.68*w)%1
    const y=170+53*b,x=(hash(i*6+312)-.5)*440
    path(c,[[x,y],[x+sin(w*3+v*45)*28,y]],null,color(h,76,(1-b)*.41*S.sea),1+b*2)
   }
  }
  c.restore()
  crown(c,h,154+24*S.sea,w,form,S.bones*(.42+.5*S.sea))
 }
 c.translate(0,amp*7-13*S.alive)
 if(S.bones===0){
  seed(c,0,0,81,d,w,ease(t/4))
  if(tech){c.fillStyle=GOLD;c.font=labelSize+'px monospace';c.fillText('x 0 · y 0',63,-51)}
  c.restore();return
 }
 // Light filaments and the caudal fin trail behind the central body.
 for(let n=0;n<d.ribbons;n++){
  let prev
  const q=n-(d.ribbons-1)*.5
  for(let j=0;j<=42*S.flow;j++){
   const u=j/42,z=sin(u*4+w*1.9+n)
   const x=(q*31*u+55*sin(u*5-w*2+n*.6)*u)*S.bones
   const p=project(x,44+u*(150+q*6),-25*u+z*7)
   if(prev){
    path(c,[prev,p],null,color(h+n*5,55,.21),11*(1-u))
    path(c,[prev,p],null,n%2?GOLD:color(h,85),3.7*(1-u)+.4)
   }
   prev=p
  }
  if(prev&&S.flow)flare(c,prev[0],prev[1],3)
 }
 if(S.sea){
  for(let k=0;k<d.crystals;k++){
   const a=TAU*k/d.crystals+time*.49
   const side=sin(a)
   const x=cos(a)*radius*S.sea,y=side*radius*.49*S.sea
   const pt=project(x,y-x*.21,side*radius*.3)
   rings.push([pt[0],pt[1],sin(a-yaw)])
  }
  const orbit=[]
  for(let i=0;i<=96;i++){
   const a=i*TAU/96,x=cos(a)*radius*S.sea
   orbit.push(project(x,sin(a)*radius*.49*S.sea-x*.21,sin(a)*radius*.3))
  }
  path(c,orbit,null,tech?'#78ffff':'#fff4c67c',1)
 }
 function satellites(front){
  for(let i=0;i<rings.length;i++){
   const [x,y,s]=rings[i]
   if((s>0)!==front)continue
   const a=(9+3*cos(w*1.8+i*2.1))*S.sea
   jewel(c,x,y,a,h,w+i,form,.5)
   if(tech){c.strokeStyle=GOLD;c.lineWidth=1;c.strokeRect(x-a,y-a,2*a,2*a)}
  }
 }
 satellites(false)
 const types=[[0],[1,2],[3,4,5]][form]
 for(const side of [-1,1])for(const k of types){
  let rows=[]
  for(let i=0;i<=count;i++){
   const u=i/count,row=[]
   for(let j=0;j<=bands;j++)row.push(wing(side,k,u,j/bands))
   rows.push(row)
   if(!i)continue
   const crop=clamp((S.skin*1.15-u)*6.7+.05)
   const prev=rows[i-1]
   for(let j=1;j<=bands;j++){
    const a=prev[j-1],b=prev[j],f=mix(a,row[j-1],crop),g=mix(b,row[j],crop)
    if(crop>.001&&S.skin>0){
     face([a,b,f],u,j/bands,side,k,0)
     face([b,g,f],u,j/bands,side,k,1)
    }
   }
  }
  anchors.push(rows[count][0])
  edges.push({rows,side,k})
 }
 faces.sort((a,b)=>a.z-b.z)
 for(const f of faces)path(c,f.points,tech?'#02233bca':f.col,tech?'#91ecffb3':f.col,tech?.68:1)
 // Gold rails follow the material, not the camera. Each emitter is on a real vertex.
 for(const {rows} of edges){
  for(let j=0;j<=bands;j++){
   const outside=j===0||j===bands
   if(!outside&&j%2===0&&!tech&&S.skin===1)continue
   const points=rows.map(r=>r[j])
   path(c,points,null,outside?GOLD:color(h,84,tech?.7:.34),outside?1.75:.69)
   if(S.flow&&!tech){
    const p=(w*.41+j*.28)%1*(count-1),i=Math.floor(p)
    const a=mix(points[i],points[i+1],p-i)
    c.save();c.globalCompositeOperation='lighter'
    halo(c,a[0],a[1],19,17,color(h,63,.67*S.flow))
    flare(c,a[0],a[1],4*S.flow)
    c.restore()
   }
  }
  // Inlaid constellation: twin arcs of gold and a chain of light across the wing.
  if(!tech&&S.pigment&&!mini){
   c.save();c.globalAlpha=S.pigment
   const arc1=[],arc2=[],stars=[]
   for(let k=0;k<count;k++){
    const row=rows[k],u=k/count
    const pointAt=v=>{
     const j=Math.floor(v*bands)
     return mix(row[j],row[j+1],v*bands-j)
    }
    arc1.push(pointAt(.84-.15*sin(PI*u)))
    arc2.push(pointAt(.13+.19*sin(PI*u)))
    if(k%3===1)stars.push(pointAt(.48+.17*sin(k*5)))
   }
   path(c,arc1,null,'#fff9c9c9',1.45)
   path(c,arc2,null,'#fff3bc',1.1)
   path(c,stars,null,'#a1feffdb',1.4)
   for(let i=0;i<stars.length;i++){
    const [x,y]=stars[i]
    halo(c,x,y,15,15,color(h,69,.82))
    flare(c,x,y,4+3*(i%3),'#fffde9')
    if(i===1||i===4){
     oval(c,x,y,11,11,0,'#fff7be',.95)
     oval(c,x,y,14,14,0,'#fff7be',.8,0,4.6)
    }
   }
   c.restore()
  }
  for(let i=1;i<count;i+=3){
   const r=rows[i]
   path(c,r,null,S.skin>.5?'#fff9d96e':color(h,80,.71),.8)
   dot(c,r[0][0],r[0][1],1.9,GOLD)
   if(!mini&&S.pigment){
    const u=r[bands-1]
    flare(c,u[0],u[1],(3+2*sin(i+w))*S.pigment,IVORY)
   }
  }
 }
 for(const side of [-1,1]){
  const a=S.bones
  const sp=[project(0,-68*a,14),project(25*side,-51*a,19),project(44*side,-21*a,13),project(17*side,54*a,11),project(0,104*a,7),project(0,0,37)]
  for(let i=0;i<4;i++)path(c,[sp[i],sp[i+1],sp[5]],color(h+25+12*(i%2),19+9*(i%3)),'#ecd694',1.3)
  const cord=[]
  for(let j=0;j<=34;j++){
   const f=j/34,xx=side*(10+84*f+8*sin(f*5))
   cord.push(project(xx,(-31-51*f+sin(f*6)*8)*a,26))
  }
  path(c,cord,null,GOLD,1.5)
  const horn=[]
  for(let i=0;i<=22;i++){
   const q=i/22
   horn.push(project(side*(14+36*q+7*sin(q*5)),a*(-55-55*q+8*q*amp),23))
  }
  path(c,horn,null,'#ffeabb',1.9)
  const last=horn.at(-1);flare(c,last[0],last[1],6)
  const eye=project(16*side,-46*a,30)
  dot(c,eye[0],eye[1],4,'#08214a');dot(c,eye[0],eye[1],2.5,IVORY)
 }
 if(!mini&&S.flow){
  c.save();c.globalCompositeOperation='lighter'
  const n=small?52:108
  for(let i=0;i<n;i++){
   const start=anchors[i%anchors.length],q=(hash(d.seed+i)+w*(.15+.12*hash(i+1)))%1
   const x=start[0]*(1-.13*q)+q*61*cos(i+q*4),y=start[1]+q*(140+86*hash(i-2))
   c.globalAlpha=sin(q*PI)*S.flow
   if(i%5)dot(c,x,y,1+hash(i),color(h+i%23,75))
   else flare(c,x,y,4)
  }
  c.restore()
 }
 satellites(true)
 seed(c,0,0,42+39*(1-S.bones),d,w,S.flow)
 if(tech){
  c.save();c.font='bold '+labelSize+'px monospace'
  for(const [x,y] of anchors){
   dot(c,x,y,5,'#fff2b0')
   oval(c,x,y,9,9,0,GOLD)
  }
  const m=Math.min(...anchors.map(p=>p[0])),M=Math.max(...anchors.map(p=>p[0]))
  c.setLineDash([4,4])
  path(c,[[m,-135],[m,151],[M,151],[M,-135]],null,'#9eedff91',1)
  c.textAlign='center';c.fillStyle=IVORY
  c.fillText('ΔX '+Math.round(M-m)+'  ·  '+faces.length+' TRI',0,177)
  c.restore()
 }
 c.restore()
}
