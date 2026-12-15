import {$,reduce,clamp,icon,surface,chime} from './ui.js'
const {sin,cos,PI,floor}=Math
const hash=n=>(sin(n*4812.17)*3473.28%1+1)%1
function star(c,x,y,s,color){
  c.fillStyle=color
  for(let i=-4;i<=4;i++){
    const w=[4,1,1,0,0][Math.abs(i)]
    c.fillRect(x-w*s,y+i*s,(2*w+1)*s,s)
  }
}
function glow(c,x,y,w,color){
  let g=c.createRadialGradient(x,y,0,x,y,w)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  c.fillStyle=g;c.fillRect(x-w,y-w,w*2,w*2)
}
export function opening(){
  const cv=$('surf'),c=cv.getContext('2d')
  cv.width=1672;cv.height=941
  let t=0,paused=reduce.matches,mouse=[],hearts=[]
  const artwork=cv.previousElementSibling
  let inspect=false,target=[1158,384]
  function loupe(){
    const k=clamp(140/cv.clientWidth,.062,.098)
    const r=Math.round(1672*k),x=target[0],y=target[1]
    c.save()
    c.beginPath();c.arc(x,y,r,0,2*PI);c.clip()
    c.imageSmoothingEnabled=false
    c.fillStyle='#061334';c.fillRect(x-r,y-r,2*r,2*r)
    c.drawImage(artwork,x-r/3,y-r/3,2*r/3,2*r/3,x-r,y-r,2*r,2*r)
    c.lineWidth=6;c.strokeStyle='#83f3ff';c.stroke()
    const pixel=c.getImageData(Math.floor(x),Math.floor(y),1,1).data
    const value='#'+[...pixel.slice(0,3)].map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase()
    c.fillStyle='#09203e';c.fillRect(x-r,y+r*.44,2*r,.39*r)
    c.strokeStyle='#ffffff';c.lineWidth=2;c.strokeRect(x-7,y-7,14,14)
    c.textAlign='center';c.fillStyle='white';c.font='bold '+r*.18+'px monospace'
    c.fillText('3×  '+value,x,y+.69*r)
    c.restore()
  }
  function point(e){
    const r=cv.getBoundingClientRect()
    return [(e.clientX-r.left)*1672/r.width,(e.clientY-r.top)*941/r.height,t]
  }
  cv.onpointermove=e=>{if(inspect){target=point(e);wake();return}if(!paused&&mouse.length<36)mouse.push(point(e))}
  cv.onpointerdown=e=>{if(inspect){target=point(e);wake();return}if(!paused){hearts.push(point(e));chime(3)}}
  function frame(dt){
    if(!paused)t+=dt
    c.clearRect(0,0,1672,941)
    // Hand drawn closed lids at the two eye sockets, in the illustration's native grid.
    if(t%5.8>5.63||(t%5.8>.08&&t%5.8<.18&&t>2)){
      for(let [x,y] of [[1031,405],[1182,396]]){
        c.fillStyle='#ff943e'
        c.fillRect(x-37,y-33,73,55);c.fillRect(x-28,y-40,54,72)
        c.fillStyle='#30122a'
        for(let i=-5;i<=5;i++)c.fillRect(x+6*i,y+floor(i*i/6)*4,7,10)
      }
    }
    c.globalCompositeOperation='lighter'
    for(let [x,y,f] of [[771,215,0],[826,254,3],[700,432,5],[1411,152,8],[989,692,4],[1308,836,9],[1470,255,2],[855,337,13],[766,365,7],[1430,792,7]]){
      let p=Math.max(0,sin(t*2+f))**4
      if(p<.01)continue
      c.globalAlpha=p
      glow(c,x,y,83,'#138bff')
      star(c,x,y,2+p*6,'#aefaff')
    }
    // Spray follows the crests. Particles fall under gravity before dissolving.
    for(let i=1;i<=125;i++){
      let a=(t*(.32+.36*hash(i))+hash(97*i))%1
      let x,y,u=hash(i+99)
      if(i<54){x=455+u*1030-a*165;y=816+97*sin(u*3.1)-a*(1-a)*(450+480*hash(i))}
      else if(i<94){x=880+u*595-a*220;y=383-365*sin(.8+1.95*u)-a*(1-a)*510}
      else{x=1530+u*200-a*130;y=680-180*u-a*(1-a)*590}
      c.globalAlpha=sin(a*PI)*.85
      if(i%8===0)star(c,x,y,2,'#8fdfff')
      else{c.fillStyle=i%2?'#4cb4ff':'#a3efff';c.fillRect(x,y,3+i%5,3+i%5)}
    }
    for(let i=0;i<10;i++){
      let p=(t*1.6+i*.17)%1
      c.globalAlpha=.65*sin(p*PI)
      glow(c,964+i*26,721-16*sin(i*2.4),45,'#00aaff')
    }
    // Short highlights follow the wave curl and trace the whitecap below the board.
    for(let i=0;i<52;i++){
      const u=(hash(i+804)+t*(.15+.12*hash(96+i)))%1
      const n=hash(i+704)
      c.globalAlpha=sin(u*PI)*.65
      c.fillStyle=i%2?'#0bdaff':'#6abfff'
      for(let j=0;j<5;j++){
        const v=u+j*.004
        const x=i<23?1590-880*v:1540-584*v
        const y=i<23?765+134*sin(v*2.95)-36*cos(v*6)+42*n:87+830*(v-.35)**2-76*n
        c.fillRect(floor(x/4)*4,floor(y/4)*4,6,3)
      }
    }
    mouse=mouse.filter(pt=>t-pt[2]<.5)
    for(let [x,y,start] of mouse){
      let p=1-2*(t-start);c.globalAlpha=p*.7
      star(c,x,y-35*(1-p),1+p,'#6edfff')
    }
    c.globalCompositeOperation='source-over'
    hearts=hearts.filter(pt=>t-pt[2]<1)
    for(let [x,y,start] of hearts){
      const a=t-start;c.globalAlpha=clamp((1-a)*3)
      ;['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((r,j)=>[...r].forEach((v,i)=>{
        c.fillStyle=j===1&&i===1?'white':'#ff547f'
        if(+v)c.fillRect(x+(i-3)*7+sin(a*6)*12,y+(j-3)*7-155*a,8,8)
      }))
    }
    c.globalAlpha=1
    if(inspect&&artwork.naturalWidth)loupe()
    return !paused
  }
  const wake=surface(cv,frame,undefined,30)
  $('lens').onclick=()=>{
    inspect=!inspect
    $('lens').ariaPressed=String(inspect)
    cv.classList.toggle('inspect',inspect)
    target=[1158,384]
    wake()
  }
  function update(){
    icon($('motion'),paused?'play':'pause',paused?'Bật chuyển động':'Dừng chuyển động')
    wake()
  }
  $('motion').onclick=()=>{paused=!paused;update()}
  reduce.addEventListener('change',()=>{paused=reduce.matches;update()})
  update()
}
export function horizon(){
  const cv=$('sea'),c=cv.getContext('2d')
  let t=0
  surface(cv,dt=>{
    t+=dt
    const h=270,w=Math.ceil(cv.clientWidth*h/cv.clientHeight),x=floor(.8*w)
    if(cv.width!==w){cv.width=w;cv.height=h}
    const sky=c.createLinearGradient(0,0,0,h)
    ;['#040611','#04091b','#0c2862','#1a80ca','#030c1b'].forEach((v,i)=>sky.addColorStop(i*.22,v))
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    glow(c,x,172,80,'#258aff')
    for(let i=0;i<135;i++){
      let k=hash(i)
      c.globalAlpha=clamp(k+.32*cos(i+t*1.1))
      c.fillStyle='#81d3ff'
      c.fillRect(floor(k*w),floor(8+hash(i+52)*170),1,1)
    }
    c.globalAlpha=1
    for(let i=-14;i<=14;i++){
      const r=floor(Math.sqrt(196-i*i))
      c.fillStyle=i>6?'#97deff':'#e2faff'
      c.fillRect(x-r,174+i,2*r+1,1)
    }
    c.fillStyle='#061434';c.fillRect(0,198,w,80)
    for(let i=0;i<1150;i++){
      const a=hash(i*5+88),y=floor(198+hash(i*7+11)*78),f=1-(y-198)/78
      let dx=floor(a*w+sin(t*.86+i)*6)
      const moon=Math.abs(x-dx)<hash(i+71)*(18+(y-198)*.4)
      c.globalAlpha=f*(.58+.4*sin(i+2*t))
      c.fillStyle=moon?'#8ddfff':'#1b65ba';c.fillRect(dx,y,2+floor(hash(i)*15),1)
    }
    c.globalAlpha=1;c.fillStyle='#03091c'
    for(let i=0;i<w;i+=2){
      let y=227+floor(9*sin(i/16+t*.6)+sin(i*.5)*1.8+9*sin(i/58)+36*sin(i/w*PI))
      c.fillRect(i,y,2,80)
    }
    return !reduce.matches
  },undefined,18)
}
