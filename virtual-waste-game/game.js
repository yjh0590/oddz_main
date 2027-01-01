import {toggle} from './audio.js'
import {free} from './free.js'
const $=s=>document.querySelector(s),canvas=$('canvas')
const places=[...document.querySelectorAll('#places button')]
function visit(i){
 places.forEach((button,j)=>button.classList.toggle('selected',i===j))
 free.select(i)
}
places.forEach((button,i)=>button.onclick=()=>visit(i))
$('#reset').onclick=free.reset
$('#sound').onclick=()=>{
 const on=toggle()
 $('#waves').setAttribute('d',on?'M16 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6')
 $('#sound').ariaLabel=$('#sound').title=on?'소리 끄기':'소리 켜기'
}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()

canvas.onpointerdown=free.down
canvas.onwheel=free.wheel
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointermove=free.move
window.onpointerup=window.onpointercancel=free.up
window.onblur=free.blur
window.onkeydown=e=>{
 if(/^Digit[1-4]$/.test(e.code)){
  if(!e.repeat)visit(Number(e.code.slice(-1))-1)
 }else if(e.code==='KeyF'){
  if(!e.repeat)$('#full').click()
 }else free.key(e)
}
window.onkeyup=free.keyUp
const dt=1/120
window.render_game_to_text=()=>JSON.stringify(free.state())
window.advanceTime=ms=>{
 for(let i=0;i<Math.round(ms/1000/dt);i++)free.update(dt)
 free.render()
}
visit(0)
let last=performance.now(),acc=0
function animate(now){
 acc+=Math.min(.1,(now-last)/1000);last=now
 while(acc>=dt){free.update(dt);acc-=dt}
 free.render();requestAnimationFrame(animate)
}
requestAnimationFrame(animate)
