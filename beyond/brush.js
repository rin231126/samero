import {clamp} from './ui.js'
export const TAU=Math.PI*2
export const hash=i=>(Math.sin(i*712.815)*8438.849%1+1)%1
export const color=(h,l,a=1,s=94)=>'hsla('+h+','+s+'%,'+l+'%,'+clamp(a)+')'
export function size(cv,max=1800){
 const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio||1,1.75,max/w)
 if(!w||!h)return null
 const width=Math.round(w*d),height=Math.round(h*d)
 if(cv.width!==width||cv.height!==height){cv.width=width;cv.height=height}
 const c=cv.getContext('2d')
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,width,height)
 return {c,w:width,h:height,d}
}
export function path(c,points,fill,stroke,width=1){
 c.beginPath()
 for(let i=0;i<points.length;i++)c.lineTo(points[i][0],points[i][1])
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
export function dot(c,x,y,r,fill){
 if(r<=0)return
 c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
export function halo(c,x,y,w,h,fill){
 if(w<=0||h<=0)return
 c.save();c.translate(x,y);c.scale(w,h)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,fill);g.addColorStop(1,'transparent')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
export function flare(c,x,y,r,col='#fff6d0'){
 path(c,[[x,y-r],[x+r*.12,y-r*.13],[x+r*.78,y],[x+r*.12,y+r*.13],[x,y+r],[x-r*.12,y+r*.13],[x-r*.78,y],[x-r*.12,y-r*.13]],col)
}
export function oval(c,x,y,w,h,tilt,col,width=1,start=0,end=TAU){
 if(w<0||h<0)return
 c.beginPath();c.ellipse(x,y,w,h,tilt,start,end);c.strokeStyle=col;c.lineWidth=width;c.stroke()
}
// One cut stone shared by the diver, the wings, the room and the final portrait.
export function jewel(c,x,y,r,h,t,cut=0,aura=1){
 if(r<.01)return
 const n=4+cut*2
 c.save();c.translate(x,y);c.scale(r/100,r/100)
 if(aura){c.globalCompositeOperation='lighter';halo(c,0,0,206,218,color(h,51,.64*aura));c.globalCompositeOperation='source-over'}
 const poly=[]
 for(let i=0;i<n;i++){
  const a=-TAU/4+TAU*i/n
  poly.push([64*Math.cos(a),99*Math.sin(a)])
 }
 const mx=13*Math.cos(t),my=13*Math.sin(t)
 path(c,poly,color(h+21,32),'#ffeca5',5)
 for(let i=0;i<n;i++){
  const [u,v]=poly[i],[s,b]=poly[(i+1)%n]
  const light=47+22*Math.sin(t+i*4)+13*(v<0)
  path(c,[[u,v],[s,b],[mx,my]],color(h+18*Math.cos(i+t),light),'#d0f9ffcf',1.7)
  path(c,[[u,v],[(u+s)*.47,(v+b)*.47],[u*.48,v*.48]],'#c6fbff82')
 }
 c.globalCompositeOperation='lighter'
 halo(c,mx,my,65,75,color(h,72,.95));flare(c,mx,my,35,'#fff')
 c.restore()
}
export function seed(c,x,y,r,d,t,open){
 const h=d.hue
 c.save();c.translate(x,y);c.scale(r/60,r/60)
 halo(c,0,0,124,124,color(h+8,36,.8))
 oval(c,0,0,48,48,t,'#cef9ffb0',1,.18,4.78)
 for(let k=0;k<2;k++){
  const a=t*.55+1.9*k
  oval(c,0,0,54+open*12,23+6*Math.cos(a),a,'#ffe4a8cb',1.25)
  flare(c,(54+open*12)*Math.cos(a),(54+open*12)*Math.sin(a),6)
 }
 for(let j=0;j<d.plumes*2+2;j++){
  const a=TAU*j/(d.plumes*2+2)-t*.3
  const f=38+open*24
  jewel(c,f*Math.cos(a),f*Math.sin(a),2+5*open,h,t+j,0,0)
 }
 jewel(c,0,0,27+open*9+1.8*Math.sin(t*2),h,t,d.plumes-1)
 c.restore()
}
