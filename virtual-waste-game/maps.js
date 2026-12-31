import * as T from './vendor/three.module.min.js'
import {scene,draw} from './room.js'
import {snap,updateSound} from './audio.js'

const configs=[
 {file:'./street.png',items:['탄산 캔','거스름돈','왕사탕'],action:'자판기 털기',special:'자판기 흔들기',label:'쏟아낸 물건',joke:'잔돈 대신 자판기가 나올 기세예요'},
 {file:'./office.png',items:['보고서','포스트잇','종이비행기'],action:'무한 출력',special:'송풍기 켜기',label:'출력한 종이',joke:'최종_진짜최종_이게진짜최종.pdf'},
 {file:'./gym.png',items:['농구공','테니스공','훌라후프'],action:'마구 던지기',special:'바닥 튕기기',label:'꺼낸 운동용품',joke:'오늘 체육은 자유 시간입니다'}
]
const colors=[0xef413d,0x228eee,0xfec32e,0x68cb7c,0xf898c2]
const rand=(a,b)=>a+(b-a)*Math.random()
function art(kind){
 const c=document.createElement('canvas')
 c.width=512;c.height=256
 const g=c.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,512,256)
 g.fillStyle='#222830';g.strokeStyle='#292327';g.lineWidth=6;g.textAlign='center'
 if(kind==='basket'||kind==='tennis'){
  if(kind==='tennis')g.strokeStyle='white'
  else{g.fillRect(0,125,512,6);g.fillRect(252,0,7,256);g.fillRect(0,0,4,256)}
  for(const sign of [-1,1]){
   g.beginPath()
   for(let x=0;x<=512;x++)g.lineTo(x,128+sign*(68+38*Math.cos(x*Math.PI/128)))
   g.stroke()
  }
 }else if(kind==='report'){
  g.font='bold 30px sans-serif';g.fillText('주 간 업 무 보 고',256,56)
  for(let i=0;i<7;i++)g.fillRect(60,86+i*20,i===6?240:392,3)
 }else if(kind==='coin'){
  g.font='bold 110px sans-serif';g.fillText('500',256,165)
  g.beginPath();g.ellipse(256,128,227,110,0,0,Math.PI*2);g.stroke()
 }else if(kind==='soda'){
  g.fillStyle='#f4f1df';g.fillRect(0,0,512,12);g.fillRect(0,240,512,16)
  g.fillStyle='#241b22';g.font='italic 900 58px sans-serif'
  for(const x of [128,384])g.fillText('POP!',x,146)
 }else{
  g.fillStyle='#192734';g.fillRect(0,0,512,256);g.fillStyle='#9effda'
  g.font='bold 74px sans-serif';g.fillText(kind,256,150)
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 return tex
}
const material=(color,opt={})=>new T.MeshStandardMaterial({color,roughness:.5,...opt})
function device(index,world,items){
 const group=new T.Group()
 world.add(group)
 group.position.set(-.66,0,-.58);group.rotation.y=.52
 function part(geo,m,x,y,z){
  const obj=new T.Mesh(geo,typeof m==='number'?material(m):m)
  obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true
  group.add(obj);return obj
 }
 const box=(w,h,d,...args)=>part(new T.BoxGeometry(w,h,d),...args)
 const sign=(label,x,y,z,w,h)=>part(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:art(label)}),x,y,z)
 const black=0x222733,steel=0x91a2ad
 if(index===0){
  box(.79,1.44,.52,0xc52329,0,.74,0)
  box(.69,.73,.03,black,0,1.015,.27)
  box(.65,.685,.03,0xddefff,0,1.015,.29)
  for(let i=0;i<3;i++){
   const y=.81+i*.21
   box(.66,.038,.12,black,0,y-.086,.327)
   for(let j=0;j<5;j++){
    const x=(j-2)*.127
    part(items[0].geometry,items[0].material.clone(),x,y,.35).material.color.setHex(colors[(i+j)%5])
    box(.066,.013,.015,0xe1fbfa,x,y-.086,.39)
   }
  }
  box(.56,.185,.06,black,0,.315,.284)
  box(.5,.036,.12,steel,0,.22,.325)
  sign('FREE',.19,.552,.266,.22,.103)
  box(.17,.036,.05,black,-.18,.55,.274)
 }else if(index===1){
  box(.79,.11,.64,black,0,.08,0)
  box(.77,.64,.65,0xf0eee7,0,.45,0)
  for(let i=0;i<3;i++){
   box(.73,.009,.014,steel,0,.17+.18*i,.328)
   box(.24,.037,.04,black,0,.303+.18*i,.335)
  }
  box(.76,.195,.6,black,0,.856,-.03)
  box(.74,.03,.42,0xfafafa,0,.787,.15)
  box(.82,.128,.7,0xe5e7e3,0,1,0)
  box(.8,.034,.68,black,0,1.08,0)
  box(.76,.055,.64,0xd3d7da,0,1.125,0)
  box(.45,.068,.39,0xecebe7,-.09,1.18,0)
  sign('COPY  ∞',.15,1,.356,.32,.105)
  box(.053,.052,.02,0x30e69d,-.13,1,.36)
 }else{
  for(const x of [-.39,.39])for(const z of [-.3,.3]){
   box(.038,.85,.038,steel,x,.485,z)
   part(new T.SphereGeometry(.067,12,10),black,x,.071,z)
  }
  box(.82,.05,.62,0x1748a1,0,.16,0)
  for(let k=0;k<6;k++){
   for(const z of [-.3,.3])box(.82,.014,.015,0x3c659c,0,.26+k*.115,z)
   for(const x of [-.39,.39])box(.015,.014,.62,0x3c659c,x,.26+k*.115,0)
  }
  for(let i=-4;i<=4;i++)box(.015,.72,.015,0x3c659c,i*.083,.53,.3)
  for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)for(const z of [-.125,.125])
   part(items[0].geometry,items[0].material,i*.242,.31+j*.244,z)
  sign('체육용품',0,.54,.313,.45,.16)
 }
 return group
}
function makeItems(index){
 const sphere=r=>new T.SphereGeometry(r,24,14)
 const cylinder=(r,h)=>new T.CylinderGeometry(r,r,h,24)
 const plane=new T.BufferGeometry()
 plane.setAttribute('position',new T.Float32BufferAttribute([0,0,-.22,-.16,0,.12,0,-.04,.11,0,0,-.22,.16,0,.12,0,-.04,.11,0,0,-.22,0,-.04,.11,0,-.095,.12],3))
 plane.computeVertexNormals()
 const types=[
 [[cylinder(.041,.143),'soda',0xffffff],[cylinder(.05,.01),'coin',0xffc947],[sphere(.063),null,0xffffff]],
 [[new T.BoxGeometry(.21,.003,.297),'report',0xffffff],[new T.BoxGeometry(.145,.003,.145),null,0xffffff],[plane,null,0xe7f5ff]],
 [[sphere(.12),'basket',0xe87527],[sphere(.058),'tennis',0xbdd732],[new T.TorusGeometry(.22,.014,8,40),null,0xffffff]]
 ][index]
 return types.map(([geometry,label,color])=>{
  const m=material(color,{map:label?art(label):null,side:T.DoubleSide,roughness:label==='coin'?.24:.52})
  const batch=new T.InstancedMesh(geometry,m,600)
  batch.count=0;batch.frustumCulled=false;batch.castShadow=batch.receiveShadow=true
  return batch
 })
}
const dummy=new T.Object3D(),color=new T.Color()
export function createMap(index){
 const config=configs[index],world=new T.Scene()
 world.background=new T.TextureLoader().load(config.file)
 world.background.colorSpace=T.SRGBColorSpace
 for(const obj of scene.children)if(obj.isLight)world.add(obj.clone())
 const floor=new T.Mesh(new T.PlaneGeometry(12,12),new T.ShadowMaterial({opacity:.36}))
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;world.add(floor)
 const items=makeItems(index)
 world.add(...items)
 const machine=device(index,world,items)
 const state={...config,total:0,selected:0,hold:0,aim:0,clock:0,kick:0,delay:0,objects:[]}
 const origin=[.32,.85,.97][index]
 function spawn(){
  const k=state.selected
  const soft=index===1
  const n=state.total++
  const size=state.hold>4&&n%13===0?2.6:1
  const r=[[.055,.015,.064],[.008,.005,.036],[.12,.058,.022]][index][k]*size
  const bounce=[[.33,.51,.63],[0,0,.08],[.79,.89,.43]][index][k]
  const colorful=(index===0&&k!==1)||(index===1&&k===1)||(index===2&&k===2)
  state.objects.push({k,size,x:-.45,y:origin,z:-.23,vx:rand(.15,2.4)+state.aim,vy:rand(1.7,soft?2.8:4.75),vz:rand(-2.7,.55),
   r,bounce,phase:n*2.4,age:0,spin:rand(3,11),rest:Math.min(.94,n*.002)*rand(.06,.89),color:colorful?colors[n%5]:0xffffff})
  if(state.objects.length>600)state.objects.shift()
 }
 function step(dt,held){
  state.clock+=dt
  state.kick=Math.max(0,state.kick-dt)
  if(held){
   state.hold+=dt;state.delay-=dt
   if(state.delay<=0){
    const tier=Math.min(6,Math.floor(state.hold))
    for(let i=0;i<=tier;i++)spawn()
    state.delay=.16/(1+tier*.45)
    snap([2300,990,235][index]+state.selected*380,.075)
   }
  }else{state.hold=state.delay=0}
  for(const o of state.objects){
   const soft=index===1
   o.age+=dt
   const ground=o.r+o.rest*Math.min(1,o.age)
   if(o.y<=ground&&o.vy===0){o.y=ground;continue}
   if(soft&&state.kick>0){
    o.vx+=dt*state.kick*(-o.z-1)*12
    o.vz+=dt*state.kick*o.x*12
   }
   if(soft){
    o.vx+=dt*(Math.sin(o.age*5+o.phase)*2-o.vx*.9)
    o.vz*=1-dt*.42
   }
   o.vy-=dt*(soft?3.4:9)
   if(soft)o.vy=Math.max(-.68,o.vy)
   o.x+=dt*o.vx;o.y+=dt*o.vy;o.z+=dt*o.vz
   if(Math.abs(o.x)>1.7){o.x=Math.sign(o.x)*1.7;o.vx*=-.82}
   if(o.z< -2.45||o.z>.26){o.z=T.MathUtils.clamp(o.z,-2.45,.26);o.vz*=-.72}
   if(o.y<=ground&&o.vy<0){
    o.y=ground;o.vy=-o.vy*o.bounce;o.vx*=.7;o.vz*=.7
    if(o.vy<.48)o.vy=0
   }
  }
 }
 function render(){
  const kick=state.kick
  machine.rotation.z=Math.sin(state.clock*39)*(.12*kick+.005*Math.min(5,state.hold))
  machine.position.y=kick*.1
  for(const item of items)item.count=0
  for(const o of state.objects){
   const item=items[o.k],n=item.count++
   dummy.position.set(o.x,o.y,o.z)
   dummy.scale.setScalar(o.size)
   const a=o.age*o.spin
   const flat=index===2&&o.k===2?Math.PI/2:0
   if(index===1&&o.k===2)dummy.rotation.set(.08,Math.atan2(-o.vx,-o.vz),o.vy?.3*Math.sin(a):0)
   else if(index===1)dummy.rotation.set(o.vy?.55*Math.sin(a):0,o.phase+(o.vy?a*.13:0),o.vy?.5*Math.cos(a):0)
   else dummy.rotation.set(o.vy?a:flat,o.phase,o.vy?a*.4:0)
   dummy.updateMatrix();item.setMatrixAt(n,dummy.matrix);item.setColorAt(n,color.setHex(o.color))
  }
  for(const item of items){
   item.instanceMatrix.needsUpdate=true
   if(item.instanceColor)item.instanceColor.needsUpdate=true
  }
  updateSound(kick*3,Math.min(4,state.hold))
  draw(world)
 }
 function shake(){
  state.kick=1;snap(210,.36)
  if(!state.objects.length||index===0)for(let i=0;i<8;i++)spawn()
  for(const o of state.objects){
   if(index===0){
    o.vy=rand(1.4,4);o.vx=rand(1.5,4);o.vz=rand(-2,1)
   }else if(index===1){
    o.vy=rand(1.6,2.8);o.vx=-o.z-1;o.vz=o.x
   }else{
    o.vy=4.6;o.vx=rand(-.65,.65);o.vz=rand(-.55,.55)
   }
  }
 }
 function reset(){
  Object.assign(state,{total:0,hold:0,aim:0,clock:0,kick:0,delay:0,objects:[]})
 }
 return {state,step,render,shake,reset}
}
export const outdoor=new T.TextureLoader().load(configs[0].file);outdoor.colorSpace=T.SRGBColorSpace
