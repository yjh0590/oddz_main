import * as T from './vendor/three.module.min.js'
import * as C from './vendor/cannon-es.js'
import {locations,makeItems,configs,device} from './maps.js'
import {bg,renderer,fan,rotor,paperStrip,paper,grain,sheetGeo} from './room.js'
import {effects,crack,foodEffects,paperRun} from './effects.js'
import {unlock,snap,chime,updateSound} from './audio.js'

const $=id=>document.getElementById(id)
const clamp=T.MathUtils.clamp
const keys=new Set(),spaces=[]
const palette=[0xef5855,0x369e98,0xffba41,0x508edd,0xff9bab,0x9066d5]
const dark=0x27303c,cream=0xf9edda,oak=0xb47a49
const pickColor=()=>palette[Math.floor(Math.random()*palette.length)]
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,24,16),cylinder=new T.CylinderGeometry(.5,.5,1,32)
const textures=new Map()
const flapGeo=new T.PlaneGeometry(1,1,20,8)
for(let i=0;i<flapGeo.attributes.position.count;i++){
 const u=flapGeo.attributes.uv.getX(i),v=flapGeo.attributes.uv.getY(i)
 flapGeo.attributes.position.setXYZ(i,u-.5,(v-.5)*(.99-.16*u)-.09*u*u,.25*Math.sin(u*3.7)+.07*Math.sin(v*4)*u)
}
flapGeo.computeVertexNormals()
const softBox=new T.BoxGeometry(1,1,1,10,10,10)
const point=new T.Vector3(),inner=new T.Vector3()
for(let i=0;i<softBox.attributes.position.count;i++){
 point.fromBufferAttribute(softBox.attributes.position,i)
 inner.copy(point).clampScalar(-.31,.31)
 point.sub(inner).normalize().multiplyScalar(.19).add(inner)
 softBox.attributes.position.setXYZ(i,point.x,point.y,point.z)
}
softBox.computeVertexNormals()
const lip=new T.TorusGeometry(.43,.038,10,48)
const sheet=new T.PlaneGeometry(1,1,8,12)
sheet.rotateX(-Math.PI/2)
for(let i=0;i<sheet.attributes.position.count;i++){
 const {position:a}=sheet.attributes
 a.setY(i,Math.sin(a.getZ(i)*6+a.getX(i)*2)*1.55+a.getX(i)**2*2)
}
sheet.computeVertexNormals()
function texture(label){
 if(textures.has(label))return textures.get(label)
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256
 const g=canvas.getContext('2d')
 if(label==='linen'){
  g.fillStyle='#cfbea9';g.fillRect(0,0,512,256)
  for(let y=0;y<256;y+=2)for(let x=0;x<512;x+=2){
   g.fillStyle='rgba(65,39,28,'+Math.random()*.34+')'
   g.fillRect(x+(y%4)*.5,y,1.6,.9)
  }
 }else if(label==='paper'||label==='report'){
  g.fillStyle='#fffdf4';g.fillRect(0,0,512,256)
  g.fillStyle='#bbaf95'
  if(label==='paper'){
   for(let i=0;i<512;i+=12)for(let j=0;j<256;j+=9)g.fillRect(i,j,1.6,1.4)
   for(let i=0;i<512;i+=9)g.fillRect(i,128,5,1)
  }else{
   g.fillStyle='#315572';g.fillRect(44,27,190,14)
   for(let j=56;j<230;j+=12)g.fillRect(44,j,240+Math.random()*175,3)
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
 textures.set(label,map);return map
}
function part(group,geo,x,y,z,w,h,d,color,label){
 const mat=new T.MeshStandardMaterial({color,roughness:.66,map:label?texture(label):null})
 const mesh=new T.Mesh(geo,mat)
 mesh.scale.set(w,h,d);mesh.position.set(x,y,z)
 mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 return mesh
}
function film(o){
 const {w,h,d,group}=o
 const width=w*.96,height=h*.91
 const cover=part(group,cube,0,0,d/2+.025,width,height,.004,0xaddef7)
 const flap=part(group,new T.PlaneGeometry(1,1,28,8),0,0,d/2+.028,1,1,1,0xbcefff)
 flap.userData.film=true
 const tab=part(group,softBox,0,h*.34,d/2+.046,w*.14,h*.15,.018,0xffae28)
 for(const m of [cover,flap]){
  m.castShadow=false
  Object.assign(m.material,{transparent:true,opacity:m===cover?.095:.52,roughness:.12,side:T.DoubleSide,depthWrite:false})
 }
 o.peel=0
 o.peelTo=value=>{
  o.peel=value
  cover.scale.x=width*(1-value);cover.position.x=-value*width/2
  const edge=width*(.5-value)
  tab.position.x=edge-width*.088
  flap.visible=value>0
  const {position,uv}=flap.geometry.attributes
  for(let i=0;i<position.count;i++){
   const u=uv.getX(i),v=uv.getY(i),length=value*width
   const a=Math.PI*(1-Math.exp(-u*length*8))
   const x=edge+Math.sin(a)*.055+u*length*.47
   const y=(v-.5)*height-u*u*length*.19
   position.setXYZ(i,x,y,.07*(1-Math.cos(a))+length*u*(.48+.04*Math.sin(v*8+u*6)))
  }
  position.needsUpdate=true;flap.geometry.computeVertexNormals()
  flap.geometry.computeBoundingSphere()
 }
 o.peelTo(0)
 o.stripFilm=()=>{
  for(const m of [cover,flap,tab]){group.remove(m);m.material.dispose()}
  flap.geometry.dispose();o.peel=1;o.peelTo=null;o.stripFilm=null
 }
}
const streams=[
 [[.14,.24,.14],[.153,.019,.153],[.17,.17,.17]],
 [[.32,.018,.43],[.19,.012,.19],[.38,.11,.4]],
 [[.37,.37,.37],[.19,.19,.19],[.86,.86,.055]]
]
const models=new Map(),devices=new Map()
function streamModels(index){
 if(models.has(configs[index].items[0]))return
 const items=makeItems(index)
 const template=device(index,new T.Group(),items)
 template.position.set(0,0,0);template.rotation.set(0,0,0)
 const bounds=new T.Box3().setFromObject(template)
 devices.set(machines[index+1],{template,size:bounds.getSize(new T.Vector3()),center:bounds.getCenter(new T.Vector3())})
 items.forEach(({geometry,material},k)=>{
  geometry.computeBoundingBox()
  const size=geometry.boundingBox.getSize(new T.Vector3())
  models.set(configs[index].items[k],{geometry,material,size})
 })
}
function model(name,w,h,d,col){
 const g=new T.Group()
 const box=(...p)=>part(g,cube,...p)
 const sign=(label,y=0)=>box(0,y,d/2+.012,w*.85,h*.24,.02,0xffffff,label)
 if(name==='휴지심'){
  part(g,cylinder,0,0,0,w,h,d,col)
  for(const sign of [-1,1])part(g,cylinder,0,h*.5*sign,0,w*.85,.002,d*.85,0x50311f)
 }else if(models.has(name)&&!['탄산 캔','보고서','농구공'].includes(name)){
  const {geometry,material,size}=models.get(name)
  const m=new T.Mesh(geometry,material.clone())
  if(['왕사탕','포스트잇','훌라후프'].includes(name))m.material.color.setHex(col)
  m.scale.set(w/size.x,h/size.y,d/size.z)
  m.castShadow=m.receiveShadow=true;g.add(m)
 }else if(name==='보호필름'){
  const m=part(g,sheet,0,0,0,w,h,d,col)
  Object.assign(m.material,{transparent:true,opacity:.53,side:T.DoubleSide,roughness:.12})
 }else if(name==='휴지'||name==='보고서'){
  const m=part(g,sheet,0,0,0,w,h,d,0xffffff,name==='휴지'?'paper':'report')
  m.material.side=T.DoubleSide
 }else if(name==='책'){
  box(0,0,0,w*.98,h*.8,d*.93,0xebe2ca)
  for(const side of [-1,1])box(0,side*h*.442,0,w,h*.116,d,col)
  part(g,softBox,0,0,d*.48,w,h,d*.086,col)
  for(const x of [-.155,.155])box(x,0,d*.527,.007,h*.76,.001,0xe4cc8b)
  box(-.04,0,d*.527,.11,h*.135,.001,0xe4cc8b)
 }else if(name==='TV 장'){
  box(0,0,0,w,h,d,oak)
  for(let i=-1;i<=1;i++){
   box(i*w/3,0,d/2,w/3-.012,h*.85,.018,0x56351e)
   for(let j=0;j<8;j++)box(i*w/3,(j-3.5)*.065,d/2+.016,w/3-.018,.045,.02,0xaa7040).material.map=grain
  }
 }else if(name==='쿠션'){
  const pillow=part(g,softBox,0,0,0,w,h,d,col,'linen')
  pillow.rotation.z=col===0xb7703d?-.19:.105
  pillow.rotation.x=-.14
  pillow.material.bumpMap=pillow.material.map;pillow.material.bumpScale=.003
 }else if(name==='풍선'){
  part(g,sphere,0,0,0,w,h,d,col).material.roughness=.2
  part(g,cylinder,0,-h*.5,0,.04,.055,.04,col)
 }else if(name==='조리대'){
  part(g,softBox,0,h/2-.048,0,w,.096,d,0xd7aa73)
  box(0,-.04,0,w-.06,h-.09,d-.07,0x366761)
  for(const y of [.12,-.17]){
   part(g,softBox,0,y,d/2-.025,w-.11,.25,.039,0x51837c)
   box(0,y,d/2,.26,.024,.025,0xedbd73)
  }
 }else if(name==='계란'){
  part(g,sphere,0,-.012,0,w,h*.87,d,col)
  part(g,sphere,0,.023,0,w*.91,h*.77,d*.91,col)
 }else if(name==='케첩'||name==='생크림'){
  const red=name==='케첩',tint=red?0xd42518:0x398ab3
  part(g,red?softBox:cylinder,0,-.045,0,w,h*.77,d,tint).material.roughness=.23
  part(g,sphere,0,h*.24,0,w*.96,.107,d*.96,tint)
  part(g,cylinder,0,h*.335,0,w*.61,.054,d*.61,red?0xffcd51:cream)
  part(g,cylinder,0,h*.433,0,w*.225,.071,d*.225,cream)
  part(g,sphere,0,-.029,d*.46,w*.86,h*.46,.024,0xfff4d4)
  part(g,sphere,0,-.03,d*.53,w*.53,h*.19,.021,red?0xe13721:0xffffff)
  if(red)part(g,softBox,0,.009,d*.58,.045,.014,.013,0x3f7e38)
  else for(const y of [-.18,.1])part(g,cylinder,0,y,0,w*1.02,.021,d*1.02,0xf3e9cc)
 }else if(name==='접시'){
  part(g,cylinder,0,0,0,w,h*.55,d,0xfff6e4)
  part(g,lip,0,h*.33,0,w,h*2,d,0x46839a).rotation.x=Math.PI/2
 }else if(name==='싱크대'){
  box(0,-.077,0,w,h-.154,d,0x466e68)
  for(const x of [-.41,.41]){
   box(x,-.07,d/2,.78,.67,.024,0x60897e)
   box(x,.16,d/2+.025,.24,.028,.04,0xe5ba72)
   box(x,h/2-.072,0,.18,.15,d,cream)
  }
  for(const side of [-1,1]){
   box(side*.69,h/2-.07,0,.32,.15,d,cream)
   box(0,h/2-.07,side*.38,1.1,.15,.18,cream)
  }
  box(0,h/2-.15,0,1.04,.02,.66,0x698087)
 }else if(name==='수도꼭지'){
  const metal=0xa4b6c0
  part(g,cylinder,0,0,-.16,.075,h,.075,metal)
  part(g,softBox,0,h/2,0,.085,.085,.39,metal)
  part(g,cylinder,0,h/2-.04,.16,.095,.14,.095,metal)
  box(.08,0,-.16,.2,.04,.04,0x527d98)
 }else if(name==='세제'){
  part(g,softBox,0,-.035,0,w,h*.79,d,0x14ad99)
  part(g,cylinder,0,.137,0,.08,.09,.08,cream)
  box(-.055,.19,0,.17,.035,.04,cream)
  box(0,-.035,d/2,.138,.095,.006,0xffffff,'SOAP')
 }else if(name==='키보드'){
  box(0,-.014,0,w,h*.58,d,dark)
  for(let row=0;row<4;row++)for(let k=0;k<14;k++)
   box((k-6.5)*.061,.018,(row-1.5)*.056,.054,.03,.05,k===0?0xdf8b51:0xcbd4cf)
 }else if(name.includes('공')||name==='사탕'||name==='사과'){
  part(g,sphere,0,0,0,w,h,d,col,name==='농구공'?'ball':null)
 }else if(['책상','식탁','벤치','의자'].includes(name)){
  box(0,h/2-.055,0,w,.11,d,col)
  for(const x of [-1,1])for(const z of [-1,1])box(x*(w/2-.08),-.05,z*(d/2-.08),.065,h-.1,.065,dark)
 }else if(name==='소파'){
  part(g,softBox,0,-.092,0,w,.5,d,col,'linen')
  for(const x of [-1,1])part(g,softBox,x*(w/2-.11),.11,0,.24,.58,d,col,'linen')
  for(let i=-1;i<=1;i++){
   part(g,softBox,i*.69,.24,.1,.69,.245,.76,0xe0c9ac,'linen')
   part(g,softBox,i*.69,.36,-.34,.69,.72,.245,0xe1ceb9,'linen').rotation.x=-.17
  }
 }else if(name==='나무'||name==='화분'){
  const tree=name==='나무'
  part(g,cylinder,0,-h*.38,0,w*.56,h*.24,w*.56,tree?0x826550:0xc9b999)
  part(g,cylinder,0,-h*.26,0,w*.53,.012,w*.53,0x493327)
  part(g,cylinder,0,-h*.06,0,w*.045,h*.55,w*.045,0x6f5633)
  for(let n=0;n<32;n++){
   const a=n*2.39996,r=w*(.14+.17*Math.sin(n*.54)**2)
   const y=h*(.01+.39*n/32)
   const leaf=part(g,sphere,Math.cos(a)*r,y,Math.sin(a)*r,w*.66,h*(tree?.095:.033),w*.244,
    tree?[0xe88291,0xffc7d4,0xeab1c9,0x77974d][n%4]:[0x577433,0x738338,0x314a28,0x49622b][n%4])
   leaf.rotation.set(.23,-a,.24+.46*Math.cos(a),'YXZ')
  }
 }else if(devices.has(name)){
  const {template,size,center}=devices.get(name)
  const factor=new T.Vector3(w,h,d).divide(size)
  for(const item of template.children){
   const m=item.clone()
   m.position.sub(center).multiply(factor);m.scale.multiply(factor)
   m.material=item.material.isMeshBasicMaterial?new T.MeshStandardMaterial({map:item.material.map}):item.material.clone()
   g.add(m)
  }
 }else if(name==='TV'||name==='모니터'){
  box(0,0,0,w,h,d,dark)
  const display=box(0,0,d/2,w*.96,h*.91,.02,0xffffff,name==='TV'?null:'퇴근  18:00')
  if(name==='TV'){
   display.material.map=bg
   display.material.color.setHex(0x48535b)
   display.material.roughness=.17
  }
 }else if(name==='농구대'){
  box(0,-h*.46,0,w*.65,.2,d,dark)
  box(0,0,-.27,.09,h,.1,dark)
  box(0,h*.35,-.18,w,h*.3,.12,cream)
  part(g,new T.TorusGeometry(.245,.025,10,36),0,h*.26,.14,1,1,1,0xd94a24).rotation.x=Math.PI/2
 }else if(name==='키친타월'||name==='탄산 캔'||name==='컵'||name==='휴지통'){
  const shell=part(g,cylinder,0,0,0,w,h,d,col)
  if(name==='키친타월'){shell.material.dispose();shell.material=paper.clone()}
  if(name==='탄산 캔'&&models.has(name))shell.material.map=models.get(name).material.map
  const can=name==='탄산 캔',r=name==='키친타월'?.27:can?.96:.82
  part(g,cylinder,0,h/2,0,w*r,name==='키친타월'?.105:.01,d*r,can?0xcbd3da:name==='키친타월'?0x98613c:dark)
  if(name==='컵'){
   shell.material.roughness=.18
   part(g,lip,0,h*.51,0,w*1.075,d*1.075,.095,0xe5d1a6).rotation.x=Math.PI/2
  }
  if(name==='키친타월'){
   const end=new T.Mesh(flapGeo,paper.clone())
   end.scale.set(.21,h,.21);end.position.set(w*.61,0,d*.37)
   end.castShadow=end.receiveShadow=true
   end.userData.end=true;g.add(end)
  }
  if(can){
   for(const side of [-1,1])part(g,cylinder,0,h*.43*side,0,w*1.01,.013,d*1.01,cream)
   part(g,sphere,0,0,d*.46,w*.72,h*.44,.018,cream)
   part(g,lip,0,h/2+.007,0,.04,.07,.04,dark).rotation.x=Math.PI/2
  }
  if(name==='컵')part(g,lip,w*.52,0,0,.146,.163,.32,col)
 }else if(name==='조명'){
  part(g,cylinder,0,0,0,w,h,d,cream).material.emissive.setHex(0xffcb77)
 }else{
  box(0,0,0,w,h,d,col)
  if(name==='간판'||name==='포스터'||name==='칠판')sign(['오늘만 공짜','쉬는 시간','자율 학습'][['간판','포스터','칠판'].indexOf(name)])
 }
 return g
}

const dispenser=o=>o?.name==='케첩'||o?.name==='생크림'
const actions={'선풍기':'풍량 바꾸기','조리대':'계란 채우기','싱크대':'물 빼기','계란':'계란 깨기','케첩':'케첩 짜기','생크림':'크림 짜기','농구공':'강하게 튕기기','테니스공':'높이 튕기기','체육 매트':'주변 공 띄우기','창문':'유리 두드리기','쿠션':'깃털 터뜨리기','탄산 캔':'탄산 뿜기','접시':'접시 깨기','컵':'컵 깨기','키보드':'키캡 날리기','책상':'싹 쓸기','식탁':'싹 쓸기','보고서':'갈기갈기 찢기','수도꼭지':'물 틀기','세제':'거품 짜기','풍선':'풍선 터뜨리기','책':'책장 날리기','키친타월':'휴지 폭주','자판기':'캔 쏟기','체육용품함':'공 쏟기','농구대':'공 쏟기','복합기':'연속 출력','TV':'화면 전환','모니터':'화면 전환','조명':'조명 전환','나무':'사과 비','화분':'사과 비','휴지통':'종이 쏟기'}
const names=['집','길거리','회사','학교']
function create(index){
 if(index)streamModels(index-1)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.035,55)
 scene.background=new T.Color(0x9acfed)
 const world=new C.World({gravity:new C.Vec3(0,-9.81,0),allowSleep:true})
 world.broadphase=new C.SAPBroadphase(world)
 world.defaultContactMaterial.friction=.42;world.defaultContactMaterial.restitution=.24
 const sun=new T.DirectionalLight(index===0?0xffdb9a:0xffefd6,index===0?3.1:2.3)
 sun.position.set(3.5,5,-5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:25})
 sun.shadow.normalBias=.015
 const fill=new T.DirectionalLight(0xffecd9,.86)
 fill.position.set(-4,3,5);scene.add(fill)
 const sky=new T.HemisphereLight(0xfff9e9,0xc4b7af,1.27)
 scene.add(sun,sky)
 const objects=[],extras=[]
 const state={scene,cam,world,objects,extras,index,sky,grab:null,yaw:0,pitch:-.2,reach:2.1,t:0,clock:0,hover:null}
 const player=new C.Body({type:C.Body.KINEMATIC,position:new C.Vec3(0,.91,4.25),shape:new C.Box(new C.Vec3(.24,.87,.24))})
 state.selected=0;state.fan=1;state.windSpeed=1;state.produced=0
 state.blow=p=>{
  if(index)return 0
  const dx=p.x+.08,dz=p.z+1.45,along=.26*dx+.966*dz
  if(along<0||along>6)return 0
  const offset=dx*.966-dz*.26
  return state.windSpeed*Math.max(0,1-along*.14)*Math.exp(-(offset*offset+(p.y-1.21)**2*.55)/(1+along*.32))
 }
 state.fx=effects(scene,sheetGeo,paper);state.windows=[];state.queue=new Map()
 state.wind=p=>{
  let force=0
  for(const o of state.windows)if(o.open){
   const dx=p.x-o.body.position.x
   force+=Math.exp(-dx*dx/5)*Math.max(.1,1-(p.z+5.9)*.067)
  }
  return force
 }
 state.player=player;world.addBody(player)
 cam.position.set(0,1.62,index||innerWidth<innerHeight?4.25:2.18)
 player.position.z=cam.position.z
 let lastHit=0
 function add(name,x,y,z,w,h,d,col,fixed=false,extra=false){
  const group=model(name,w,h,d,col)
  group.position.set(x,y,z);scene.add(group)
  if(fixed)group.children[0].castShadow=false
  if(name==='식탁'||name==='책상'||name==='벤치'||name==='TV 장'){
   const m=group.children[0].material
   m.map=grain;m.bumpMap=grain;m.bumpScale=.002;m.roughness=.43;m.color.setHex(0xb7804a)
  }
  const round=name==='왕사탕'||name.includes('공')||name==='사탕'||name==='사과'
  const shape=round?new C.Sphere(w/2):new C.Box(new C.Vec3(w/2,h/2,d/2))
  const body=new C.Body({mass:fixed?0:clamp(w*h*d*10,.32,8),shape,position:new C.Vec3(x,y,z),angularDamping:.23,linearDamping:.09})
  if(round){
   const material=new C.Material()
   body.material=material
   if(name==='농구공'||name==='테니스공'){
    body.material=state[name]??=material
    if(body.material===material)world.addContactMaterial(new C.ContactMaterial(material,state.floorMaterial,{friction:.34,restitution:name==='농구공'?.77:.87}))
   }
  }
  if(name==='휴지'||name==='보고서'){body.linearDamping=.51;body.angularDamping=.69}
  const obj={group,body,name,w,h,d,col,fixed,extra}
  if(name==='TV'||name==='모니터')film(obj)
  group.userData.target=obj;body.item=obj
  objects.push(obj);world.addBody(body)
  body.addEventListener('collide',e=>{
   const speed=Math.abs(e.contact.getImpactVelocityAlongNormal())
   if(e.body.item?.name==='계란'&&name!=='계란')return
   if(name==='계란'&&state.grab!==obj&&speed>2.1&&e.body.item){
    const c=e.contact,other=c.bi===body?c.rj:c.ri
    const normal=new T.Vector3().copy(c.ni).multiplyScalar(c.bi===body?-1:1)
    state.queue.set(obj,{speed,surface:e.body.item,normal,at:new T.Vector3().copy(e.body.position).add(other)})
   }
   if(speed>3.2&&['창문','접시','컵','TV','모니터','풍선','키보드'].includes(name)){
    const r=e.contact.bi===body?e.contact.ri:e.contact.rj
    if(!state.queue.has(obj)||speed>state.queue.get(obj).speed)
     state.queue.set(obj,{speed,at:new T.Vector3(r.x,r.y,r.z)})
   }
   if(state.t-lastHit>.065&&Math.abs(e.contact.getImpactVelocityAlongNormal())>2.7){
    lastHit=state.t;snap(round?185:440+Math.random()*230,.096)
   }
  })
  if(extra){
   extras.push(obj)
   if(extras.length>100){
    const old=extras.splice(extras.findIndex(v=>v!==state.grab&&v!==state.rush?.obj&&v!==state.source?.obj),1)[0]
    world.removeBody(old.body);scene.remove(old.group);objects.splice(objects.indexOf(old),1)
    old.stripFilm?.()
    old.group.children.forEach(m=>m.material.dispose())
   }
  }
  return obj
 }
 state.add=add
 const floor=add('바닥',0,-.15,0,12,.3,12,index===1?0x989b9f:index===2?0x858d9b:0xdca86f,true)
 state.floorMaterial=floor.body.material=new C.Material()
 for(const side of [-1,1]){
  add('벽',side*6.12,2.58,0,.24,5.16,12,index===3?0x5f9b8a:cream,true)
  add('벽',0,2.58,side*6.12,12,5.16,.24,index===1?0xecc497:index===2?0xa1b8c7:0xebe1ca,true)
 }
 add('천장',0,5.2,0,12,.25,12,cream,true).group.visible=index!==1
 for(const x of [-3,0,3]){
  if(index!==1)add('조명',x,3.92,-.9,.8,.13,.8,cream).body.sleep()
  if(index!==1){
   const pane=add('창문',x,2.32,-5.93,2.92,3.85,.1,0x9bd1e3,true)
   state.windows.push(pane)
   const glass=part(pane.group,cube,0,0,.056,2.92,3.85,.012,0xa3daff)
   Object.assign(glass.material,{transparent:true,opacity:.26,roughness:.1,depthWrite:false})
   glass.castShadow=false
   for(const side of [-1,1])add('창틀',x+side*1.49,2.32,-5.83,.045,3.88,.08,0x70523a,true).group.visible=false
   add('창턱',x,.34,-5.83,2.98,.075,.2,0x735338,true)
  }
 }
 const plant=(x,z)=>add('화분',x,.68,z,.66,1.36,.66,0x327852)
 const books=(x,y,z)=>{for(let i=0;i<4;i++)add('책',x,y+.033+i*.068,z,.4,.065,.26,[0x5d3731,0x94723e,0x1f4644,0x73452d][i])}
 const can=(x,y,z)=>add('탄산 캔',x,y+.125,z,.143,.24,.143,pickColor())
 if(index===0){
  if(innerWidth<innerHeight)state.yaw=-.145
  state.paper=paperRun(state,paperStrip)
  const stand=add('선풍기',-.08,.79,-1.45,.72,1.58,.58,cream,true)
  stand.group.children[0].material.visible=false
  const head=fan.clone(true)
  head.traverse(m=>{if(m.material)m.material=m.material.clone()})
  head.position.set(-.08,1.21,-1.45);head.scale.setScalar(1.85)
  head.rotation.set(-.12,.26,0,'YXZ')
  state.rotor=head.children[fan.children.indexOf(rotor)]
  scene.add(head)
  const base=new T.Group();scene.add(base)
  part(base,cylinder,-.08,.566,-1.45,.052,1.13,.052,cream)
  part(base,cylinder,-.08,.034,-1.45,.635,.068,.635,cream)
  state.food=foodEffects(scene)
  add('조리대',1.31,.36,1.56,1.15,.72,.67,oak,true)
  add('케첩',1.01,.965,1.56,.192,.48,.18,0xd42518)
  add('생크림',1.265,.965,1.56,.183,.48,.183,0x398ab3)
  state.refill=()=>{
   let added=0
   for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    const x=1.505+i*.194,z=1.49+j*.195
    if(objects.some(o=>!o.fixed&&Math.abs(o.body.position.x-x)<.16&&Math.abs(o.body.position.z-z)<.16&&Math.abs(o.body.position.y-.838)<.2))continue
    add('계란',x,.838,z,.164,.226,.164,j?0xeab47f:0xffe0b6,false,!!state.start)
    added++
   }
   return added
  }
  state.refill()
  add('싱크대',2.65,.48,.5,1.7,.96,.94,0x466e68,true)
  add('수도꼭지',2.65,1.15,.34,.24,.38,.4,dark,true)
  add('세제',2.01,1.16,.55,.19,.39,.16,0x16b981,true)
  for(let i=0;i<3;i++)add('접시',.52,.81+i*.056,.04,.365,.054,.365,cream)
  kitchen(state)
  livingRoom(state)
  add('소파',-1.45,.414,-2.25,2.54,.82,1,0xc09369)
  for(let i=0;i<3;i++)add('쿠션',-2.2+i*.69,1.04,-2.12,.53,.55,.35,[0xb7703d,0xffead0,0xa15a2c][i])
  add('식탁',-.38,.39,.38,2.25,.78,1.18,oak)
  add('키친타월',-.55,1.04,.4,.35,.51,.35,cream)
  add('컵',.26,.89,.57,.185,.21,.185,0x43898b);books(-1,.785,.23)
  add('TV 장',2.2,.32,-2,2.32,.64,.56,oak)
  add('TV',2.2,1.28,-2,2.08,1.25,.16,dark)
  add('의자',-1.98,.26,.32,.54,.52,.54,0x399a9e)
  for(let j=0;j<4;j++)can(1.41+j*.29,.65,-1.84)
  plant(-3.62,-1.92);plant(3.67,-1.2)
 }else if(index===1){
  for(let i=0;i<4;i++)add('풍선',.32+i*.45,1.6+i*.12,-1.56,.39,.49,.39,palette[i]).body.sleep()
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
 if(index!==0)for(const x of [-4,0,4])add('포스터',x,2.1,5.86,1.42,1.83,.1,pickColor()).body.sleep()
 environment(state,floor)
 state.start=objects.length
 return state
}
// Fit each photographic plate onto the room shell. The floor samples the lower part of the plate
// independently and receives shadows from the movable props.
function environment(state,floor){
 const {index,objects}=state
 const plate=index?locations[index-1]:bg
 const horizon=[.563,.537,.442,.435][index]
 const inset=[.18,.02,.015,.035][index]
 function photo(o,x,y,w,h,brightness){
  const m=o.group.children[0].material,view=plate.clone()
  view.repeat.set(w,h);view.offset.set(x,1-y-h)
  view.needsUpdate=true
  m.color.setScalar(.035);m.map=m.emissiveMap=view
  m.emissive.setScalar(brightness);m.roughness=1
 }
 for(const o of objects){
  if(o.name!=='벽')continue
  const {x,z}=o.group.position
  if(z<0)photo(o,inset,0,1-2*inset,horizon,1)
  else if(index===1)photo(o,x>0?.74:0,0,.26,horizon,.86)
  else if(index===2)photo(o,x>0?.06:.41,0,.46,horizon,.8)
  else if(index===3)photo(o,.01,0,.41,horizon,.89)
  else{
   const wall=o.group.children[0].material
   wall.color.setHex(0xc5ab89)
   wall.bumpMap=texture('linen');wall.bumpScale=.002
  }
 }
 for(const pane of state.windows){
  const panel=pane.group.children[0]
  panel.material.visible=false
  const glass=pane.group.children[1]
  glass.material.opacity=.065
 }
 const top=floor.group.children[0]
 const material=top.material
 const view=plate.clone()
 const [left,right]=[[.295,.739],[.21,.79],[.237,.813],[.18,.87]][index]
 view.repeat.set(right-left,1-horizon-.025)
 view.offset.set(left,.01)
 view.needsUpdate=true
 material.map=view;material.emissiveMap=view
 material.color.setScalar(index===0 ? .71 : .61)
 material.emissive.setScalar(.23)
 material.roughness=.68
 material.bumpMap=grain;material.bumpScale=.0014
}
function livingRoom(state){
 const decor=new T.Group()
 state.scene.add(decor)
 const trim=(x,y,z,w,h,d,color)=>part(decor,cube,x,y,z,w,h,d,color)
 trim(0,.08,-5.94,12,.16,.09,0x997453)
 for(const sign of [-1,1])trim(sign*5.94,.08,0,.09,.16,12,0x997453)
 // The parts at the sides of the photograph are furniture, so give the
 // adjoining walls their own paneling and lights instead of stretching them.
 for(const side of [-1,1]){
  const x=5.934*side
  trim(x,.65,0,.085,1.2,12,0x96704c).material.map=grain
  trim(x,1.26,0,.13,.065,12,0x67452e)
  for(let j=-16;j<=16;j++)trim(x-side*.05,.66,j*.36,.023,1.13,.028,0x785139)
  for(const z of [-3.85,2.5]){
   trim(x,2.7,z,.17,1.74,2.36,0x543e2a)
   trim(x-side*.09,2.7,z,.02,1.64,2.26,0xffefdc)
   const art=trim(x-side*.106,2.7,z,.023,1.32,1.95,0xe4d3b8)
   art.material.map=z<0?locations[0]:locations[1]
  }
  for(const z of [-5.45,-.52,4.8]){
   trim(x-side*.11,2.3,z,.19,.36,.12,0x806044)
   const shade=part(decor,cylinder,x-side*.23,2.53,z,.39,.41,.39,0xfce0aa)
   shade.material.emissive.setHex(0xe8a659)
   shade.castShadow=false
  }
 }
 trim(0,2.45,5.945,2.18,4.9,.075,0x784927).material.map=grain
 trim(0,2.45,5.89,.03,4.9,.045,0x432c22)
 for(const side of [-1,1])trim(side*.125,1.43,5.82,.036,.41,.06,0xdcb467)
 trim(0,4.93,-5.57,10.02,.055,.055,0x74543c)
 const drapes=[]
 for(const sign of [-1,1]){
  const geo=new T.PlaneGeometry(1,1,40,22)
  const m=part(decor,geo,sign*4.48,2.49,-5.54,1,1,1,0xffe8c6)
  m.material.side=T.DoubleSide;m.userData.drape=true;m.material.transparent=true;m.material.opacity=.38;m.castShadow=false
  drapes.push(m)
  for(let i=0;i<6;i++)trim(sign*(4.02+i*.18),4.9,-5.54,.043,.125,.064,0xd8ad6a)
 }
 state.drape=()=>{
  const air=state.breeze||0
  if(!air&&state.drapesStill)return
  state.drapesStill=!air
  for(const m of drapes){
   const {position,uv}=m.geometry.attributes
   const side=Math.sign(m.position.x)
   for(let i=0;i<position.count;i++){
    const u=uv.getX(i),v=1-uv.getY(i),wave=Math.sin(5*v-state.t*3+side+u*1.6)
    const fold=Math.cos(10*Math.PI*u)
    position.setXYZ(i,(u-.5)*(.97+.25*v)-side*air*v*v*(.18+.21*wave),
     2.40-v*4.76+v*v*(.034*fold+air*(.18+.15*wave)),
     .079*fold+v*v*air*(.74+.4*wave))
   }
   position.needsUpdate=true;m.geometry.computeVertexNormals()
  }
 }
 state.drape()
}
function kitchen(state){
 const group=new T.Group()
 state.scene.add(group)
 const liquid=(geo,x,y,z,w,h,d,color,opacity)=>{
  const m=part(group,geo,x,y,z,w,h,d,color)
  Object.assign(m.material,{transparent:true,opacity,depthWrite:false,roughness:.09})
  m.castShadow=false;m.visible=false;return m
 }
 const blue=0x60c9e5
 const stream=liquid(cylinder,2.65,1.04,.5,.048,.38,.048,blue,.68)
 const basin=liquid(cube,2.65,.835,.5,1.07,.012,.6,blue,.79)
 const spill=liquid(sphere,2.65,.008,.93,1,.016,1,blue,.54)
 const falls=Array.from({length:19},(_,i)=>liquid(sphere,2.2+i*.05,.48,1.005,.07,1.2,.055,blue,.48))
 const froth=Array.from({length:42},(_,i)=>liquid(sphere,0,0,0,1,1,1,i%3?0xecffff:0xb8e7f2,.74))
 const suds=Array.from({length:86},(_,i)=>liquid(sphere,2.65+Math.sin(i*2.4)*Math.sqrt(i)*.067,1,.5+Math.cos(i*2.4)*Math.sqrt(i)*.045,1,1,1,i%3?0xf5ffff:0xb8eff6,.79))
 state.water=state.spill=state.foam=0
 state.kitchen=dt=>{
  if(state.draining){
   state.water=Math.max(0,state.water-dt*.46)
   state.foam=Math.max(0,state.foam-dt*.58)
   state.spill=Math.max(0,state.spill-dt*1.1)
   if(!state.water&&!state.spill&&!state.foam)state.draining=false
  }
  if(state.tap){
   state.water=Math.min(1,state.water+dt*.37)
   if(state.water===1)state.spill=Math.min(3.1,state.spill+dt*.42)
   if(state.foam)state.foam=Math.min(1,state.foam+dt*.15)
   if(Math.floor(state.t*24)!==Math.floor((state.t-dt)*24)){
    state.fx.burst('water',new T.Vector3(2.65,.92,.5),1,new T.Vector3(0,-2,0))
    if(state.foam)state.fx.burst('bubble',new T.Vector3(2.65,1,.5),1)
   }
  }
  stream.visible=!!state.tap
  stream.scale.x=.049+Math.sin(state.t*39)*.006
  basin.visible=state.water>0;basin.position.y=.835+state.water*.131
  spill.visible=state.spill>0;spill.scale.set(state.spill*2.72,.021,state.spill*2)
  falls.forEach((m,i)=>{
   m.visible=!!state.tap&&state.spill>0
   if(!m.visible)return
   const wave=Math.sin(i*.65+state.t*9)
   m.scale.x=.085+.025*wave
   m.position.z=1.012+.012*wave
   m.rotation.x=-.092-.035*wave
  })
  froth.forEach((m,i)=>{
   m.visible=state.spill>0&&state.foam>0
   if(!m.visible)return
   const angle=i*2.4,radius=.32+.64*(i%7)/7
   const size=(.08+.11*Math.cos(i)**2)*state.foam*Math.min(1,state.spill*3)
   m.position.set(2.65+Math.sin(angle)*radius*state.spill*1.36,.026+size*.14,1+Math.abs(Math.cos(angle))*state.spill*radius)
   m.scale.setScalar(size*(1+.18*Math.sin(i+state.t*3)))
  })
  suds.forEach((m,i)=>{
   m.visible=state.foam>0
   const r=(.08+.13*state.foam)*(.8+.22*Math.sin(i*3+state.t*2))
   m.scale.setScalar(r)
   m.position.y=basin.position.y+state.foam*(1-i/86)*(.26+.14*Math.sin(i))
  })
 }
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
 const first=ray.intersectObjects(s.objects.map(o=>o.group),true).find(h=>h.object.parent?.userData?.target?.group.visible)
 s.point=first?.point
 s.tab=false
 const tv=first?.object.parent.userData.target
 if(tv?.peelTo){
  const p=tv.group.worldToLocal(first.point.clone())
  s.tab=Math.abs(p.x/tv.w-(.412-tv.peel)*.96)<.115&&p.y/tv.h>.21&&p.z>0
 }
 return first?.object.parent.userData.target
}
function note(text){
 $('hint').textContent=text;s.message=s.t+1.6
}
function drop(){
 if(!s?.grab)return
 s.grab.body.wakeUp()
 s.grab=null
 s.lastPaint=null
 s.nextDab=0
}
function toss(obj,velocity=11){
 look()
 ray.setFromCamera(mouse,s.cam)
 const targets=obj.name==='계란'?s.objects.filter(o=>o!==obj&&o.group.visible):s.windows
 const target=ray.intersectObjects(targets.map(o=>o.group),true)[0]
 const v=direction.copy(ray.ray.direction).multiplyScalar(velocity)
 v.y+=2
 if(target){
  const d=direction.copy(target.point).sub(obj.body.position)
  const duration=Math.max(.12,Math.hypot(d.x,d.z)/velocity)
  d.multiplyScalar(1/duration+.05)
  d.y+=4.905*duration
 }
 obj.body.wakeUp()
 obj.body.velocity.copy(v)
 obj.body.angularVelocity.set(2,4,1)
 snap(250,.18)
}
function pick(obj){
 if(!obj)return
 if(obj.name==='창문'){strike(obj,s.point.clone().sub(obj.group.position));return}
 if(obj.fixed&&actions[obj.name]){special(obj);return}
 if(obj.fixed){
  const paint=obj.group.children[0].material
  paint.color.setHex(pickColor())
  if(paint.emissiveMap){
   paint.emissive.copy(paint.color).multiplyScalar(.5)
   obj.group.children[0].userData.base=paint.emissive.clone()
  }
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
 if(obj.broken){
  for(const m of group.children.slice(2)){
   if(m.userData.crack){m.geometry.dispose();m.material.map.dispose()}
   m.material.dispose();group.remove(m)
  }
 }
 drop()
 if(s.source?.obj===obj)s.source=null
 s.hover=null
 s.world.removeBody(body);s.scene.remove(group)
 s.objects.splice(s.objects.indexOf(obj),1)
 if(obj.extra)s.extras.splice(s.extras.indexOf(obj),1)
 group.updateMatrixWorld(true)
 for(const mesh of [...group.children]){
  if(mesh.userData.end){mesh.material.dispose();continue}
  const position=mesh.getWorldPosition(new T.Vector3())
  const orientation=mesh.getWorldQuaternion(new T.Quaternion())
  const dims=new T.Vector3()
  mesh.geometry.computeBoundingBox()
  mesh.geometry.boundingBox.getSize(dims).multiply(mesh.scale)
  const partName=name==='자판기'&&mesh.geometry===models.get('탄산 캔')?.geometry?'탄산 캔':name==='체육용품함'&&mesh.geometry===models.get('농구공')?.geometry?'농구공':name+' 부품'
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
function strike(o,at,speed=0){
 if(o.name==='창문'){
  if(o.open){
   if(speed)return
   o.open=false;o.pieces=null;o.group.children[1].visible=true
   chime(920,.25);note('새 유리를 끼웠어요');return
  }
  if(!o.pieces){
   crack(o,at)
   if(speed<6){note('금이 갔어요 · 한 번 더 쳐 보세요');return}
  }
  const mesh=o.group.children.find(m=>m.userData.crack)
  o.group.remove(mesh)
  mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose()
  o.group.children[1].visible=false;o.open=true
  s.fx.shatter(o);note('창문으로 바람이 들어와요');return
 }
 if(o.name==='TV'||o.name==='모니터'){
  if(o.broken)return
  o.stripFilm?.()
  o.broken=true;crack(o,at)
  const screen=o.group.children[1].material
  screen.map=null;screen.color.setHex(0x101521);screen.emissive.setHex(0)
  o.group.children[1].userData.base=screen.emissive.clone()
  for(let i=0;i<13;i++){
   const line=part(o.group,cube,(Math.random()-.5)*o.w*.89,0,o.d/2+.022,.002+Math.random()*.01,o.h*.91,.002,pickColor())
   line.material.emissive.copy(line.material.color)
  }
  note('화면이 나갔어요');return
 }
 special(o)
}
function removeObject(o){
 if(s.grab===o)drop()
 if(s.hover===o)s.hover=null
 if(s.source?.obj===o)s.source=null
 s.scene.remove(o.group);s.world.removeBody(o.body)
 s.objects.splice(s.objects.indexOf(o),1)
 if(o.extra)s.extras.splice(s.extras.indexOf(o),1)
 o.group.children.forEach(m=>m.material.dispose())
}
function breakEgg(o,surface,at,normal){
 if(!surface||!s.food)return
 s.food.egg(surface,at,normal)
 s.fx.burst('ceramic',at,12,normal)
 snap(3600,.085);snap(390,.23)
 removeObject(o)
}
function paint(o){
 look()
 ray.setFromCamera(mouse,s.cam)
 const h=ray.intersectObjects(s.objects.filter(t=>t!==o&&t.group.visible).map(t=>t.group),true)[0]
 if(!h){s.lastPaint=null;return}
 const target=h.object.parent.userData.target
 const normal=h.face.normal.clone().transformDirection(h.object.matrixWorld)
 if(normal.dot(ray.ray.direction)>0)normal.negate()
 const last=s.lastPaint
 const steps=last?.target===target&&last.kind===o.name?Math.min(42,Math.ceil(last.point.distanceTo(h.point)/.055)):1
 let height=0
 for(let i=1;i<=Math.max(1,steps);i++){
  const p=steps>1?last.point.clone().lerp(h.point,i/steps):h.point
  height=s.food.dab(o.name,target,p,normal)||0
 }
 s.lastPaint={point:h.point,target,kind:o.name}
 s.food.jet(o,h.point.clone().addScaledVector(normal,height))
 if(!s.hiss||s.t>=s.hiss){snap(o.name==='케첩'?440:3600,.15);s.hiss=s.t+.11}
}
function special(o){
 const {name,body,w,d,h}=o,p=o.group.position
 if(name==='선풍기'){setting();return true}
 if(name==='조리대'){
  const n=s.refill()
  note(n?'계란 '+n+'개를 채웠어요':'조리대 오른쪽을 비워 주세요')
  chime(650,.13);return true
 }
 if(name==='싱크대'){
  s.tap=false;s.draining=true
  note('물을 빼고 거품을 헹궈요');snap(280,.48);return true
 }
 if(dispenser(o)){
  if(s.grab!==o)pick(o)
  paint(o);note('누른 채 그리기 · R로 놓기');return true
 }
 if(name==='계란'){
  const floor=s.objects.find(v=>v.name==='바닥')
  const down=new T.Raycaster(p,new T.Vector3(0,-1,0))
  const h=down.intersectObjects(s.objects.filter(v=>v!==o&&v.group.visible).map(v=>v.group),true)[0]
  breakEgg(o,h?.object.parent.userData.target||floor,h?.point||new T.Vector3(p.x,0,p.z),new T.Vector3(0,1,0))
  return true
 }
 if(name==='농구공'||name==='테니스공'||name==='체육 매트'){
  if(s.grab===o)drop()
  for(const ball of s.objects){
   if(ball!==o&&(name!=='체육 매트'||!['농구공','테니스공'].includes(ball.name)))continue
   if(ball.name==='체육 매트')continue
   ball.body.wakeUp()
   ball.body.velocity.set(Math.random()*2-1,ball.name==='농구공'?7.4:8.8,Math.random()*2-1)
   ball.body.angularVelocity.set(4,3,1)
  }
  snap(145,.28);return true
 }
 if(name==='수도꼭지'){s.draining=false;s.tap=!s.tap;note(s.tap?'물이 차올라요 · 세제를 눌러 보세요':'물을 잠갔어요');return true}
 if(name==='세제'){
  s.draining=false;s.foam=Math.min(1,(s.foam||0)+.17)
  s.fx.burst('bubble',new T.Vector3(2.65,1.14,.5),16);snap(1080,.2);return true
 }
 if(name==='책상'||name==='식탁'){
  let n=0
  for(const item of s.objects){
   const q=item.body.position
   if(item.fixed||item===o||Math.abs(q.x-p.x)>w/2+.06||Math.abs(q.z-p.z)>d/2+.08||q.y<p.y+h/2-.05||q.y>p.y+h/2+1)continue
   item.body.wakeUp();item.body.velocity.set((mouse.x<0?-1:1)*(4+Math.random()*3),2+Math.random(),Math.random()*3-1.5)
   item.body.angularVelocity.set(3,4,5);n++
  }
  note(n?n+'개를 쓸어버렸어요':'상 위가 비었어요');snap(420,.22);return true
 }
 if(name==='탄산 캔'){
  o.spray=1.25;chime(1750,.15);snap(5100,.68);return true
 }
 const spec={'쿠션':['down',115],'컵':['ceramic',24],'접시':['ceramic',42],'키보드':['key',62],'보고서':['strip',34],'풍선':['strip',18]}[name]
 if(!spec)return false
 s.fx.burst(spec[0],p,spec[1])
 snap(name==='풍선'?180:2300,.32)
 if(spec[0]==='ceramic')for(let i=0;i<6;i++)chime(900+Math.random()*2600,.23,i*.042)
 removeObject(o);return true
}
function action(key){
 if(!s)return
 unlock()
 if(key==='boom'){blast();return}
 if(key==='use'&&s.rush){
  if(!s.index){setting();return}
  s.kick=1
  for(const o of s.extras){
   const b=o.body
   b.wakeUp()
   if(s.index===1)b.velocity.set(1+Math.random()*4,3+Math.random()*2,Math.random()*4-2)
   if(s.index===2)b.velocity.set(-b.position.z,3,b.position.x)
   if(s.index===3)b.velocity.y=5.5
  }
  snap(210,.36);return
 }
 if(key==='drop'){drop();return}
 const obj=s.grab||hit()
 if(!obj){s.scene.background.setHex(pickColor());return}
 if(obj.name==='창문'){if(key==='use'||key==='split')strike(obj,s.point.clone().sub(obj.group.position),key==='split'?9:0);return}
 if(key==='use'&&special(obj))return
 if(obj.fixed){if(key==='use')pick(obj);return}
 const {body,name,w,h,d,col,group}=obj
 if(key==='split'){
  if(s.rush?.obj===obj)endRush()
  if(['TV','모니터'].includes(name)&&!obj.broken){strike(obj,new T.Vector3(),9);return}
  if(['계란','컵','접시','풍선','쿠션','키보드','보고서'].includes(name)&&special(obj))return
  split(obj);return
 }
 if(obj.broken&&key==='use'){note('화면이 깨졌어요 · X로 분해');return}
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
  m.color.setHex(0xffffff)
  m.map=m.map===texture('퇴근  18:00')?texture('휴가  365일'):texture('퇴근  18:00')
  m.emissive.setHex(pickColor());m.emissiveIntensity=.23;group.children[1].userData.base=m.emissive.clone()
 }else if(actions[name]){
  const spec={
   '캔 쏟기':['탄산 캔',.14,.24,.14],
   '공 쏟기':['농구공',.37,.37,.37,0xffffff],
   '연속 출력':['보고서',.32,.04,.43,cream],
   '종이 쏟기':['보고서',.32,.04,.43,cream],
   '사과 비':['사과',.23,.23,.23,0xf64e36],
   '휴지 폭주':['휴지',.28,.023,.36,0xfffdf6],
   '책장 날리기':['보고서',.26,.023,.35,cream]
  }[actions[name]]
  s.source={obj,spec,remaining:24,delay:0}
  note(actions[name]+'!')
 }else{
  group.children.forEach(mesh=>mesh.material.color.setHex(pickColor()))
  note(name+' 색을 바꿨어요')
 }
 snap(530,.13)
}
const machines=['키친타월','자판기','복합기','체육용품함']
function primary(){
 const name=machines[s.index]
 return s.grab?.name===name?s.grab:s.objects.find(o=>o.name===name)
}
function setting(){
 unlock()
 if(s.index)s.selected=(s.selected+1)%3
 else{
  s.fan=(s.fan+1)%4
  if(s.rush)s.rush.manual=true
 }
 snap(740,.11);refreshRush()
}
function refreshRush(){
 $('setting').textContent=s.index?configs[s.index-1].items[s.selected]+' ↻':['꺼짐','약풍','중풍','강풍'][s.fan]
 $('setting').title=s.index?'다음 물건 (V)':'풍량 바꾸기 (V)'
 $('rush').textContent=s.rush?'손 떼기':'꾹 눌러 폭주'
 $('rush').classList.toggle('active',!!s.rush)
}
function startRush(obj,drag=false){
 if(!obj||s.rush)return
 unlock();s.source=null
 s.rush={obj,age:0,delay:0,drag}
 if(!s.index)obj.group.children[2].visible=false
 refreshRush()
}
function endRush(){
 if(!s?.rush)return
 if(!s.index&&s.rush.obj.group.children[2])s.rush.obj.group.children[2].visible=true
 s.paper?.release();s.rush=null
 refreshRush();s.message=0
}
function rushStep(dt){
 const r=s.rush
 if(!r)return
 if(!s.objects.includes(r.obj)){endRush();return}
 r.age+=dt
 if(!s.index){
  const p=r.obj.group.position,tip=new T.Vector3()
  if(r.drag){
   ray.setFromCamera(mouse,s.cam)
   const depth=new T.Vector3().subVectors(p,s.cam.position).dot(s.cam.getWorldDirection(direction))
   ray.ray.at(Math.max(.45,depth/Math.max(.3,ray.ray.direction.dot(direction))),tip)
   tip.sub(p).clampLength(0,3.5).add(p)
  }else tip.copy(p).add(new T.Vector3(1.65,.46+.23*Math.sin(s.t*5),-.45))
  s.paper.feed(dt,r.obj,tip)
 }else{
  r.delay-=dt
  if(r.delay>0)return
  const kind=configs[s.index-1].items[s.selected]
  const [w,h,d]=streams[s.index-1][s.selected]
  const size=r.age>4&&s.produced%13===0?1.8:1
  const p=r.obj.group.position,soft=s.index===2
  const start=new T.Vector3(Math.random()*.34-.17,[-1,-.5,.22,.6][s.index],s.index===3?0:r.obj.d*.5+d*size*.5+.05)
  start.applyQuaternion(r.obj.group.quaternion).add(p)
  const o=s.add(kind,start.x,Math.min(4.55,start.y),start.z,w*size,h*size,d*size,pickColor(),false,true)
  const aim=r.drag?mouse.x*5:0
  o.body.velocity.set(aim+Math.random()*4-2,soft?2.2:3+Math.random()*3,s.index===3?Math.random()*5-2.5:1+Math.random()*3)
  o.body.angularVelocity.set(soft?.5:3,Math.random()*6,soft?.3:3)
  if(kind==='종이비행기'){o.body.velocity.z=4;o.body.quaternion.setFromEuler(0,Math.PI,0);o.body.angularVelocity.set(0,0,0)}
  if(kind==='훌라후프')o.body.angularVelocity.set(0,0,6)
  r.delay=.125/(1+Math.min(r.age,5)*.63+(s.kick||0)*3);s.produced++
  snap([0,1900,1040,210][s.index]+s.selected*290,.06)
 }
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
  if(dispenser(grab)){
   p.add(new T.Vector3(.43,-.29,0).applyQuaternion(cam.quaternion))
   ray.setFromCamera(mouse,cam)
   const aim=ray.ray.at(4,new T.Vector3()).sub(p).normalize()
   aim.y+=.47;aim.normalize()
   const target=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),aim)
   b.quaternion.slerp(target,1-Math.exp(-dt*16),b.quaternion)
   b.angularVelocity.setZero()
   if(pointer?.drawing||keys.has('KeyE')){
    if(s.t>=(s.nextDab||0)){paint(grab);s.nextDab=s.t+.042}
   }else s.lastPaint=null
  }
  b.wakeUp()
  b.velocity.set(clamp((p.x-b.position.x)*10,-12,12),clamp((p.y-b.position.y)*10+.16,-12,12),clamp((p.z-b.position.z)*10,-12,12))
  b.angularVelocity.scale(.78,b.angularVelocity)
 }
 rushStep(dt)
 s.kick=Math.max(0,(s.kick||0)-dt)
 if(s.kitchen){
  const boost=s.rush&&!s.rush.manual&&s.fan?clamp((s.rush.age-1.8)*.85,0,4-s.fan):0
  s.windSpeed=T.MathUtils.damp(s.windSpeed,s.fan+boost,3,dt)
  s.rotor.rotation.z-=dt*s.windSpeed*12
  s.paper.update(dt)
  s.kitchen(dt)
  const target=s.windows.some(o=>o.open)?1:0
  s.breeze=T.MathUtils.damp(s.breeze||0,target,3.2,dt)
  if(s.breeze<.001)s.breeze=0
 }
 if(source){
  source.delay-=dt
  if(source.delay<=0){
   const {obj,spec}=source
   const p=obj.body.position
   const [kind,w,h,d,c]=spec
   const slot=obj.name==='자판기'||obj.name==='복합기'
   const origin=slot?new T.Vector3(Math.random()*.24-.12,obj.name==='자판기'?-.59:.24,obj.d/2+d/2+.04).applyQuaternion(obj.group.quaternion).add(p)
    :new T.Vector3(p.x+Math.random()*.4-.2,Math.min(4.5,p.y+obj.h*.5+.3),p.z)
   const o=s.add(kind,origin.x,origin.y,origin.z,w,h,d,c||pickColor(),false,true)
   o.body.velocity.set(Math.random()*7-3.5,3+Math.random()*2,Math.random()*7-3.5)
   o.body.angularVelocity.set(3,4,5)
   if(kind==='휴지'||kind==='보고서'){
    o.body.velocity.set(Math.random()*3-1.5,2.4+Math.random(),-2+Math.random()*3)
    o.body.angularVelocity.set(1,Math.random()*4,1)
    if(kind==='휴지'){
     const roll=obj.group.children[0]
     roll.scale.x=roll.scale.z=obj.w*(.35+.65*source.remaining/24)
     roll.rotation.y+=.9
    }
   }
   if(slot){
    const out=new T.Vector3(Math.random()*2-1,kind==='보고서'?1:1.4,2+Math.random()*2).applyQuaternion(obj.group.quaternion)
    o.body.velocity.copy(out)
    if(kind==='탄산 캔'){o.body.angularVelocity.set(6,1,1);chime(760+Math.random()*200,.12)}
   }
   source.delay=.074
   if(--source.remaining===0)s.source=null
   snap(700+Math.random()*1100,.05)
  }
 }
 s.fx.update(dt,s.t,s.wind,s.blow)
 s.clock+=dt
 if(s.clock>=1/60){
  s.clock-=1/60;world.step(1/60)
  for(const [obj,{speed,at,surface,normal}] of s.queue)if(s.objects.includes(obj)){
   if(obj.name==='계란')breakEgg(obj,surface,at,normal)
   else strike(obj,at,speed)
  }
  s.queue.clear()
  if(world.stepnumber%6===0)updateSound(s.windows.filter(o=>o.open).length*.55+(s.index?0:s.windSpeed*.54),s.rush&&!s.index?1.3:source?.obj.name==='키친타월' ? .7 : 0,s.tap ? .7+s.water*.5 : 0)
  for(const o of s.objects){
   const b=o.body
   if(o.fixed)continue
   if(o.name==='키친타월'){
    const [spool,,flap]=o.group.children
    flap.position.x=spool.scale.x*.36+.09
    flap.position.z=spool.scale.x*.38
    flap.rotation.y=.08*Math.sin(s.t*4)*s.windSpeed
   }
   if(o.spray>0){
    o.spray-=1/60
    const axis=new T.Vector3(0,1,0).applyQuaternion(o.group.quaternion)
    if(o===grab)axis.copy(cam.getWorldDirection(direction)).add(new T.Vector3(0,.36,0))
    const start=o.group.position.clone().addScaledVector(axis,o.h/2)
    s.fx.burst('soda',start,3,axis.multiplyScalar(4*o.spray))
    if(world.stepnumber%9===0)snap(5400,.21)
   }
   if((['휴지','보고서','보호필름','포스트잇','종이비행기'].includes(o.name))&&o!==grab){
    if(s.index===2&&s.kick){
     b.velocity.x-=b.position.z*s.kick*.04;b.velocity.z+=b.position.x*s.kick*.04
    }
    const fanForce=s.blow(b.position),air=s.wind(b.position)+fanForce
    if(o.name!=='보호필름'&&s.water&&((Math.hypot(b.position.x-2.65,b.position.z-.5)<.61&&b.position.y<1.35)||
      (b.position.y<.1&&Math.hypot((b.position.x-2.65)/1.36,b.position.z-.93)<s.spill))){
     o.wet=true;o.group.children[0].material.color.setHex(0x869ba3)
    }
    if(!o.wet&&(air>.16||b.position.y>.12)){
     b.wakeUp()
     const phase=s.t*4+b.id
     b.velocity.y+=(9.81+(-.72+Math.sin(phase)*.38+air*1.84-b.velocity.y)*3)/60
     b.velocity.x+=Math.sin(phase)*.036+fanForce*.075
     b.velocity.z+=(air*3-b.velocity.z*.46)/60
     b.angularVelocity.x+=Math.cos(phase)*.059
     b.angularVelocity.z+=Math.sin(phase)*.055
    }
   }
   if(b.position.y< -1||b.position.y>6||Math.abs(b.position.x)>6.5||Math.abs(b.position.z)>6.5){
    b.position.set(0,3,0);b.velocity.setZero()
   }
   o.group.position.copy(b.position);o.group.quaternion.copy(b.quaternion)
  }
 }
}
function render(){
 s.paper?.render()
 s.drape?.()
 s.food?.render(s.t,s.spill)
 s.cam.aspect=innerWidth/innerHeight
 s.cam.fov=innerWidth<innerHeight?82:s.index?64:47+17*T.MathUtils.smoothstep(Math.abs(s.cam.position.z-2.18),0,2.05)
 s.cam.updateProjectionMatrix()
 look()
 s.scene.updateMatrixWorld()
 const current=s.grab||hit()
 if(s.hover!==current){
  if(s.hover)for(const part of s.hover.group.children)if(part.userData.base)part.material.emissive.copy(part.userData.base)
  s.hover=current
  if(current)for(const part of current.group.children){
   part.userData.base=part.material.emissive.clone()
   if(!current.fixed)part.material.emissive.add(new T.Color(0x41331c))
  }
 }
 const fixed=current?.fixed
 const touch=matchMedia('(pointer:coarse)').matches
 $('use').textContent=current?.broken?'화면 파손':current?.open?'새 유리 끼우기':current?.pieces&&!current.broken?'유리 깨기':current?.name==='수도꼭지'&&s.tap?'물 잠그기':actions[current?.name]||'색 바꾸기'
 $('split').textContent=current?.name==='창문'||(['TV','모니터'].includes(current?.name)&&!current.broken)?'깨기':'분해'
 $('copy').disabled=$('hurl').disabled=!current||fixed
 $('split').disabled=!current||(current.name==='창문'?current.open:fixed||current.group.children.length<2&&!['쿠션','보고서'].includes(current.name))
 $('drop').disabled=!s.grab
 if(s.rush){
  $('use').textContent=s.index?configs[s.index-1].special:'풍량 바꾸기'
  const stats=s.paper?.stats()
  $('hint').textContent=stats?stats.ribbon.toFixed(1)+' m · '+stats.rolls+'롤 완료':configs[s.index-1].items[s.selected]+' · '+s.produced+'개'
 }else if(s.t>=(s.message||0)){
  $('hint').textContent=dispenser(s.grab)?s.grab.name+' · 누른 채 그리기 · '+(touch?'놓기 버튼':'R로 놓기'):current?.name===machines[s.index]&&!s.grab?'드래그로 폭주 · 클릭으로 집기':current?.peelTo&&!s.grab?'노란 탭을 왼쪽으로 드래그 · X로 화면 깨기':s.grab?s.grab.name+(touch?' · 드래그로 조준 후 던지기':' · 커서로 조준 후 Q로 던지기'):current?.name==='창문'?'창문 · 클릭으로 '+$('use').textContent:current&&actions[current.name]?current.name+(touch?' · ':' · E ')+$('use').textContent:current?current.name+(fixed?' · 눌러서 칠하기':' · 클릭해서 집기'):'하늘 · 눌러서 칠하기'
 }
 renderer.render(s.scene,s.cam)
}
function locate(e){mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)}
function down(e){
 unlock();locate(e)
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:s.yaw,pitch:s.pitch,moved:false}
 if(e.button===0&&s.grab?.name===machines[s.index]&&hit()===s.grab){
  pointer.machine=s.grab
 }else if(dispenser(s.grab)&&e.button===0){
  pointer.drawing=pointer.moved=true
  paint(s.grab)
 }else if(!s.grab&&e.button===0){
  const tv=hit()
  if(tv?.name===machines[s.index])pointer.machine=tv
  if(tv?.peelTo&&s.tab){
   pointer.tv=tv;pointer.start=tv.peel
   const left=tv.group.localToWorld(new T.Vector3(-tv.w/2,0,0)).project(s.cam)
   const right=tv.group.localToWorld(new T.Vector3(tv.w/2,0,0)).project(s.cam)
   pointer.width=Math.max(48,Math.abs(right.x-left.x)*innerWidth*.43)
   pointer.moved=true;note('왼쪽으로 당겨 필름 벗기기')
  }
 }
 e.target.setPointerCapture(e.pointerId)
}
function move(e){
 locate(e)
 if(pointer?.id!==e.pointerId)return
 const x=e.clientX-pointer.x,y=e.clientY-pointer.y
 if(pointer.machine&&(pointer.moved||Math.hypot(x,y)>5)){
  pointer.moved=true;startRush(pointer.machine,true);return
 }
 if(pointer.drawing){
  if(dispenser(s.grab))paint(s.grab)
  return
 }
 if(pointer.tv){
  const tv=pointer.tv
  if(!tv.peelTo)return
  const next=clamp(pointer.start-x/pointer.width,tv.peel,1)
  if(next>tv.peel){
   if(Math.floor(next*22)>Math.floor(tv.peel*22))snap(1900+next*2600,.09)
   tv.peelTo(next)
   if(next===1){
    tv.stripFilm()
    const p=tv.group.localToWorld(new T.Vector3(-tv.w*.48,0,.33))
    const removed=s.add('보호필름',p.x,p.y,p.z,tv.w*.68,.028,tv.h*.77,0xb4dfee,false,true)
    removed.body.velocity.set(-1.3,1,1.8)
    snap(4800,.33);note('필름이 벗겨졌어요')
   }
  }
  return
 }
 if(Math.hypot(x,y)>5)pointer.moved=true
 if(pointer.moved){
  s.yaw=pointer.yaw-x*.005;s.pitch=clamp(pointer.pitch-y*.005,-1.46,1.46)
  mouse.set(0,0)
 }
}
function up(e){
 if(pointer?.id!==e.pointerId)return
 if(pointer.machine&&pointer.moved)endRush()
 if(!pointer.moved&&e.type==='pointerup'){
  locate(e)
  if(e.button===2)action('hurl')
  else if(s.grab)drop()
  else{const obj=hit();if(obj)pick(obj);else s.scene.background.setHex(pickColor())}
 }
 pointer=null
}
function blur(){endRush();keys.clear();pointer=null}
function select(index){
 blur();drop();s=spaces[index]??=create(index)
 refreshRush();updateSound(0,0)
 mouse.set(0,0);look()
 note([matchMedia('(pointer:coarse)').matches?'휴지를 끌거나 폭주 버튼을 꾹 눌러 보세요':'휴지를 잡아당겨 보세요 · S로 뒤로 걷기','풍선에 E · 자판기에서 캔을 쏟아 보세요','책상에 E로 싹 쓸기 · 모니터에 X로 깨기','공을 집고 Q로 창문을 조준해 보세요'][index])
 render()
}
function reset(){
 const i=s.index
 s.fx.dispose()
 s.food?.dispose();s.paper?.dispose()
 s.scene.traverse(m=>{
  if(m.isLineSegments)m.material.dispose()
  if(m.isMesh){if(m.userData.crack||m.userData.drape||m.userData.film)m.geometry.dispose();if(m.material.emissiveMap)m.material.emissiveMap.dispose();m.material.dispose()}
  if(m.isLight)m.shadow?.dispose()
 })
 spaces[i]=null;select(i)
}
function key(e){
 keys.add(e.code)
 if(e.repeat)return
 if(e.code==='KeyV'){setting();return}
 if(e.code==='KeyG'){startRush(primary());return}
 const act={KeyE:'use',KeyX:'split',KeyC:'copy',KeyQ:'hurl',KeyR:'drop',KeyB:'boom'}[e.code]
 if(act)action(act)
 if(e.code==='Space'){
  e.preventDefault();mouse.set(0,0)
  if(s.grab)action('hurl');else pick(hit())
 }
}
function state(){
 return {mode:'free',...s.paper?.stats(),fan:s.fan,produced:s.produced,food:s.food?.counts()||{},film:s.objects.find(o=>o.name==='TV')?.peel,open:s.windows.filter(o=>o.open).length,cracked:s.windows.filter(o=>o.pieces&&!o.open).length,debris:s.fx.count(),tap:!!s.tap,spill:s.spill||0,brokenScreens:s.objects.filter(o=>o.broken).length,water:s.water||0,foam:s.foam||0,map:names[s.index],position:s.cam.position,yaw:s.yaw,pitch:s.pitch,held:s.grab?.name,focus:s.hover?.name,objects:s.objects.length,extra:s.extras.length,items:s.objects.filter(o=>!o.fixed).map(o=>[o.name,...o.group.position.toArray().map(v=>+v.toFixed(2))]),axes:'+x right, +y up, -z forward at yaw 0'}
}
$('setting').onclick=setting
$('rush').onpointerdown=e=>{
 const obj=primary()
 if(!obj){note('처음처럼 버튼으로 기기를 복구하세요');return}
 if(e.isTrusted)e.target.setPointerCapture(e.pointerId)
 startRush(obj)
}
$('rush').onpointerup=$('rush').onpointercancel=$('rush').onlostpointercapture=endRush
for(const btn of document.querySelectorAll('#tools button'))btn.onclick=()=>action(btn.id)
for(const btn of document.querySelectorAll('#pad button')){
 btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);keys.add(btn.dataset.key)}
 btn.onlostpointercapture=()=>keys.delete(btn.dataset.key)
}
export const free={select,update,render,reset,key,down,move,up,blur,state,keyUp:e=>{keys.delete(e.code);if(e.code==='KeyG')endRush()},wheel:e=>{s.reach=clamp(s.reach-e.deltaY*.003,.85,5)}}


