import {clamp,ease} from './ui.js'
import {avatar} from './avatar.js'
const {PI,sin,cos,abs,sqrt,floor,pow}=Math,TAU=PI*2
const rand=n=>(sin(n*713.17)*4128.234%1+1)%1
const polar=(r,a)=>[cos(a)*r,sin(a)*r]
function line(c,pts,color,w=1,fill=false){
  c.beginPath()
  for(let [x,y] of pts)c.lineTo(x,y)
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(color){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
}
function arc(c,r,color,width,a=0,b=TAU){
  c.strokeStyle=color;c.lineWidth=width
  c.beginPath();c.arc(0,0,r,a,b);c.stroke()
}
function glow(c,x,y,r,h,color){
  if(r<1||h<1)return
  c.save();c.translate(x,y);c.scale(r,h)
  let g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function glint(c,x,y,r){
  line(c,[[x,y-r],[x+r*.14,y-r*.12],[x+r*.69,y],[x+r*.12,y+r*.1],[x,y+r],[x-r*.13,y+r*.12],[x-r*.69,y],[x-r*.12,y-r*.1]],null,0,'#d7ffff')
}
// Only the invariant geometry of each dial is cached. The three planes move independently.
function makeSeal(kind){
  const cv=document.createElement('canvas')
  cv.width=cv.height=1024
  const c=cv.getContext('2d')
  c.translate(512,512)
  const stroke='#7eeaff',core='#d4ffff'
  if(kind===0){
    for(let r of [225,236,378,397,452,460]){
      arc(c,r,'#0080ff55',11)
      arc(c,r,stroke,r===397?6:2)
    }
    for(let i=0;i<12;i++){
      c.rotate(PI/6)
      arc(c,475,stroke,4,.07,PI/6-.07)
      line(c,[[0,460],[16,430],[0,398],[-16,430],[0,460]],core,3,'#1d82ff')
      line(c,[[0,395],[56,318],[0,254],[-56,318],[0,395]],stroke,3)
      line(c,[[0,365],[0,283]],stroke,2)
    }
    for(let i=0;i<144;i++){
      c.rotate(TAU/144)
      line(c,[[0,379],[0,i%3===0?354:370]],stroke,3)
      if(i%12===0||i%2)continue
      const d=i%4?1:-1
      line(c,[[-7,415],[6*d,431],[-7,443],[8,443]],core,3)
      line(c,[[8,415],[8,434]],stroke,3)
    }
  }else if(kind===1){
    for(let r of [355,360,434,450])arc(c,r,stroke,2)
    for(let i=0;i<8;i++){
      c.rotate(PI/4)
      line(c,[[0,352],[110,110],[353,0]],stroke,3)
      line(c,[[0,485],[39,395],[0,310],[-39,395],[0,485]],core,3,'#0865ad')
      line(c,[[0,455],[17,395],[0,343],[-17,395]],null,0,'#6cecff')
      arc(c,401,'#47c5ff',13,.14,.65)
      arc(c,417,core,3,.16,.62)
      arc(c,311,stroke,2,.14,.64)
      for(let j=0;j<12;j++){
        const a=.14+j*.045
        line(c,[polar(367,a),polar(j%3?380:391,a)],core,3)
      }
    }
  }else{
    for(let i=0;i<6;i++){
      c.rotate(PI/3)
      line(c,[[0,72],[0,468]],core,4)
      for(let k of [-1,1]){
        for(let j=0;j<3;j++)line(c,[[0,217+j*68],[k*(96-17*j),320+j*49]],stroke,5)
        line(c,[[0,440],[k*41,295],[0,95]],stroke,3)
      }
    }
    for(let i=0;i<2;i++){
      c.rotate(PI/3)
      line(c,[polar(276,0),polar(276,TAU/3),polar(276,-TAU/3),polar(276,0)],stroke,3)
    }
  }
  return cv
}
function stamp(c,texture,x,y,r,rotation,scale,opacity,reveal=1){
  if(r<1||opacity<=0)return
  c.save();c.globalAlpha=clamp(opacity)
  c.translate(x,y);c.scale(1,scale)
  if(reveal<1){
    c.beginPath();c.moveTo(0,0);c.arc(0,0,r*1.1,-PI/2,TAU*reveal-PI/2);c.closePath();c.clip()
  }
  c.rotate(rotation);c.drawImage(texture,-r,-r,2*r,2*r);c.restore()
}
function shard(c,x,y,size,angle,phase,debug){
  if(size<1)return
  c.save()
  c.translate(x,y);c.rotate(angle);c.scale(size/100,size/100)
  const a=[0,-102],b=[-27,-10],d=[24,14],e=[1,92],m=[16*sin(phase),-8],n=[9*cos(phase),31]
  c.globalCompositeOperation='lighter'
  glow(c,0,0,95,155,'#087fffaa')
  c.globalCompositeOperation='source-over'
  ;[[[a,b,m],'#46caff'],[[a,m,d],'#efffff'],[[b,m,n],'#236bf3'],[[d,m,n],'#62e6ff'],[[b,e,n],'#074ee3'],[[e,n,d],'#15baff']].forEach(([points,hue])=>{
    line(c,points,debug?'#6ffcff':'#ccfdff',debug?2:1.1,debug?'#113552':hue)
  })
  line(c,[b,a,d],'white',2.8)
  glint(c,0,-102,9+7*sin(phase*3));c.restore()
}
export function sceneTime(t){
  const cue=(start,duration)=>ease((t-start)/duration)
  const refine=cue(22,5),final=cue(38,2.8),charge=cue(11,9)
  const turn=.3*sin(.56*t)+.55*cue(6,4)-.65*cue(13,5)+TAU*cue(30,8)+.44*cue(38,5)
  return {
    t,refine,final,charge,turn:turn-.28,
    ring:cue(11,3.4),ice:cue(14,3.5),emit:cue(17,2.3),halo:cue(19,3.3),
    plan:t>=5&&t<11,test:t>=30&&t<38,burst:sin(PI*cue(38,2.3)),
    zoom:1.06-.17*cue(4,3)+.11*cue(11,7)+.14*cue(29,4)-.22*cue(35,3)+.1*cue(38,4),
    phase:.42*t+.32*Math.max(0,t-22)*cue(22,3),
    pulse:.5+.5*sin(3*t)
  }
}
export function createRenderer(canvas){
  const c=canvas.getContext('2d'),seals=[0,1,2].map(makeSeal)
  return (t,options)=>{
    const s=sceneTime(t)
    const {ice,emit,charge,refine,final,burst,pulse,halo,phase}=s
    const {yaw,tech,hue,size,power,grid,particles,jewels}=options
    const W=canvas.clientWidth,H=canvas.clientHeight
    if(!W||!H)return
    const ratio=Math.min(devicePixelRatio,1.8,1760/W)
    const w=Math.round(W*ratio),h=Math.round(H*ratio)
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
    const scale=Math.min(h/600,w/847)*s.zoom
    const fit=w/h<1.45
    const view=s.turn+yaw
    const debug=tech||s.plan
    const pitch=.213+.055*sin(.6*t)-.06*final
    const cy=150,rad=322*size
    const fx=power*(.62+.24*refine+.1*pulse+.06*final)
    function proj(x,y,z){
      const u=x*cos(view)+z*sin(view),v=z*cos(view)-x*sin(view)
      return [u,cy-y*cos(pitch)+v*sin(pitch),v*cos(pitch)+y*sin(pitch)]
    }
    function floorPoint(a,r=rad){return proj(cos(a)*r,0,sin(a)*r)}
    function label(text,anchor,x,y){
      const dir=x<0?-1:1
      const fs=Math.max(11*ratio/scale,11)
      c.save();c.font='bold '+fs+'px monospace';c.textBaseline='middle'
      const width=c.measureText(text).width+15
      line(c,[anchor,[x-dir*18,y],[x,y]],'#73e7ff',1.35)
      c.fillStyle='#9bffff';c.fillRect(anchor[0]-3,anchor[1]-3,6,6)
      c.fillStyle='#051b2df2';c.fillRect(x-(dir<0?width:0),y-fs*.9,width,fs*1.8)
      c.textAlign=dir<0?'right':'left';c.fillStyle='#8af6ff'
      c.fillText(text,x+dir*7,y)
      c.restore()
    }
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h)
    c.setTransform(scale,0,0,scale,w/2,h*.51)
    const filter='hue-rotate('+Math.round(hue+24*(1-refine))+ 'deg)'
    if(canvas.style.filter!==filter)canvas.style.filter=filter
    if(grid||debug){
      for(let i=-18;i<=18;i++){
        const k=i*51
        const color=i?'#459be349':'#87edff99'
        line(c,[proj(k,0,-940),proj(k,0,940)],color)
        line(c,[proj(-940,0,k),proj(940,0,k)],color)
      }
    }
    glow(c,0,cy,193,36,'#010312')
    c.globalCompositeOperation='lighter'
    glow(c,0,-25,188,264,'#145ca460')
    // Ground inscription, rim light and reflections
    if(s.ring>0){
      c.globalAlpha=clamp(s.ring*fx)
      glow(c,0,cy,rad*1.4,103,'#0364e4bd')
      glow(c,0,cy,rad*.8,46,'#10ceff95')
      for(let i=0;i<48;i++){
        let [x,y]=floorPoint(i*TAU/48,rad*(.55+.4*rand(i)))
        glow(c,x,y+12,4+rand(i+15)*5,52*rand(i+8),'#058cff80')
      }
      c.globalAlpha=1
      stamp(c,seals[0],0,cy,rad*(.6+.4*s.ring),phase-view,sin(pitch),fx*.79,s.ring)
      stamp(c,seals[1],0,cy,rad*.73,-phase*.57-view,sin(pitch),fx*.72,s.ring)
      for(let j=0;j<3;j++){
        c.save();c.translate(0,cy)
        const p=(t*.66+j/3)%1
        c.scale(1,sin(pitch))
        c.globalAlpha=clamp((1-p)*s.ring*fx)
        arc(c,rad*(.7+p*.56),'#29caff',2)
        c.restore()
      }
    }
    // The crest always faces the lens, like an aura billboard.
    if(halo){
      let rc=(164+46*refine+14*pulse+32*final)*(.6+.4*halo)
      c.globalAlpha=clamp(fx*halo)
      glow(c,0,-49,rc*1.78,rc*1.35,'#004bf28a')
      glow(c,0,-49,rc*.9,rc*.95,'#00c5ffaf')
      c.globalAlpha=1
      stamp(c,seals[0],0,-44,rc,-phase*.32,1,fx*.54,halo)
      stamp(c,seals[2],0,-44,rc*1.1,.18*sin(.61*t),1,fx*.42,halo)
      stamp(c,seals[1],0,-44,rc*.76,phase*.66,1,fx*.49*refine)
      if(final){
        for(let i=0;i<18;i++){
          let a=i*TAU/18+.14*phase
          const len=rc*(1+.65*rand(i)*final)
          c.globalAlpha=clamp(.33*final*fx)
          line(c,[[0,-44],[len*cos(a),-44+.68*len*sin(a)]],'#50bfff',1)
          glint(c,len*cos(a),-44+.68*len*sin(a),5+5*sin(i+t*3))
        }
        c.globalAlpha=1
      }
    }
    if(debug){
      c.save()
      c.translate(0,cy);c.scale(1,sin(pitch));c.setLineDash([7,5]);arc(c,rad,'#6ce4ff',3)
      c.restore()
      for(let i=0;i<8;i++){
        const a=i*PI/4,p=floorPoint(a,rad*.78)
        const q=proj(rad*.78*cos(a),143,rad*.78*sin(a))
        line(c,[p,q],'#44d5ffa1',1.5)
        c.strokeStyle='#a6faff';c.strokeRect(q[0]-5,q[1]-5,10,10)
      }
    }
    function layers(front){
      c.save();c.globalCompositeOperation='lighter'
      if(ice&&jewels){
        for(let i=0;i<8;i++){
          const a=i*PI/4+phase*.54,r=rad*(.77+.06*cos(i*3+t))
          const u=sin(a-view)
          if((u>.55)!==front)continue
          const b=clamp(ice*2-i/7)
          if(b===0)continue
          const p=proj(cos(a)*r,(135+sin(i*3.1+t*1.4)*54+cos(2*a-2*view)*77)*b,sin(a)*r)
          const [x,y]=p,sz=(39+18*rand(i+62)+7*cos(phase+i))*b*(1+.22*u)
          c.globalAlpha=clamp(fx)
          glow(c,x,y,sz*1.7,sz*2.1,'#046cf7ad')
          line(c,[[x,y+sz],[x,cy+u*r*sin(pitch)]],'#43ccff60',1)
          shard(c,x,y,sz,.3*cos(a-view)+.18*sin(t+i),i+t*2,debug)
          shard(c,x+sz*.57,y+sz*.6,sz*.39,.4*cos(i+t),i+t,debug)
          glint(c,x,y+sz,11)
          if(debug){c.strokeStyle='#7ff9ff';c.strokeRect(x-20,y-sz,40,sz*2)}
        }
      }
      if(emit){
        // Energy ribbons are clipped against the same depth plane as the avatar.
        for(let j=0;j<4;j++){
          let prev
          for(let i=0;i<=74;i++){
            const k=i/74,a=phase*(j%2?1.45:-1.6)+j*2.16+k*3.6,r=rad*(.53+.27*k+.08*sin(3*a))
            const behind=sin(a-view)<0
            const y=30+55*j+42*sin(a*2+j+t*.75)+19*sin(a*3.1+phase)
            const p=proj(r*cos(a),y,r*sin(a))
            if(prev&&behind!==front&&(j<2||refine>0)){
              const alpha=clamp(emit*fx*k*(j>=2?refine:1))
              c.globalAlpha=.38*alpha
              line(c,[prev,p],'#128aff',11*k+2)
              c.globalAlpha=alpha
              line(c,[prev,p],'#74efff',3*k)
              if(i===74)glint(c,p[0],p[1],14)
            }
            prev=p
          }
        }
        if(particles){
          const count=fit?114:224
          for(let i=0;i<count;i++){
            const p=(t*(.14+.32*rand(i))+rand(i*4))%1
            const a=i*2.4+phase*.5+p*refine*1.5,r=rad*(.25+rand(i+91)*.9)*(1+.17*sin(t+i))
            if((sin(a-view)>0)!==front)continue
            const [x,y]=proj(cos(a)*r,360*p+45*rand(i+37),sin(a)*r)
            const b=sin(p*PI)*emit
            c.globalAlpha=clamp(fx*b)
            if(i%7===0){glint(c,x,y,4+7*rand(i+4));glow(c,x,y,14,14,'#159cff')}
            else if(i%3===0)line(c,[[x,y],[x-2*sin(a),y+30*b]],'#46acff',1.7)
            else{c.fillStyle='#a2ffff';c.fillRect(x,y,2.6,3)}
          }
        }
      }
      c.restore()
    }
    layers(false)
    c.globalCompositeOperation='source-over'
    let bounds=avatar(c,proj,t,charge,pulse,tech)
    if(!debug){
      c.save();c.globalCompositeOperation='lighter'
      const headY=-96-charge*(27+7*sin(t*1.45))
      const facing=clamp((cos(view)-.45)*2)
      if(facing){
        const eyeX=43*sin(view+.14*sin(.85*t))
        c.globalAlpha=facing
        glow(c,eyeX,headY+13,56,10,'#00a0ff94')
        for(const sign of [-1,1])glow(c,eyeX+sign*18*cos(view),headY+13,15,8,'#22eeffb0')
      }
      glow(c,35*sin(view),cy-148-28*charge,35,30,'#1188ff86')
      c.restore()
    }
    layers(true)
    if(burst){
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.64*burst
      glow(c,0,80,680,34,'#32dfff')
      glow(c,0,0,270,380,'#0caaff')
      c.restore()
    }
    if(debug){
      let [x,y,u,v]=bounds
      c.setLineDash([7,4]);c.strokeStyle='#99edff';c.strokeRect(x-8,y-8,u-x+16,v-y+16);c.setLineDash([])
      let lx=fit?172:222
      label('AVATAR',[x-8,y+8],-lx,-166)
      label('R '+Math.round(rad),[rad,cy],lx,69)
      label('Y 143',proj(rad*.78,143,0),lx,-111)
      label('Y 0',[0,cy],-lx,85)
    }
    return Math.round(view*180/PI)%360
  }
}
