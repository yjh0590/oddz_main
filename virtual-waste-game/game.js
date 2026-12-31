import * as T from './vendor/three.module.min.js'
import {scene,camera,fan,rotor,roll,spool,radius,cores,addCore,draw,paper,burst,clearBurst,showBurst} from './room.js'
import {unlock,toggle,snap,updateSound} from './audio.js'
import {createMap} from './maps.js'
import {free} from './free.js'
let sandbox=true
const $=s=>document.querySelector(s),canvas=$('canvas')
const places=[...document.querySelectorAll('#places button')]
const choices=[...document.querySelectorAll('#items button')]
const maps=[]
let current=0,away=null
function choose(k){
 if(!away)return
 away.state.selected=k
 choices.forEach((button,i)=>{
  button.textContent=away.state.items[i]
  button.classList.toggle('selected',i===k)
 })
}
function visit(i){
 if(held)release()
 if(sandbox){
  current=i
  places.forEach((button,j)=>button.classList.toggle('selected',i===j))
  free.select(i);return
 }
 current=i;away=i?(maps[i]??=createMap(i-1)):null
 document.body.classList.toggle('away',!!away)
 places.forEach((button,j)=>button.classList.toggle('selected',i===j))
 $('#items').hidden=!away
 $('small').textContent=away?.state.label??'풀어 쓴 길이'
 $('#unit').textContent=away?(i===2?'장':'개'):'m'
 $('#fan').title=away?.state.special??'풍량 바꾸기'
 $('aside').textContent=away?'화면을 누른 채 좌우로 움직여 보세요':'한 롤이 끝나도 계속 눌러보세요'
 $('aside').style.opacity=1;noticeUntil=0
 if(away)choose(away.state.selected)
 frame()
}
places.forEach((button,i)=>button.onclick=()=>visit(i))
choices.forEach((button,i)=>button.onclick=()=>choose(i))
const V=T.Vector3,clamp=T.MathUtils.clamp
const length=9,step=.05,dt=1/120
let total=0,used=0,power=1,wind=1,time=0,speed=0,held=false,drag=false,active,refill=0
const strips=[],hand=new V(),ray=new T.Raycaster()
let chain=0,peak=0,debris=0,elapsed=0,noticeUntil=0,override=false
const levels=['','자동 급지 시작','선풍기 이륙 준비','키친타월 주의보','거실 실종 신고','이제 집이 키친타월입니다']
function reload(){
 chain++;peak=Math.max(peak,chain)
 const tier=Math.min(5,chain)
 snap(250+60*tier,.28)
 showBurst(elapsed);elapsed=0
 burst(12+tier*11,chain>=3?Math.min(4,chain-2):0)
 addCore();used=0;refill=.21/(1+.24*chain);strip()
 if(chain<=5||chain%10===0){
  $('aside').textContent=chain<=5?levels[tier]:chain+'롤 연속 · 아직도 누르고 있어요?'
  $('aside').style.opacity=1;noticeUntil=time+1.15
 }
}
const r=()=>.024+.076*Math.sqrt(Math.max(0,1-used/length))
const start=()=>new V(-.221+r()*.74,.94+refill,.674+r()*.68)
function strip(){
 const geo=new T.BufferGeometry(),indices=[],uv=[]
 for(let i=0;i<=182;i++){
  uv.push(i*.16,0,i*.16,.62)
  const a=i*2
  if(i)indices.push(a-2,a-1,a,a,a-1,a+1)
 }
 geo.setIndex(indices);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(183*6),3))
 const obj=new T.Mesh(geo,paper)
 obj.castShadow=obj.receiveShadow=true;obj.frustumCulled=false
 scene.add(obj)
 active={obj,points:[],len:0,phase:time}
 strips.push(active)
 if(strips.length>32)dispose(strips.shift())
 for(let i=3;i>=0;i--){
  const p=start().add(new V(.041*i,-.006*i*i,0))
  active.points.push({p,old:p.clone()})
 }
}
function dispose(s){scene.remove(s.obj);s.obj.geometry.dispose()}
function release(){
 held=drag=false
 chain=0;override=false
 $('#pull').classList.remove('active')
 if(away){
  away.state.hold=away.state.delay=away.state.aim=0
  $('aside').style.opacity=0
  return
 }
 if(active?.len>0){
  const end=active.points.at(-1)
  end.old.x-=.016;end.old.y-=.01
  snap(3400,.14)
  active=null
 }
 speed=0
 if(used<length&&!active)strip()
}
function pull(e){
 unlock()
 if(held)return
 $('aside').style.opacity=0

 held=true;$('#pull').classList.add('active')
 drag=e?.target===canvas
 if(drag)aim(e)
}
function aim(e){
 if(away){away.state.aim=(e.clientX/innerWidth-.5)*4;return}
 ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera)
 ray.ray.intersectPlane(new T.Plane(new V(0,0,1),-.69),hand)
 hand.x=Math.max(hand.x,-.04)
 hand.y=clamp(hand.y,.82,1.25)
}
function fanPower(){
 if(away){unlock();away.shake();$('aside').style.opacity=0;return}
 if(held&&chain&&!override)power=3
 if(held)override=true
 unlock();power=(power+1)%4;snap(640)
 $('#fan span').textContent=['꺼짐','약풍','중풍','강풍'][power]
 $('#fan svg').style.animationPlayState=power?'running':'paused'
 $('#fan').style.setProperty('--speed',2/power+'s')
}
function simulate(s){
 const points=s.points,live=s===active
 const origin=start()
 const fixed=live&&held
 const tip=drag?hand:new V(.28,.99+.08*Math.sin(time*5),.58)
 const tension=live?Math.min(step,origin.distanceTo(tip)/(points.length-1)):step
 for(let i=0;i<points.length;i++){
  const {p,old}=points[i]
  if(live&&i===points.length-1){p.copy(origin);old.copy(p);continue}
  if(fixed&&!i){p.lerp(tip,.18);old.copy(p);continue}
  const x=p.x,y=p.y,z=p.z
  const flow=Math.sqrt(wind)*clamp(1.18-Math.max(0,x-.35)*.56,0,1)
  const wave=Math.sin(time*4-i*.16+s.phase*4)
  const bend=i*.064+s.phase*2.8+time*.48
  const spread=live?0:1
  p.x+=(x-old.x)*.975+dt*dt*(flow*(2+wave)-Math.max(0,x-.28)*5+spread*(.23+.62*Math.sin(bend)-x)*7)
  p.y+=(y-old.y)*.975+dt*dt*(-5.3+flow*(5.3+wave*2.4)-Math.max(0,y-.88)*24)
  p.z+=(z-old.z)*.973+dt*dt*(-2.9-Math.min(0,z+.45)*5+flow*.6*Math.cos(time*4+i*.13)+spread*(-.55+.53*Math.cos(bend)-z)*4)
  old.set(x,y,z)
 }
 for(let k=0;k<6;k++){
  // Bend resistance keeps a long strip from collapsing into an accordion.
  for(let i=2;i<points.length;i++){
   const a=points[i].p,b=points[i-2].p
   const d=a.distanceTo(b)
   if(d>.097)continue
   const f=.22*(.097-d)/(d||1)
   const x=(a.x-b.x)*f,y=(a.y-b.y)*f,z=(a.z-b.z)*f
   if(!live||i!==points.length-1){a.x+=x;a.y+=y;a.z+=z}
   if(!fixed||i!==2){b.x-=x;b.y-=y;b.z-=z}
  }
  for(let i=points.length-1;i>0;i--){
   const a=points[i].p,b=points[i-1].p
   const dist=a.distanceTo(b)||.001
   const delta=(dist-(fixed?Math.max(.048,tension):step))/dist
   const locked=live&&i===points.length-1,grab=fixed&&i===1
   const dx=(a.x-b.x)*delta,dy=(a.y-b.y)*delta,dz=(a.z-b.z)*delta
   if(!locked){const f=grab?1:.5;a.x-=dx*f;a.y-=dy*f;a.z-=dz*f}
   if(!grab){const f=locked?1:.5;b.x+=dx*f;b.y+=dy*f;b.z+=dz*f}
  }
  for(const {p,old} of points){
   const ground=p.x<-.02&&p.z>.355&&old.y>.77?.79:.02+.015*(1+Math.sin(20*p.x+13*p.z+s.phase))
   if(p.y<ground){
    p.y=ground
    const friction=wind<.05?.98:.3
    old.x+=(p.x-old.x)*friction;old.z+=(p.z-old.z)*friction
   }
   p.x=Math.min(p.x,.95);p.z=Math.min(p.z,.83)
  }
 }
}
function shape(s){
 const g=s.obj.geometry,attr=g.attributes.position,pts=s.points
 for(let i=0;i<pts.length;i++){
  const p=pts[i].p.clone()
  if(i>0&&i<pts.length-1){
   p.multiplyScalar(2).add(pts[i-1].p).add(pts[i+1].p).multiplyScalar(.25)
   if(i>1&&i<pts.length-2)p.multiplyScalar(.7).addScaledVector(pts[i-2].p,.15).addScaledVector(pts[i+2].p,.15)
  }
  const w=clamp(Math.min(p.y-.02,p.x<-.02&&p.z>.355?p.y-.79:1)*10,0,1)
  const angle=w*(1.12+.6*Math.sin(i*.23+s.phase+time*wind*.85))
  const width=.094+.041*Math.max(0,1-(pts.length-1-i)/4)
  const a=pts[Math.max(0,i-1)].p,b=pts[Math.min(pts.length-1,i+1)].p
  const direction=Math.atan2(b.z-a.z,b.x-a.x)
  const dy=width*Math.sin(angle),dz=width*Math.cos(angle)*(w-(1-w)*Math.cos(direction)),dx=width*Math.sin(direction)*(1-w)
  attr.setXYZ(2*i,p.x-dx,p.y-dy,p.z-dz)
  attr.setXYZ(2*i+1,p.x+dx,p.y+dy,p.z+dz)
 }
 attr.needsUpdate=true;g.setDrawRange(0,(pts.length-1)*6)
 g.computeVertexNormals()
 g.boundingSphere=null
}
function tick(){
 if(sandbox){free.update(dt);return}
 if(away){away.step(dt,held);return}
 time+=dt;elapsed+=dt
 const target=override||!chain?power:Math.min(4,Math.max(power,2+chain))
 wind+=(target-wind)*.012
 const lift=Math.max(0,wind-3)
 fan.position.y=.95+lift*(.07+.045*Math.sin(time*19))
 fan.rotation.y=.48+lift*.38*Math.sin(time*8)
 fan.rotation.x=-.11-lift*.25*Math.abs(Math.cos(time*13))
 rotor.rotation.z-=dt*wind*12
 refill=Math.max(0,refill-dt*1.1);roll.position.y=.78+refill
 if(held&&!refill){
  if(drag)speed=Math.max(speed,Math.min(4.5,hand.distanceTo(start())*5))
  speed=Math.min(4.6+Math.min(chain,5)*4.6,speed+dt*(5+chain*6))
  const dl=Math.min(length-used,speed*dt)
  const prev=used
  total+=dl;used+=dl;active.len+=dl
  spool.rotation.y+=dl/r()
  if(Math.floor(prev/.7)!==Math.floor(used/.7))snap(1200+speed*70,.032)
  while(active.points.length<Math.floor(active.len/step)+2){
   const p=start()
   active.points.push({p,old:p.clone()})
  }
  if(used>=length){
   active=null
   reload()
  }
 }
 if(strips.length>1&&strips.reduce((n,s)=>n+s.points.length,0)>1450)dispose(strips.shift())
 for(const s of strips)simulate(s)
 cores.forEach((c,i)=>{
  c.position.y=Math.max(.805,c.position.y-.005)
  c.position.x=Math.max(-.48+i*.014,c.position.x-.001)
  c.rotation.y+=Math.max(0,c.position.x+.48-i*.014)*.16
 })
}
function frame(){
 if(sandbox){free.render();return}
 if(away){
  const s=away.state
  $('b').textContent=s.total.toLocaleString('ko-KR')
  $('#pull span').textContent=s.hold>3?'폭주 중!':s.action
  $('#fan span').textContent=s.special
  if(s.hold>3){
   $('aside').textContent=s.joke
   $('aside').style.opacity=s.hold<5?1:0
  }
  away.render()
  return
 }
 debris=showBurst(elapsed);elapsed=0
 if(noticeUntil&&time>noticeUntil){$('aside').style.opacity=0;noticeUntil=0}
 $('#fan span').textContent=chain&&!override?(chain>1?'폭풍':'강풍'):['꺼짐','약풍','중풍','강풍'][power]
 $('#fan svg').style.animationPlayState=wind>.1?'running':'paused'
 $('#fan').style.setProperty('--speed',1.5/Math.max(.1,wind)+'s')
 radius(r())
 strips.forEach(shape)
 updateSound(wind,Math.min(speed,6.5))
 $('b').textContent=total.toFixed(1)
 $('#pull span').textContent=chain?chain+'롤 돌파':held?'계속 누르기':'꾹 눌러 폭주'
 draw()
}
function reset(){
 if(sandbox){free.reset();return}
 if(away){
  release();away.reset();visit(current);return
 }
 chain=peak=debris=elapsed=noticeUntil=0;override=false;clearBurst()
 $('aside').textContent='한 롤이 끝나도 계속 눌러보세요'
 held=drag=false;speed=total=used=refill=time=0
 strips.splice(0).forEach(dispose)
 cores.splice(0).forEach(c=>scene.remove(c))
 power=0;fanPower();wind=1;strip()
 $('#pull').classList.remove('active');$('aside').style.opacity=1
}
$('#reset').onclick=reset
$('#sound').onclick=()=>{
 const on=toggle()
 $('#waves').setAttribute('d',on?'M16 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6')
 $('#sound').ariaLabel=$('#sound').title=on?'소리 끄기':'소리 켜기'
}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
$('#fan').onclick=fanPower
$('#pull').onpointerdown=pull
canvas.onpointerdown=e=>{
 if(sandbox){free.down(e);return}
 if(away){pull(e);return}
 aim(e)
 if(ray.intersectObject(roll).length||active&&ray.intersectObject(active.obj).length)pull(e)
 else if(ray.intersectObject(fan).length)fanPower()
}
canvas.onwheel=e=>{if(sandbox)free.wheel(e)}
canvas.oncontextmenu=e=>e.preventDefault()
window.onpointermove=e=>{if(sandbox){if(e.target===canvas)free.move(e);return}if(drag)aim(e)}
window.onpointerup=window.onpointercancel=e=>{if(sandbox)free.up(e);else if(held)release()}
window.onblur=()=>{free.blur();if(held)release()}
window.onkeydown=e=>{
 if(sandbox&&!/^Digit[1-4]$/.test(e.code)&&e.code!=='KeyF'){free.key(e);return}
 if(e.repeat)return
 if(/^Digit[1-4]$/.test(e.code))visit(Number(e.code.slice(-1))-1)
 if(e.code==='KeyE'&&away)choose((away.state.selected+1)%3)
 if(e.code==='Space'){e.preventDefault();pull()}
 if(e.code==='KeyF')$('#full').click()
 if(e.code==='KeyW')fanPower()
}
window.onkeyup=e=>{free.keyUp(e);if(e.code==='Space'&&held)release()}
window.render_game_to_text=()=>JSON.stringify(away?{map:places[current].textContent,held,total:away.state.total,item:away.state.items[away.state.selected],visible:away.state.objects.length,special:away.state.special,airborne:away.state.objects.filter(o=>o.vy!==0).length}:{map:'집',units:'m, +X right +Y up +Z toward camera',total,used,power,wind,held,chain,peak,debris,roll:roll.position,strips:strips.length,tip:strips[0]?.points[0].p,cores:cores.length})
window.advanceTime=ms=>{for(let i=0;i<Math.round(ms/1000/dt);i++)tick();frame()}
const arcadeState=window.render_game_to_text
window.render_game_to_text=()=>sandbox?JSON.stringify(free.state()):arcadeState()
function mode(){
 document.body.classList.toggle('free',sandbox)
 $('#mode').textContent=sandbox?'폭주 모드로':'자유 모드로'
 visit(current)
}
$('#mode').onclick=()=>{free.blur();sandbox=!sandbox;mode()}
strip()
mode()
let last=performance.now(),acc=0
function animate(now){
 acc+=Math.min(.1,(now-last)/1000);last=now
 while(acc>=dt){tick();acc-=dt}
 frame();requestAnimationFrame(animate)
}
requestAnimationFrame(animate)





