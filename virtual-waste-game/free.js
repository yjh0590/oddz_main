import * as T from './vendor/three.module.min.js'
import * as C from './vendor/cannon-es.js'
import {outdoor} from './maps.js'
import {renderer} from './room.js'
import {unlock,snap,updateSound} from './audio.js'

const $=id=>document.getElementById(id)
const clamp=T.MathUtils.clamp
const keys=new Set(),spaces=[]
const palette=[0xef5855,0x369e98,0xffba41,0x508edd,0xff9bab,0x9066d5]
const dark=0x27303c,cream=0xf9edda,oak=0xb47a49
const pickColor=()=>palette[Math.floor(Math.random()*palette.length)]
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,24,16),cylinder=new T.CylinderGeometry(.5,.5,1,32)
const textures=new Map()
function texture(label){
 if(textures.has(label))return textures.get(label)
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256
 const g=canvas.getContext('2d')
 if(label==='floor'){
  for(let y=0;y<8;y++)for(let x=-1;x<3;x++){
   const a=x*256+y%2*128
   g.fillStyle='hsl(34 27% '+(81+Math.random()*13)+'%)';g.fillRect(a,y*32,256,32)
   g.strokeStyle='#926c4933';g.strokeRect(a,y*32,256,32)
   for(let i=0;i<80;i++)g.fillRect(a+Math.random()*200,y*32+Math.random()*32,48,.45)
  }
 }else if(label==='ball'){
  g.fillStyle='#e36c20';g.fillRect(0,0,512,256)
  g.fillStyle='#2c1814';g.fillRect(0,124,512,7);g.fillRect(251,0,8,256)
  for(let x=0;x<512;x++)for(const s of [1,-1])g.fillRect(x,125+s*(67+40*Math.sin(x*Math.PI/128)),2,7)
 }else{
  const grad=g.createLinearGradient(0,0,500,256)
  grad.addColorStop(0,'#103347');grad.addColorStop(1,'#326777')
  g.fillStyle=grad;g.fillRect(0,0,512,256)
  g.fillStyle='#ffebba';g.font='bold 64px sans-serif';g.textAlign='center';g.fillText(label,256,148,465)
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 if(label==='floor'){map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(4,7);map.anisotropy=8}
 textures.set(label,map);return map
}
function part(group,geo,x,y,z,w,h,d,color,label){
 const mat=new T.MeshStandardMaterial({color,roughness:.66,map:label?texture(label):null})
 const mesh=new T.Mesh(geo,mat)
 mesh.scale.set(w,h,d);mesh.position.set(x,y,z)
 mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 return mesh
}
function model(name,w,h,d,col){
 const g=new T.Group()
 const box=(...p)=>part(g,cube,...p)
 const sign=(label,y=0)=>box(0,y,d/2+.012,w*.85,h*.24,.02,0xffffff,label)
 if(name.includes('공')||name==='사탕'||name==='사과'){
  part(g,sphere,0,0,0,w,h,d,col,name==='농구공'?'ball':null)
 }else if(['책상','식탁','벤치','의자'].includes(name)){
  box(0,h/2-.055,0,w,.11,d,col)
  for(const x of [-1,1])for(const z of [-1,1])box(x*(w/2-.08),-.05,z*(d/2-.08),.065,h-.1,.065,dark)
 }else if(name==='소파'){
  box(0,-.19,0,w,.4,d,col)
  box(0,.16,-.36,w,.56,.24,col)
  for(const x of [-1,1])box(x*(w/2-.1),.04,0,.2,.45,d,col)
  for(let i=-1;i<=1;i++)box(i*.69,.065,.1,.67,.15,.73,0xe1bf98)
 }else if(name==='나무'||name==='화분'){
  part(g,cylinder,0,-h*.38,0,w*.63,h*.24,w*.63,0xb8653d)
  part(g,cylinder,0,-h*.12,0,w*.12,h*.5,w*.12,oak)
  for(let n=0;n<12;n++)part(g,sphere,Math.cos(n*2.4)*w*.26,h*(.12+.23*n/12),Math.sin(n*2.4)*w*.26,w*.46,h*.31,w*.46,n%2?col:0x659a49)
 }else if(name==='자판기'){
  box(0,0,0,w,h,d,col)
  box(0,.27,.31,.85,.94,.035,dark)
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)part(g,cylinder,(i-2)*.154,.01+j*.28,.36,.11,.2,.11,palette[(i+j)%6])
  box(0,-.62,.31,.7,.25,.04,dark);sign('FREE',-.32).scale.y=.14
 }else if(name==='복합기'){
  box(0,0,0,w,h,d,col)
  box(0,.34,0,w+.025,.145,d+.02,dark)
  for(let i=0;i<3;i++)box(0,-.44+i*.21,d/2,.36,.035,.04,dark)
  sign('COPY',.16).scale.y=.14
 }else if(name==='TV'||name==='모니터'){
  box(0,0,0,w,h,d,dark)
  box(0,0,d/2,w*.96,h*.91,.02,0xffffff,'퇴근  18:00')
 }else if(name==='농구대'){
  box(0,-h*.46,0,w*.65,.2,d,dark)
  box(0,0,-.27,.09,h,.1,dark)
  box(0,h*.35,-.18,w,h*.3,.12,cream)
  part(g,new T.TorusGeometry(.245,.025,10,36),0,h*.26,.14,1,1,1,0xd94a24).rotation.x=Math.PI/2
 }else if(name==='키친타월'||name==='탄산 캔'||name==='컵'||name==='휴지통'){
  part(g,cylinder,0,0,0,w,h,d,col)
  part(g,cylinder,0,h/2,0,w*.7,.01,d*.7,name==='탄산 캔'?0xcbd3da:dark)
 }else if(name==='체육용품함'){
  box(0,-.35,0,w,.1,d,dark)
  for(let i=-4;i<=4;i++)for(const z of [-.35,.35])box(i*.14,0,z,.035,h,.04,col)
  for(const y of [-.3,0,.36])for(const z of [-.35,.35])box(0,y,z,w,.035,.04,col)
  for(let i=-1;i<=1;i++)part(g,sphere,i*.35,.1,0,.34,.34,.34,0xffffff,'ball')
  sign('체육용품')
 }else if(name==='조명'){
  part(g,cylinder,0,0,0,w,h,d,cream).material.emissive.setHex(0xffcb77)
 }else{
  box(0,0,0,w,h,d,col)
  if(name==='간판'||name==='포스터'||name==='칠판')sign(['오늘만 공짜','쉬는 시간','자율 학습'][['간판','포스터','칠판'].indexOf(name)])
 }
 return g
}

const actions={'키친타월':'휴지 폭주','자판기':'캔 쏟기','체육용품함':'공 쏟기','농구대':'공 쏟기','복합기':'연속 출력','TV':'화면 전환','모니터':'화면 전환','조명':'조명 전환','나무':'사과 비','화분':'사과 비','휴지통':'종이 쏟기'}
const names=['집','길거리','회사','학교']
function create(index){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.035,55)
 scene.background=new T.Color(0x9acfed)
 const world=new C.World({gravity:new C.Vec3(0,-9.81,0),allowSleep:true})
 world.broadphase=new C.SAPBroadphase(world)
 world.defaultContactMaterial.friction=.42;world.defaultContactMaterial.restitution=.24
 const sun=new T.DirectionalLight(0xffe1b4,2.25)
 sun.position.set(4,8,3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:25})
 sun.shadow.normalBias=.015
 const fill=new T.DirectionalLight(0xfff5ea,.83)
 fill.position.set(-4,3,5);scene.add(fill)
 const sky=new T.HemisphereLight(0xfff9e9,0xc4c0ce,1.8)
 scene.add(sun,sky)
 const objects=[],extras=[]
 const state={scene,cam,world,objects,extras,index,sky,grab:null,yaw:0,pitch:-.2,reach:2.1,t:0,clock:0,hover:null}
 const player=new C.Body({type:C.Body.KINEMATIC,position:new C.Vec3(0,.91,4.25),shape:new C.Box(new C.Vec3(.24,.87,.24))})
 state.player=player;world.addBody(player)
 cam.position.set(0,1.62,4.25)
 let lastHit=0
 function add(name,x,y,z,w,h,d,col,fixed=false,extra=false){
  const group=model(name,w,h,d,col)
  group.position.set(x,y,z);scene.add(group)
  if(fixed)group.children[0].castShadow=false
  if(name==='창문'||(index===1&&name==='벽')){
   const mat=group.children[0].material
   const view=outdoor.clone()
   if(name==='창문'){view.repeat.set(.32,.72);view.offset.set((x+3)/9,.26)}
   view.needsUpdate=true
   mat.map=view;mat.color.set(0xffffff);mat.emissiveMap=view;mat.emissive.set(0x555555)
  }
  if(name==='식탁'||name==='책상'||name==='벤치'||name==='TV 장')group.children[0].material.map=texture('floor')
  const round=name.includes('공')||name==='사탕'||name==='사과'
  const shape=round?new C.Sphere(w/2):new C.Box(new C.Vec3(w/2,h/2,d/2))
  const body=new C.Body({mass:fixed?0:clamp(w*h*d*10,.32,8),shape,position:new C.Vec3(x,y,z),angularDamping:.23,linearDamping:.09})
  if(round)body.material=new C.Material({restitution:.85,friction:.31})
  const obj={group,body,name,w,h,d,col,fixed,extra}
  group.userData.target=obj
  objects.push(obj);world.addBody(body)
  body.addEventListener('collide',e=>{
   if(state.t-lastHit>.065&&Math.abs(e.contact.getImpactVelocityAlongNormal())>2.7){
    lastHit=state.t;snap(round?185:440+Math.random()*230,.096)
   }
  })
  if(extra){
   extras.push(obj)
   if(extras.length>100){
    const old=extras.splice(extras.findIndex(v=>v!==state.grab),1)[0]
    world.removeBody(old.body);scene.remove(old.group);objects.splice(objects.indexOf(old),1)
    old.group.children.forEach(m=>m.material.dispose())
   }
  }
  return obj
 }
 state.add=add
 const floor=add('바닥',0,-.15,0,12,.3,12,index===1?0x989b9f:index===2?0x858d9b:0xdca86f,true)
 floor.group.children[0].material.map=texture('floor')
 for(const side of [-1,1]){
  add('벽',side*6.12,2.58,0,.24,5.16,12,index===3?0x5f9b8a:cream,true)
  add('벽',0,2.58,side*6.12,12,5.16,.24,index===1?0xecc497:index===2?0xa1b8c7:0xebe1ca,true)
 }
 add('천장',0,5.2,0,12,.25,12,cream,true).group.visible=index!==1
 for(const x of [-3,0,3]){
  if(index!==1)add('조명',x,3.92,-.9,.8,.13,.8,cream).body.sleep()
  if(index!==1){
   add('창문',x,2.32,-5.93,2.68,2,.1,0x9bd1e3).body.sleep()
   add('창틀',x,2.32,-5.83,.06,2,.08,cream).body.sleep()
   add('창턱',x,1.22,-5.83,2.85,.14,.31,cream).body.sleep()
  }
 }
 const plant=(x,z)=>add('화분',x,.68,z,.66,1.36,.66,0x327852)
 const books=(x,y,z)=>{for(let i=0;i<4;i++)add('책',x,y+.033+i*.068,z,.4,.065,.26,palette[i])}
 const can=(x,y,z)=>add('탄산 캔',x,y+.125,z,.143,.24,.143,pickColor())
 if(index===0){
  add('소파',-1.45,.414,-2.25,2.54,.82,1,0xc09369)
  for(let i=0;i<3;i++)add('쿠션',-2.2+i*.69,1.04,-2.12,.52,.42,.28,palette[i])
  add('식탁',-.38,.39,.38,2.25,.78,1.18,oak)
  add('키친타월',-.55,1.04,.4,.32,.51,.32,cream)
  add('컵',.26,.89,.57,.185,.21,.185,0x43898b);books(-1,.785,.23)
  add('TV 장',2.2,.32,-2,2.32,.64,.56,oak)
  add('TV',2.2,1.28,-2,2.08,1.25,.16,dark)
  add('의자',-1.98,.26,.32,.54,.52,.54,0x399a9e)
  for(let j=0;j<4;j++)can(1.41+j*.29,.65,-1.84)
  plant(-3.62,-1.92);plant(3.67,-1.2)
 }else if(index===1){
  add('자판기',-1.55,.96,.18,1,1.92,.62,0xd84643)
  add('벤치',1.33,.31,-.54,2.62,.62,.61,oak)
  add('휴지통',3.1,.52,.25,.66,1.04,.66,0x30665b)
  for(let i=0;i<6;i++)can(.52+i*.31,.63,-.54)
  for(const x of [-3.75,3.75])for(const z of [-4,-.85,2.66])add('나무',x,1.62,z,1.98,3.24,1.98,0xffa0b2)
  for(let i=-1;i<=1;i++){
   add('가판대',i*2.3,.55,-3.99,2.16,1.1,1.1,palette[i+1])
   add('간판',i*2.3,1.66,-3.99,2.16,1.1,.24,cream)
  }
 }else if(index===2){
  add('복합기',-1.45,.71,.53,1.03,1.42,1,cream)
  for(const x of [-2.65,.06,2.77])for(const z of [-3.5,-1.37]){
   add('책상',x,.405,z,2.37,.81,1,oak)
   add('모니터',x,1.21,z-.21,1.21,.78,.16,dark)
   add('키보드',x,.86,z+.21,.88,.076,.24,0x374956)
   books(x-.9,.82,z);can(x+.91,.82,z)
   add('의자',x+.3,.31,z+.98,.66,.62,.66,0x2c536d)
  }
  plant(3.9,.33);add('휴지통',1.24,.39,.87,.52,.78,.52,0x6f8394)
 }else{
  add('농구대',0,1.52,-3.55,1.98,3.04,.88,dark)
  add('체육용품함',-1.33,.42,.24,1.25,.84,.75,0x3477c3)
  add('벤치',2.35,.3,-1.06,2.66,.6,.62,oak)
  for(let i=0;i<6;i++){
   add('농구공',.25+i*.48,.23,.42+Math.sin(i)*.31,.44,.44,.44,0xffffff)
   add('테니스공',1.3+i*.36,.72,-1.05,.2,.2,.2,0xc4ee32)
   add('체육 매트',-3.48,.1+i*.21,-2.44,1.9,.2,1.25,palette[i])
  }
 }
 for(const x of [-4,0,4])add('포스터',x,2.1,5.86,1.42,1.83,.1,pickColor()).body.sleep()
 state.start=objects.length
 return state
}
let s,pointer=null
const ray=new T.Raycaster(),mouse=new T.Vector2(),direction=new T.Vector3()
function look(){
 s.cam.rotation.set(s.pitch,s.yaw,0,'YXZ')
 s.cam.updateMatrixWorld()
}
function hit(){
 look()
 ray.setFromCamera(mouse,s.cam)
 const first=ray.intersectObjects(s.scene.children,true).find(h=>h.object.parent?.userData?.target?.group.visible)
 return first?.object.parent.userData.target
}
function note(text){
 $('hint').textContent=text;s.message=s.t+1.6
}
function drop(){
 if(!s?.grab)return
 s.grab.body.wakeUp()
 s.grab=null
}
function toss(obj,velocity=11){
 const d=s.cam.getWorldDirection(direction)
 obj.body.wakeUp()
 obj.body.velocity.set(d.x*velocity,2+d.y*velocity,d.z*velocity)
 obj.body.angularVelocity.set(2,4,1)
 snap(250,.18)
}
function pick(obj){
 if(!obj)return
 if(obj.fixed){
  obj.group.children[0].material.color.setHex(pickColor())
  note(obj.name+' 색을 바꿨어요')
  return
 }
 s.grab=obj
 s.reach=clamp(Math.max(obj.w,obj.h,obj.d)*1.25,1.25,3.6)
 s.message=0
 obj.body.wakeUp()
 snap(870)
}
function blast(){
 drop()
 for(const obj of s.objects)if(!obj.fixed){
  obj.body.wakeUp()
  obj.body.velocity.set(Math.random()*6-3,4+Math.random()*4,Math.random()*6-3)
  obj.body.angularVelocity.set(3,Math.random()*4,1)
 }
 snap(170,.42);note('전부 공중으로!')
}
function split(obj){
 const {group,body,name}=obj
 if(group.children.length<2)return
 drop()
 if(s.source?.obj===obj)s.source=null
 s.hover=null
 s.world.removeBody(body);s.scene.remove(group)
 s.objects.splice(s.objects.indexOf(obj),1)
 if(obj.extra)s.extras.splice(s.extras.indexOf(obj),1)
 group.updateMatrixWorld(true)
 for(const mesh of [...group.children]){
  const position=mesh.getWorldPosition(new T.Vector3())
  const orientation=mesh.getWorldQuaternion(new T.Quaternion())
  const dims=new T.Vector3()
  mesh.geometry.computeBoundingBox()
  mesh.geometry.boundingBox.getSize(dims).multiply(mesh.scale)
  const partName=name==='자판기'&&mesh.geometry===cylinder?'탄산 캔':name==='체육용품함'&&mesh.geometry===sphere?'농구공':name+' 부품'
  const piece=s.add(partName,position.x,position.y,position.z,Math.max(.035,dims.x),Math.max(.035,dims.y),Math.max(.035,dims.z),mesh.material.color.getHex(),false,true)
  for(const old of [...piece.group.children]){old.material.dispose();piece.group.remove(old)}
  if(mesh.userData.base)mesh.material.emissive.copy(mesh.userData.base)
  mesh.position.set(0,0,0);mesh.quaternion.identity()
  piece.group.add(mesh)
  piece.body.quaternion.copy(orientation);piece.group.quaternion.copy(orientation)
  piece.body.velocity.set(Math.random()*4-2,1.5+Math.random()*2,Math.random()*4-2)
  piece.body.angularVelocity.set(1,2,1)
 }
 snap(320,.3);note(name+' 분해 완료 · 조각도 집을 수 있어요')
}
function action(key){
 if(!s)return
 unlock()
 if(key==='boom'){blast();return}
 if(key==='drop'){drop();return}
 const obj=s.grab||hit()
 if(!obj){s.scene.background.setHex(pickColor());return}
 if(obj.fixed){pick(obj);return}
 const {body,name,w,h,d,col,group}=obj
 if(key==='split'){split(obj);return}
 if(key==='hurl'){drop();toss(obj);return}
 if(key==='copy'){
  const p=body.position
  const clone=s.add(name,p.x,p.y+.15,p.z,w,h,d,col,false,true)
  clone.body.position.y+=Math.min(h,.7)
  toss(clone,7)
  note(name+' 복제!');return
 }
 if(name==='조명'){
  s.sky.intensity=s.sky.intensity>1?.24:1.8
  group.children[0].material.emissive.setHex(s.sky.intensity>1?0xffcb77:0)
  group.children[0].userData.base=group.children[0].material.emissive.clone()
 }else if(name==='TV'||name==='모니터'){
  const m=group.children[1].material
  m.map=m.map===texture('퇴근  18:00')?texture('휴가  365일'):texture('퇴근  18:00')
  m.emissive.setHex(pickColor());m.emissiveIntensity=.23;group.children[1].userData.base=m.emissive.clone()
 }else if(actions[name]){
  const spec={
   '캔 쏟기':['탄산 캔',.14,.24,.14],
   '공 쏟기':['농구공',.37,.37,.37,0xffffff],
   '연속 출력':['보고서',.32,.04,.43,cream],
   '종이 쏟기':['보고서',.32,.04,.43,cream],
   '사과 비':['사과',.23,.23,.23,0xf64e36],
   '휴지 폭주':['키친타월',.24,.36,.24,cream]
  }[actions[name]]
  s.source={obj,spec,remaining:24,delay:0}
  note(actions[name]+'!')
 }else{
  group.children.forEach(mesh=>mesh.material.color.setHex(pickColor()))
  note(name+' 색을 바꿨어요')
 }
 snap(530,.13)
}
function update(dt){
 const {cam,world,grab,source}=s
 s.t+=dt
 const f=Number(keys.has('KeyW'))-Number(keys.has('KeyS'))
 const right=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
 s.yaw+=dt*1.9*(Number(keys.has('ArrowLeft'))-Number(keys.has('ArrowRight')))
 s.pitch=clamp(s.pitch+dt*1.5*(Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown'))),-1.46,1.46)
 const len=dt*(keys.has('ShiftLeft')?5.2:2.7)/Math.max(1,Math.hypot(f,right))
 cam.position.x=clamp(cam.position.x+len*(right*Math.cos(s.yaw)-f*Math.sin(s.yaw)),-5.67,5.67)
 cam.position.z=clamp(cam.position.z-len*(f*Math.cos(s.yaw)+right*Math.sin(s.yaw)),-5.67,5.67)
 s.player.position.set(cam.position.x,.91,cam.position.z)
 s.player.aabbNeedsUpdate=true
 look()
 if(grab){
  const b=grab.body,p=cam.getWorldDirection(direction).multiplyScalar(s.reach).add(cam.position)
  b.wakeUp()
  b.velocity.set(clamp((p.x-b.position.x)*10,-12,12),clamp((p.y-b.position.y)*10+.16,-12,12),clamp((p.z-b.position.z)*10,-12,12))
  b.angularVelocity.scale(.78,b.angularVelocity)
 }
 if(source){
  source.delay-=dt
  if(source.delay<=0){
   const {obj,spec}=source
   const p=obj.body.position
   const [kind,w,h,d,c]=spec
   const o=s.add(kind,p.x+Math.random()*.4-.2,Math.min(4.5,p.y+obj.h*.5+.3),p.z,w,h,d,c||pickColor(),false,true)
   o.body.velocity.set(Math.random()*7-3.5,3+Math.random()*2,Math.random()*7-3.5)
   o.body.angularVelocity.set(3,4,5)
   source.delay=.074
   if(--source.remaining===0)s.source=null
   snap(700+Math.random()*1100,.05)
  }
 }
 s.clock+=dt
 if(s.clock>=1/60){
  s.clock-=1/60;world.step(1/60)
  for(const o of s.objects){
   const b=o.body
   if(o.fixed)continue
   if(b.position.y< -1||b.position.y>6||Math.abs(b.position.x)>6.5||Math.abs(b.position.z)>6.5){
    b.position.set(0,3,0);b.velocity.setZero()
   }
   o.group.position.copy(b.position);o.group.quaternion.copy(b.quaternion)
  }
 }
}
function render(){
 s.cam.aspect=innerWidth/innerHeight
 s.cam.fov=innerWidth<innerHeight?82:64
 s.cam.updateProjectionMatrix()
 look()
 s.scene.updateMatrixWorld()
 const current=s.grab||hit()
 if(s.hover!==current){
  if(s.hover)for(const part of s.hover.group.children)part.material.emissive.copy(part.userData.base)
  s.hover=current
  if(current)for(const part of current.group.children){
   part.userData.base=part.material.emissive.clone()
   if(!current.fixed)part.material.emissive.add(new T.Color(0x41331c))
  }
 }
 const fixed=current?.fixed
 $('use').textContent=actions[current?.name]||'색 바꾸기'
 $('copy').disabled=$('hurl').disabled=!current||fixed
 $('split').disabled=!current||fixed||current.group.children.length<2
 $('drop').disabled=!s.grab
 if(s.t>=(s.message||0)){
  $('hint').textContent=s.grab?s.grab.name+' 들고 있어요 · 드래그로 조준':current?current.name+(fixed?' · 눌러서 칠하기':' · 클릭해서 집기'):'하늘 · 눌러서 칠하기'
 }
 renderer.render(s.scene,s.cam)
}
function locate(e){mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)}
function down(e){
 unlock();locate(e)
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:s.yaw,pitch:s.pitch,moved:false}
 e.target.setPointerCapture(e.pointerId)
}
function move(e){
 locate(e)
 if(pointer?.id!==e.pointerId)return
 const x=e.clientX-pointer.x,y=e.clientY-pointer.y
 if(Math.hypot(x,y)>5)pointer.moved=true
 if(pointer.moved){
  s.yaw=pointer.yaw-x*.005;s.pitch=clamp(pointer.pitch-y*.005,-1.46,1.46)
  mouse.set(0,0)
 }
}
function up(e){
 if(pointer?.id!==e.pointerId)return
 if(!pointer.moved&&e.type==='pointerup'){
  locate(e)
  if(e.button===2)action('hurl')
  else if(s.grab)drop()
  else{const obj=hit();if(obj)pick(obj);else s.scene.background.setHex(pickColor())}
 }
 pointer=null
}
function blur(){keys.clear();pointer=null}
function select(index){
 blur();drop();s=spaces[index]??=create(index)
 updateSound(0,0)
 mouse.set(0,0);look()
 note('물건 클릭 · 드래그로 시점 이동 · WASD로 걷기')
 render()
}
function reset(){
 const i=s.index
 s.scene.traverse(m=>{
  if(m.isMesh){if(m.material.emissiveMap)m.material.emissiveMap.dispose();m.material.dispose()}
  if(m.isLight)m.shadow?.dispose()
 })
 spaces[i]=null;select(i)
}
function key(e){
 keys.add(e.code)
 if(e.repeat)return
 const act={KeyE:'use',KeyX:'split',KeyC:'copy',KeyQ:'hurl',KeyR:'drop',KeyB:'boom'}[e.code]
 if(act)action(act)
 if(e.code==='Space'){
  e.preventDefault();mouse.set(0,0)
  if(s.grab)action('hurl');else pick(hit())
 }
}
function state(){
 return {mode:'free',map:names[s.index],position:s.cam.position,yaw:s.yaw,pitch:s.pitch,held:s.grab?.name,focus:s.hover?.name,objects:s.objects.length,extra:s.extras.length,items:s.objects.filter(o=>!o.fixed).map(o=>[o.name,...o.group.position.toArray().map(v=>+v.toFixed(2))]),axes:'+x right, +y up, -z forward at yaw 0'}
}
for(const btn of document.querySelectorAll('#tools button'))btn.onclick=()=>action(btn.id)
for(const btn of document.querySelectorAll('#pad button')){
 btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);keys.add(btn.dataset.key)}
 btn.onlostpointercapture=()=>keys.delete(btn.dataset.key)
}
export const free={select,update,render,reset,key,down,move,up,blur,state,keyUp:e=>keys.delete(e.code),wheel:e=>{s.reach=clamp(s.reach-e.deltaY*.003,.85,5)}}


