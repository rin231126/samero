import {$,icon,clamp,reduce,chime,surface} from './ui.js'
const motions=[['Thư giãn','smile'],['Làm việc','code'],['Gõ phím','key'],['Suy nghĩ','idea'],['Ngáp','yawn'],['Ngủ','moon'],['Thức dậy','sun'],['Ăn mừng','spark']]
const {sin,cos,PI,round:r,abs}=Math
const ink='#090f2e',deep='#0f2560',shadow='#123a90',ocean='#1660c8',blue='#2187f6',sky='#4bc9ff',light='#b3f6ff',cream='#fff4d7',white='#fffafa',honey='#ffaf48',gold='#e97a2b',fur='#ffca68'
const heart=['0110110','1111111','1111111','0111110','0011100','0001000']
const star=['0001000','0001000','0011100','1111111','0011100','0001000','0001000']
export function room(){
  const c=$('pup').getContext('2d')
  c.imageSmoothingEnabled=false
  function rect(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(r(x),r(y),r(w),r(h))
  }
  // Raster primitives snap onto a two-pixel grid. All poses share the same palette and rig.
  function oval(x,y,a,b,color){
    for(let i=-b;i<b;i+=2){
      const m=2*r(.5*a*Math.sqrt(Math.max(0,1-((i+1)/b)**2)))
      rect(x-m,y+i,m*2,2,color)
    }
  }
  function poly(color,...points){
    const ys=points.map(p=>p[1])
    for(let y=Math.min(...ys);y<Math.max(...ys);y+=2){
      const xs=[]
      points.forEach(([x1,y1],i)=>{
        const [x2,y2]=points[(i+1)%points.length]
        if((y1>y)!==(y2>y))xs.push(2*r(.5*(x1+(y-y1)*(x2-x1)/(y2-y1))))
      })
      xs.sort((a,b)=>a-b)
      for(let i=0;i<xs.length;i+=2)rect(xs[i],y,xs[i+1]-xs[i],2,color)
    }
  }
  function sprite(rows,x,y,color,k=2){
    rows.forEach((row,i)=>[...row].forEach((bit,j)=>{if(bit==='1')rect(x+j*k,y+i*k,k,k,color)}))
  }
  function glow(x,y,a,b,color){
    c.save();c.translate(x,y);c.scale(a,b)
    let g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,color);g.addColorStop(1,'transparent')
    rect(-1,-1,2,2,g);c.restore()
  }
  function atmosphere(t){
    c.globalCompositeOperation='lighter'
    glow(104,169,100,120,'rgba(252,104,17,'+(.28+.04*cos(t*3))+')')
    glow(610,215,86,61,'rgba(21,131,255,'+(.25+.07*sin(t))+')')
    for(let i=1;i<23;i++){
      const x=202+(i*67)%294
      c.globalAlpha=.7*Math.max(0,sin(t*.98+i))
      sprite(star,x,23+(i*77)%79,white,1)
      rect(x,181+9*sin(i),4+3*cos(i),1,light)
      rect(587+(i*23)%65,228-(i*7+t*9)%48,1,2,light)
    }
    c.globalAlpha=1
    glow(392,141,18+13*cos(t*2),9,'#ee8238')
    c.globalCompositeOperation='source-over'
    oval(343,247,121,13,'#431f30aa')
  }
  function tail(t,emote){
    const wag=r(7*sin(t*(emote?10:3)))
    c.save();c.translate(-42,224);c.rotate(wag*.026)
    poly(ink,[10,6],[-33,9],[-57,-9],[-79,-1],[-72,-22],[-80,-55],[-47,-35],[-42,-17],[-22,-9],[0,-10])
    poly(ocean,[8,2],[-30,4],[-56,-14],[-72,-8],[-67,-23],[-75,-46],[-52,-31],[-45,-15],[-23,-4],[0,-6])
    poly(sky,[-72,-42],[-54,-30],[-49,-16],[-60,-29])
    poly(blue,[-67,-25],[-47,-9],[-71,-12])
    c.restore()
  }
  function paw(x,y,up){
    oval(x,y,20,17,ink);oval(x,y-1,16,14,gold);oval(x,y-4,16,11,fur)
    oval(x,y-6,14,9,cream)
    if(up){
      oval(x,y+1,7,5,'#fa8780')
      for(let k=-1;k<=1;k++)oval(x+k*8,y-8+3*abs(k),3,3,'#fa8780')
    }else for(let k of [-1,1])rect(x+k*5,y+5,2,6,gold)
  }
  function face(t,blink,joy,yawn,think,look,sleep){
    // Dorsal fin, raised back seam and shark eyes
    poly(ink,[-38,-42],[-18,-65],[10,-79],[35,-81],[22,-67],[24,-45])
    poly(ocean,[-30,-45],[-14,-63],[12,-75],[26,-77],[16,-65],[18,-45])
    poly(sky,[-24,-54],[-8,-67],[16,-74],[2,-66])
    oval(0,0,86,65,ink);oval(0,-1,82,61,deep)
    oval(-2,-4,80,58,ocean);oval(-4,-12,76,49,blue)
    oval(-7,-15,71,46,sky);oval(0,-10,70,46,blue)
    for(const d of [-1,1]){
      c.save();c.scale(d,1)
      poly(shadow,[48,-39],[72,-25],[80,-4],[81,17],[66,29],[62,1])
      oval(49,-28,10,11,ink);oval(46,-31,4,4,white);rect(52,-25,4,3,sky)
      for(let i=0;i<3;i++)rect(70,3+6*i,8,3,deep)
      c.restore()
    }
    rect(-27,-48,16,4,light);rect(-33,-44,6,4,light)
    for(let d of [-1,1])rect(d*9-2,-34,4,4,deep)
    // Lining and orange puppy cheeks
    oval(0,16,69,47,ink);oval(0,17,65,44,cream);oval(0,16,62,40,'#562238')
    oval(0,18,57,37,gold);oval(-1,18,55,35,honey);oval(-6,12,46,27,fur)
    oval(0,39,42,17,'#ffd790')
    for(const d of [-1,1]){
      c.save();c.scale(d,1)
      oval(30,30,25,18,cream)
      poly(cream,[55,17],[42,35],[21,21],[28,35],[1,31],[0,53],[27,50],[50,36])
      oval(42,25,10,5,'#ff9385');rect(35,23,4,2,'#ffc6a5')
      oval(23,-1,8,4,cream)
      c.restore()
    }
    oval(0,36,29,18,cream)
    for(let k=-3;k<=3;k++){
      const x=k*16,y=-22+2*k*k
      poly(ink,[x-9,y-2],[x+9,y-2],[x+1,y+16])
      poly(white,[x-8,y-5],[x+8,y-5],[x,y+11])
    }
    // Expression layer
    for(let d of [-1,1]){
      const x=26*d+look
      if(blink||joy){
        for(let i=-5;i<=5;i++)rect(x+2*i-1,(joy?9:17)+(joy?1:-1)*r(i*i*.22),3,4,ink)
      }else{
        oval(x,13,11,13,'#371b29');oval(x,12,9,11,ink)
        oval(x,20,7,4,'#824641');rect(x-6,5,7,7,white);rect(x+3,14,4,4,white)

      }
    }
    const nx=look*.6
    oval(nx,25,8,5,ink);rect(nx-4,22,5,2,'#7383a0')
    if(joy||yawn>.02){
      oval(nx,38,10,7+r(yawn*4),'#491a31')
      oval(nx,41+r(yawn*3),7,4,'#ff6879')
    }else if(think)oval(nx+3,35,4,3,ink)
    else{
      rect(nx-1,27,3,6,ink)
      for(let d of [-1,1]){
        rect(nx+5*d-4,33,9,3,ink)
        rect(nx+10*d-1,30,3,4,ink)
      }
      if(!sleep&&sin(t*1.6)>.35){rect(nx-4,35,9,6,'#973743');rect(nx-3,36,7,6,'#ff7b80')}
    }
  }
  function glasses(t){
    rect(-6,11,12,4,deep)
    for(const d of [-1,1]){
      const x=26*d
      rect(x-22,-2,44,31,ink)
      rect(x-19,1,38,24,'#227bca5e')
      rect(x-19,1,38,2,sky)
      rect(x-14,4,7,2,white)
      rect(x-17,6,3,4,white)
      rect(x+8,19,8,1,light)
      rect(x+10,21,4,1,light)
      rect(x+19*d,5,7,4,ink)
    }
  }
  function keyboard(t){
    poly(ink,[-58,231],[37,231],[31,253],[-66,253])
    for(let j=0;j<3;j++){
      for(let i=0;i<11;i++){
        const x=-55+i*8-j*2
        rect(x,233+j*5,7,4,(i+3*j+Math.floor(t*10))%11===0?white:blue)
        rect(x,233+j*5,6,2,sky)
      }
    }
    rect(-60,249,82,2,'#6580a9')
  }
  function laptop(t){
    c.save();c.translate(46,198)
    poly(ink,[-42,42],[79,40],[91,49],[86,55],[-32,55])
    rect(-35,46,113,5,'#5976af');rect(-26,47,19,2,sky)
    poly(ink,[-22,-1],[94,-1],[82,53],[-33,53])
    poly('#688ec8',[-18,3],[89,3],[79,49],[-28,49])
    poly('#284b86',[-16,5],[87,5],[77,48],[-26,48])
    poly('#193260',[87,6],[76,47],[-26,47])
    rect(2,4,56,1,light)
    rect(58,42,10,2,sky)
    sprite(star,21,15,light,3)
    c.globalCompositeOperation='lighter'
    glow(31,26,36,23,'rgba(42,126,250,'+(.74+.16*sin(t*3))+')')
    c.restore()
  }
  let selected=2,clock=0,time=0,reaction=0,paused=reduce.matches
  function draw(dt){
    if(!paused){clock+=dt;time+=dt;reaction=Math.max(0,reaction-dt)}
    const t=clock,p=time
    c.clearRect(0,0,690,300);atmosphere(t)
    const idle=selected===0,work=selected===1,type=selected===2,think=selected===3
    const yawn=selected===4?Math.max(0,sin(p*1.8))**.55:0
    const wakeUp=selected===6,stretch=wakeUp?Math.max(0,sin(p*2.15))**2:0
    const sleep=(selected===5||wakeUp&&stretch<.18)&&!reaction
    const joy=selected===7||reaction>0
    const blink=sleep||yawn>.23||p%3.7>3.54||work&&p%2.1>1.91
    const b=sin(t*(sleep?1.7:2.6)),bounce=joy?10*abs(sin(p*6)):0
    const beat=sin(p*(type?18:7.5))
    const look=work?r(5*sin(p*2.4)):type?4:think?-4:idle?r(3*cos(t)):0
    c.save();c.translate(320,0)
    tail(t,joy)
    oval(0,215,62,36,ink);oval(0,214,58,32,ocean);oval(0,223,32,22,deep)
    for(let d of [-1,1]){
      rect(d*13,210,3,19,white);rect(d*13-1,228,5,6,sky)
    }
    c.save()
    c.translate(r(think?-8:work?8:0),r(150+3*b+(sleep?25:0)-bounce-10*yawn-12*stretch+(type?2*beat:0)))
    c.rotate(think?-.17+.05*sin(p*2):sleep?-.12:joy?.08*sin(t*6):work?.06:idle?.045*sin(t):0)
    face(t,blink,joy,yawn,think,look,sleep)
    if(work)glasses(t)
    c.restore()
    if(work||type)keyboard(t)
    for(let d of [-1,1]){
      const raised=joy||stretch>.18
      const x=raised?82*d:think&&d===-1?-27:type||work?-18+d*24+r(3*sin(t*2)):d*43
      const y=raised?174+11*d*sin(t*7):think&&d===-1?198+3*b:type||work?221+7*beat*d:230
      oval(x*.82,y,23,18,ink);oval(x*.82,y,20,15,blue)
      paw(x,y,raised)
    }
    if((work||type)&&!sleep){
      c.globalCompositeOperation='lighter';glow(13,220,99,49,'#156afa70')
      c.globalCompositeOperation='source-over'

    }
    laptop(t)
    if(think||sleep){
      c.fillStyle=white;c.font='bold 20px monospace'
      for(let i=0;i<3;i++){
        const k=(i/3+p*.48)%1
        c.globalAlpha=sin(k*PI)
        c.fillText(sleep?'z':'.',r(-78-28*k),r(112-k*55))
      }
    }
    if(joy){
      for(let i=0;i<12;i++){
        const k=(i/12+p*.6)%1
        c.globalAlpha=sin(k*PI)
        sprite(i%2?heart:star,(i%2?-1:1)*(77+34*abs(sin(i*4))+16*k),181-145*k,i%2?'#ff798e':'#ffe16e',i%3?2:3)
      }
    }
    if(wakeUp&&!sleep){sprite(star,-104,79,white,3);sprite(star,91,106,'#ffe596',2)}
    c.restore()
    return !paused
  }
  const refresh=surface($('pup'),draw,undefined,24)
  const poseButtons=motions.map(([name,k],i)=>{
    const el=document.createElement('button'),sym=document.createElement('i')
    icon(sym,k);el.append(sym,name)
    el.ariaPressed=String(i===selected)
    el.onclick=()=>{
      selected=i;time=reduce.matches?[0,.12,.22,.43,.78,.2,.73,.5][i]:0;reaction=0
      poseButtons.forEach((button,j)=>button.ariaPressed=String(i===j))
      paused=reduce.matches;sync();chime(i)
    }
    $('poses').append(el)
    return el
  })
  function sync(){
    icon($('roomPlay'),paused?'play':'pause',paused?'Phát hoạt ảnh':'Dừng hoạt ảnh')
    refresh()
  }
  $('pat').onclick=()=>{reaction=1.65;chime(5);refresh()}
  $('roomPlay').onclick=()=>{paused=!paused;sync()}
  reduce.addEventListener('change',()=>{paused=reduce.matches;sync()})
  sync()
}
