import * as T from './vendor/three.module.min.js'
export const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
export const bg=new T.TextureLoader().load('./room.png')
bg.colorSpace=T.SRGBColorSpace;bg.anisotropy=8

function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 renderer.setSize(innerWidth,innerHeight)
}
window.onresize=resize
resize()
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
export const grain=texture(true),fiber=texture(false)
const mat=(color,opt={})=>new T.MeshStandardMaterial({color,...opt})
const plastic=mat(0xece5d5,{roughness:.38}),metal=mat(0xafa797,{metalness:.35})
export const paper=mat(0xfffdf9,{map:fiber,bumpMap:fiber,bumpScale:.0017,side:T.DoubleSide})
function mesh(geo,m,x,y,z,parent){
 const obj=new T.Mesh(geo,m)
 obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true
 parent.add(obj);return obj
}
const cyl=(r,h,...args)=>mesh(new T.CylinderGeometry(r,r,h,64),...args)
export const fan=new T.Group(),rotor=new T.Group()

fan.position.set(-.04,.95,-.38)
fan.rotation.y=.48
fan.rotation.x=-.11
fan.add(rotor)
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

export function paperStrip(){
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
 return obj
}
export const sheetGeo=new T.PlaneGeometry(.21,.235,6,6)
const positions=sheetGeo.attributes.position
for(let i=0;i<positions.count;i++){
 const x=positions.getX(i),y=positions.getY(i)
 positions.setZ(i,3*x*x+.018*Math.sin(35*y+14*x))
}
sheetGeo.computeVertexNormals()
