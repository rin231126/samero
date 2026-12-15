const paths={
  play:'M6 3 21 12 6 21Z', pause:'M5 4h5v16H5zM14 4h5v16h-5z',
  upRight:'M5 19 19 5 M6 5h13v13', downRight:'M5 5 19 19M6 19h13V6',
  down:'M12 2v20M5 15l7 7 7-7', up:'M12 22V2M5 9l7-7 7 7',
  lens:'M15 15l6 6M2 10a8 8 0 1 0 16 0a8 8 0 1 0-16 0M10 6v8m-4-4h8',
  menu:'M3 7h18M3 17h18', close:'M5 5l14 14M19 5 5 19',
  cube:'M12 1 22 6.5v11L12 23 2 17.5v-11ZM2 6.5 12 12l10-5.5M12 12v11',
  chat:'M4 3h16q2 0 2 2v11q0 2-2 2h-9l-7 4v-4q-2 0-2-2V5q0-2 2-2ZM7 8h10M7 13h6',
  box:'M4 4h16v16H4ZM2 2h4v4H2zM18 2h4v4h-4zM2 18h4v4H2zM18 18h4v4h-4z',
  spark:'M10 3Q10 12 1 13Q10 14 10 23Q11 14 19 13Q11 12 10 3ZM19 1v7M15.5 4.5h7',
  sliders:'M3 6h5m5 0h8M3 17h9m5 0h4M8 3h5v6H8ZM12 14h5v6h-5Z',
  expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  shrink:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
  focus:'M2 8V3h6m8 0h6v5m0 8v5h-6m-8 0H2v-5M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0',
  prev:'M18 4 6 12l12 8Z M4 4h2v16H4Z',next:'M6 4 18 12 6 20ZM18 4h2v16h-2Z',
  restart:'M3 5v6h6M3 11a9 9 0 1 1 2.8 8',
  chevron:'M6 9l6 6 6-6',
  orbit:'M7 16c-8-2-7-9 5-9s14 8 0 10m4-4-4 4 4 4M12 3v8',
  smile:'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M8 9v1m8-1v1M8 15q4 4 8 0',
  code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
  key:'M2 5h20v14H2ZM6 10h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M7 15h10',
  idea:'M9 17c0-4-4-3-4-9a7 7 0 0 1 14 0c0 6-4 5-4 9ZM10 21h4',
  moon:'M21 15A10 10 0 1 1 9 2a10 10 0 0 0 12 13Z',
  sun:'M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  yawn:'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M6 9h3m6 0h3M10 15a2 2 0 1 0 4 0a2 2 0 1 0-4 0'
}
export const $=id=>document.getElementById(id)
export const reduce=matchMedia('(prefers-reduced-motion: reduce)')
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
export const ease=x=>clamp(x)**2*(3-2*clamp(x))
export function icon(el,k,label){
  const solid=['play','pause','next','prev'].includes(k)
  el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(solid?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(solid?0:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
  if(label){el.title=label;el.setAttribute('aria-label',label)}
}
document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon))
let audio
if(!window.AudioContext)$('sound').hidden=true
$('sound').onclick=async()=>{
  if(!audio)audio=new AudioContext()
  const on=$('sound').ariaPressed!=='true'
  if(on)await audio.resume()
  else {await audio.close();audio=null}
  $('sound').ariaPressed=String(on)
  $('sound').title=$('sound').ariaLabel=on?'Tắt âm thanh':'Bật âm thanh'
  $('sound').lastElementChild.textContent=on?'ON':'OFF'
  chime(1)
}
export function chime(n){
  if(audio?.state!=='running'||$('sound').ariaPressed!=='true')return
  const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
  osc.frequency.value=[392,494,587,659,784,988][n%6]
  osc.type='sine'
  gain.gain.setValueAtTime(.001,t)
  gain.gain.exponentialRampToValueAtTime(.045,t+.015)
  gain.gain.exponentialRampToValueAtTime(.0001,t+.38)
  osc.onended=()=>{osc.disconnect();gain.disconnect()}
  osc.connect(gain).connect(audio.destination)
  osc.start();osc.stop(t+.4)
}
// Each visible surface owns its own local clock. Only the lab clock advances the score.
export function surface(element,draw,visible=()=>{},fps=60){
  let inView=false,active=false,raf=0,prev=0
  function frame(now){
    const delta=prev?(now-prev)/1000:0
    if(!prev||delta>=1/fps-.001){
      prev=now
      if(draw(delta)===false){raf=0;return}
    }
    raf=requestAnimationFrame(frame)
  }
  function wake(){if(active&&!raf){prev=0;raf=requestAnimationFrame(frame)}}
  function sync(){
    active=inView&&!document.hidden
    if(!active){cancelAnimationFrame(raf);raf=0}
    else{visible();wake()}
  }
  new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync()}).observe(element)
  new ResizeObserver(wake).observe(element)
  document.addEventListener('visibilitychange',sync)
  reduce.addEventListener('change',wake)
  return wake
}
