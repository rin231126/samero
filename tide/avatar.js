import {raster} from './depth.js'
// Orthographic, articulated block model. Faces are culled in camera space.
// Units are shared with the aura emitter and grid. Positive Z faces the viewer.
export function avatar(c,project,t,charge,pulse,technical){
  const {sin,cos,PI}=Math
  const ink=['#172240','#060d24','#304977'],boots=['#0f1830','#070d20','#283960']
  const coat=['#1d3b68','#111e45','#345389'],steel=['#4e7caa','#1f4276','#8ddaff']
  const frost=['#a3d9f3','#507db7','#e3faff'],hair=['#daeeff','#70a8dd','#ffffff']
  const blue=['#127add','#11469d','#36b3ff'],mask=['#050b18','#070c18','#1b335e']
  const lit=['#b2ffff','#22caff','#ffffff'],gold=['#ed9d46','#8c4d31','#ffe89f']
  const breath=sin(t*2.4),sway=sin(t*1.45),reach=charge*(1+.2*pulse)
  const lift=charge*(27+7*sway)+1.2*breath
  const faces=[],bounds=[Infinity,Infinity,-Infinity,-Infinity]
  function bone(x,y,z,a=0,b=0,lean=0){
    const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cc=cos(lean),sc=sin(lean)
    return (u,v,w)=>{
      const i=u*ca-v*sa,j=v*ca+u*sa
      const k=w*cc+j*sc
      return project(x+i*cb+k*sb,y+j*cc-w*sc+lift,z+k*cb-i*sb)
    }
  }
  const cubeFaces=[[4,5,7,6],[1,0,2,3],[5,1,3,7],[0,4,6,2],[6,7,3,2],[0,1,5,4]]
  function block(parent,x,y,z,w,h,d,paint,tilt=0,twist=0){
    const points=[]
    for(let n=0;n<8;n++){
      const a=n&1?w/2:-w/2,b=n&2?h/2:-h/2,f=n&4?d/2:-d/2
      const u=a*cos(tilt)-b*sin(tilt)
      const pt=parent(x+u*cos(twist)+f*sin(twist),y+a*sin(tilt)+b*cos(tilt),z+f*cos(twist)-u*sin(twist))
      points.push(pt)
      for(let j=0;j<2;j++){
        bounds[j]=Math.min(bounds[j],pt[j])
        bounds[j+2]=Math.max(bounds[j+2],pt[j])
      }
    }
    for(let i=0;i<6;i++){
      let poly=cubeFaces[i].map(k=>points[k]),[p,q,r]=poly
      if((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])>=0)continue
      faces.push({poly,color:paint[[0,1,1,1,2,1][i]]})
    }
  }
  // Coattails, boots and asymmetrical stance
  for(let s of [-1,1]){
    const leg=bone(s*23,112,s*5,s*(.09+.05*reach),s*.12,s*(.06+.12*charge))
    block(leg,0,-43,0,43,88,46,ink)
    block(leg,0,-84,4,46,46,56,boots)
    block(leg,0,-105,4,47,8,57,steel)
    block(leg,0,-67,4,47,9,57,blue)
    block(leg,0,-48,25,34,24,8,coat)
    block(leg,0,-48,30,21,4,3,lit)
    block(leg,s*21,-26,0,5,24,33,steel)
    block(leg,0,-89,33,36,5,3,steel)
    const tail=bone(36*s,133,-29,s*(.24+reach*.2+.08*breath),0,-.14)
    block(tail,0,-41,0,23,86,7,coat)
    block(tail,0,-78,0,24,6,8,blue)
  }
  const body=bone(0,153+breath*1.7,0,0,.05*sway)
  block(body,0,0,0,89,96,47,coat)
  block(body,0,4,24,44,83,5,ink)
  block(body,0,-36,0,95,15,54,boots)
  block(body,0,-36,29,20,12,5,steel)
  block(body,0,-36,33,9,8,2,gold)
  for(let s of [-1,1]){
    block(body,s*25,18,28,48,13,8,steel,s*.46)
    block(body,s*26,9,31,40,4,3,lit,s*.46)
    block(body,s*35,-10,27,9,28,4,ink)
    block(body,s*39,-36,30,14,20,7,coat)
    const arm=bone(s*64,189+breath*2,0,s*(.12+.39*reach+.035*sway),s*.13,.05+.15*reach)
    block(arm,0,-30,0,39,81,44,ink)
    block(arm,0,-5,0,48,34,54,steel)
    block(arm,0,10,0,50,9,54,frost)
    block(arm,0,-14,0,49,6,55,blue)
    block(arm,0,-38,1,44,14,49,coat)
    block(arm,0,-65,0,46,32,51,steel)
    block(arm,0,-65,27,32,25,7,ink)
    block(arm,0,-63,32,12,12,2,lit,PI/4)
    block(arm,0,-82,0,47,5,53,lit)
    block(arm,0,-96,3,40,24,44,boots)
    block(arm,-s*19,-92,16,10,17,17,ink)
    block(arm,s*17,13,0,15,30,24,frost,-s*.52)
  }
  block(body,0,5,35,23,23,7,blue,PI/4)
  block(body,0,5,40,13,13,4,lit,PI/4)
  block(body,0,50,0,98,22,72,blue)
  block(body,0,53,34,97,7,6,lit,-.08)
  const head=bone(0,244+breath*2.2,1,.025*sway,.14*sin(.85*t),.045+.05*breath)
  block(head,0,0,0,83,73,76,ink)
  block(head,0,2,38,77,41,5,mask)
  block(head,0,-19,39,71,19,8,coat)
  for(let s of [-1,1]){
    block(head,s*18,-2,42,20,8,4,lit,s*.16)
    block(head,s*19,-2,44,5,11,3,frost)
    block(head,s*41,-1,0,14,37,52,steel)
    block(head,s*46,6,7,12,32,20,blue)
    block(head,s*43,9,22,8,39,16,lit)
    block(head,s*14,-17,45,17,4,2,steel,s*.32)
    block(head,s*41,26,21,18,58,23,frost,s*.24)
    block(head,s*44,43,-11,21,59,33,hair,-s*.55)
  }
  block(head,0,40,0,87,24,87,hair)
  for(let i=-2;i<=2;i++){
    block(head,18*i,31+4*cos(i*4),42,19,39+i*3,20,i%2?hair:frost,.3+.13*i,.12*i)
    block(head,17*i,55+8*cos(i*2),8,25,41,38,i%2?frost:hair,-.15*i-.37,.1*i)
  }
  raster(c,faces,bounds,.4+charge*(.8+pulse*.3),technical)
  return bounds
}
