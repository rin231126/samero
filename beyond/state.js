import {reduce} from './ui.js'
export const forms=['Đuối sao','Bướm biển','Phượng vũ']
export const pigments=[
  ['Lam ngọc',184,'#83f6ff'],['Tử tinh',264,'#c7a2ff'],['San hô',342,'#ff89ad'],['Hổ phách',37,'#ffd077']
]
export const rates=[.58,1,1.64]
export const original=()=>({form:0,pigment:0,beat:1,radius:100,trails:true,satellites:true})
export const state={
 config:original(),awakened:false,paused:reduce.matches,
 time:0,playing:false,seen:false,edit:false,inspect:false,yaw:0,speed:1,
 pose:0,rest:false,lamp:true,visited:false,spot:'home',version:0
}
export function dna(config=state.config){
 const {form,pigment,beat,radius,trails,satellites}=config
 return {
  shape:forms[form],hue:pigments[pigment][1],rhythm:rates[beat],
  radius:Math.round(254*radius/100),crystals:satellites?[7,10,12][form]:0,
  plumes:[1,2,3][form],ribbons:trails?[3,4,6][form]:0,
  seed:113+form*257+pigment*43+beat*17+radius*23
 }
}
export const sceneEvent=new EventTarget()
export function emit(type){sceneEvent.dispatchEvent(new Event(type))}
export function on(type,fn){sceneEvent.addEventListener(type,fn)}
export function update(partial){
 Object.assign(state.config,partial)
 state.version++
 document.documentElement.style.setProperty('--a',pigments[state.config.pigment][2])
 emit('config')
}
const slot='samero.tideprint.v1'
export function save(){
 try{localStorage.setItem(slot,JSON.stringify(state.config));return true}catch{return false}
}
export function load(){
 try{
  const c=JSON.parse(localStorage.getItem(slot))
  if(!c||![c.form,c.beat,c.pigment,c.radius].every(Number.isInteger)||
     !forms[c.form]||!rates[c.beat]||!pigments[c.pigment]||c.radius<70||c.radius>120||
     typeof c.trails!=='boolean'||typeof c.satellites!=='boolean')return null
  return Object.fromEntries(Object.keys(original()).map(k=>[k,c[k]]))
 }catch{return null}
}
