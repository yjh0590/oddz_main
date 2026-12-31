import * as T from './vendor/three.module.min.js'
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.02,14)
export const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const bg=new T.TextureLoader().load('./room.png')
bg.colorSpace=T.SRGBColorSpace
scene.background=bg
camera.position.set(0,1.12,1.34)
camera.rotation.x=-.23
export function resize(){
 const a=innerWidth/innerHeight
 camera.aspect=a
 camera.fov=2*Math.atan(.404*Math.max(1,1.24/a))*180/Math.PI
 camera.updateProjectionMatrix()
 bg.repeat.set(Math.min(1,a/1.777),Math.min(1,1.777/a))
 bg.offset.set((1-bg.repeat.x)/2,(1-bg.repeat.y)/2)
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 renderer.setSize(innerWidth,innerHeight)
 renderer.render(scene,camera)
}
window.onresize=resize
export function draw(world=scene){
 if(world!==scene){
  world.background.offset.copy(bg.offset)
  world.background.repeat.copy(bg.repeat)
 }
 renderer.render(world,camera)
}
const sun=new T.DirectionalLight(0xffe1ac,3.3)
sun.position.set(2,3,-2)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-1.9,right:1.9,bottom:-1.9,top:1.9,near:.1,far:10})
sun.shadow.mapSize.set(1024,1024)
sun.shadow.normalBias=.002
sun.shadow.bias=-.0002
const fill=new T.DirectionalLight(0xffefd9,1.05)
fill.position.set(-3,2,1)
scene.add(sun,fill,new T.HemisphereLight(0xfff7ee,0xe6b892,1.38))
const tau=2*Math.PI
function texture(wood){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const ctx=canvas.getContext('2d'),data=ctx.createImageData(1024,1024)
 for(let i=0;i<data.data.length;i+=4){
  const x=i/4%1024,y=Math.floor(i/4096)
  const line=y+4*Math.sin(x*.006+y*.013)+1.5*Math.sin(x*.021+y*.04)
  const n=wood?175+15*Math.sin(line*.19)+9*Math.sin(line*.9)+16*Math.sin(line*2.7)+Math.random()*23:218+Math.random()*36
  data.data.set([n,n,n,255],i)
 }
 ctx.putImageData(data,0,0)
 if(!wood){
  ctx.fillStyle='#a39c90'
  for(let x=0;x<1024;x+=8)for(let y=0;y<1024;y+=8){
   if(Math.cos(x*tau/128)+Math.cos(y*tau/128)<.25)continue
   ctx.beginPath();ctx.arc(x,y,2,0,tau);ctx.fill()
  }
 }
 const map=new T.CanvasTexture(canvas)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=8
 return map
}
const grain=texture(true),fiber=texture(false)
const mat=(color,opt={})=>new T.MeshStandardMaterial({color,...opt})
const oak=mat(0xb47846,{map:grain,bumpMap:grain,bumpScale:.001,roughness:.48})
const white=mat(0xfbf7ed),plastic=mat(0xece5d5,{roughness:.38}),metal=mat(0xafa797,{metalness:.35})
export const paper=mat(0xfffdf9,{map:fiber,bumpMap:fiber,bumpScale:.0017,side:T.DoubleSide})
function mesh(geo,m,x,y,z,parent=scene){
 const obj=new T.Mesh(geo,m)
 obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true
 parent.add(obj);return obj
}
const cyl=(r,h,...args)=>mesh(new T.CylinderGeometry(r,r,h,64),...args)
const floor=mesh(new T.PlaneGeometry(9,9),new T.ShadowMaterial({opacity:.34}),0,0,0)
floor.rotation.x=-Math.PI/2;floor.castShadow=false
export const table=mesh(new T.BoxGeometry(1.28,.046,.85),oak,-.66,.757,.78)
export const roll=new T.Group()
roll.position.set(-.221,.78,.674)
scene.add(roll)
cyl(.122,.018,oak,0,.009,0,roll)
cyl(.012,.34,oak,0,.17,0,roll)
cyl(.024,.274,mat(0xa8754b),0,.156,0,roll)
export const spool=cyl(.1,.272,paper,0,.156,0,roll)
const rings=mesh(new T.RingGeometry(.024,.1,100),white,0,.293,0,roll)
rings.rotation.x=-Math.PI/2
export function radius(r){
 spool.visible=r>.024
 spool.scale.set(r/.1,1,r/.1)
 rings.visible=spool.visible
 rings.scale.setScalar(r/.1)
}
export const fan=new T.Group(),rotor=new T.Group()
scene.add(fan)
fan.position.set(-.04,.95,-.38)
fan.rotation.y=.48
fan.rotation.x=-.11
fan.add(rotor)
cyl(.018,.86,plastic,-.058,.43,-.4)
cyl(.185,.035,plastic,-.058,.02,-.4)
cyl(.076,.175,plastic,0,0,-.11,fan).rotation.x=Math.PI/2
for(let i=0;i<5;i++){
 const a=tau*i/5
 const blade=mesh(new T.SphereGeometry(1,24,12),mat(0xd4cebf,{transparent:true,opacity:.72}),.115*Math.cos(a),.115*Math.sin(a),0,rotor)
 blade.scale.set(.101,.06,.009)
 blade.rotation.set(.23,.1,a+.36)
 blade.castShadow=false
}
for(const [r,z,t] of [[.22,0,.009],[.145,.067,.0025],[.215,.027,.002]]){
 mesh(new T.TorusGeometry(r,t,8,96),plastic,0,0,z,fan)
}
const lines=[]
for(let i=0;i<100;i++){
 const a=tau*i/100
 for(const [r,z] of [[.04,.081],[.145,.067],[.145,.067],[.215,.027],[.215,.027],[.22,0]])
 lines.push(r*Math.cos(a),r*Math.sin(a),z)
}
const grid=new T.BufferGeometry()
grid.setAttribute('position',new T.Float32BufferAttribute(lines,3))
fan.add(new T.LineSegments(grid,new T.LineBasicMaterial({color:0xeadfcb})))
cyl(.052,.036,plastic,0,0,.076,fan).rotation.x=Math.PI/2
cyl(.034,.003,metal,0,0,.095,fan).rotation.x=Math.PI/2
resize()
export const cores=[]
export function addCore(){
 const core=mesh(new T.CylinderGeometry(.024,.024,.272,40,1,true),mat(0xa76c3a,{side:T.DoubleSide}),-.34,.94,.49)
 core.rotation.set(1.571,.85,0)
 cores.push(core)
 if(cores.length>6){
  const old=cores.shift()
  scene.remove(old);old.geometry.dispose();old.material.dispose()
 }
}

// A pool of curled sheets and spinning rolls for the runaway dispenser.
const sheetGeo=new T.PlaneGeometry(.21,.235,6,6)
const positions=sheetGeo.attributes.position
for(let i=0;i<positions.count;i++){
 const x=positions.getX(i),y=positions.getY(i)
 positions.setZ(i,3*x*x+.018*Math.sin(35*y+14*x))
}
sheetGeo.computeVertexNormals()
function pool(geo,material,n){
 const batch=new T.InstancedMesh(geo,material,n)
 batch.count=0;batch.frustumCulled=false
 batch.receiveShadow=true
 scene.add(batch)
 return batch
}
const sheets=pool(sheetGeo,paper,1200)
const missiles=pool(new T.CylinderGeometry(.09,.09,.245,24),paper,44)
const holes=pool(new T.CylinderGeometry(.024,.024,.246,16),mat(0x633816),44)
const dummy=new T.Object3D()
let debris=[],serial=0
export function burst(n,rolls=0){
 for(let i=0;i<n+rolls;i++){
  const big=i>=n
  const id=serial++,seed=id*2.39996
  const side=Math.sin(seed)*1.55+.22
  const depth=-1.48+1.92*((id*.41421356237)%1)
  debris.push({big,seed,side,depth,age:0,duration:1.3+(id*.371%1)*1.45,
   height:.06+Math.min(1,id/950)*(.21+.5*Math.cos(side*2.8+depth)**2)*(.5+.5*Math.cos(id*7.182))})
 }
 if(debris.length>1200)debris.splice(0,debris.length-1200)
}
export function clearBurst(){debris=[];serial=0;showBurst(0)}
export function showBurst(elapsed){
 let small=0,large=0
 for(const d of debris){
  d.age+=elapsed
  const {seed,side,depth,height,big}=d
  if(big&&large===44)continue
  const t=Math.min(1,d.age/d.duration)
  const air=Math.sin(Math.PI*t)
  const spread=1-(1-t)**2
  const x=-.12+(side+.12)*spread+air*(.33+.36*Math.sin(seed+t*7))
  const y=.95*(1-t)+height*t+air*(.72+.44*Math.sin(seed*7)+.21*Math.cos(seed+t*8))
  const z=.57+(depth-.57)*t+air*.19*Math.cos(seed*4)
  dummy.position.set(x,y+(big?.066:0),z)
  dummy.rotation.set(-Math.PI/2+air*Math.sin(seed+t*6)*2+.21*Math.cos(seed),air*t*9,seed+air*3+Math.cos(seed*8)*.4)
  dummy.updateMatrix()
  if(big){
   missiles.setMatrixAt(large,dummy.matrix);holes.setMatrixAt(large++,dummy.matrix)
  }else sheets.setMatrixAt(small++,dummy.matrix)
 }
 sheets.count=small;missiles.count=holes.count=large
 for(const m of [sheets,missiles,holes])m.instanceMatrix.needsUpdate=true
 return debris.length
}



