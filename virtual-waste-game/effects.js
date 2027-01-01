import * as T from './vendor/three.module.min.js'
import {snap, chime} from './audio.js'

const random=T.MathUtils.randFloat
const V=T.Vector3
// Shared boundary points keep neighboring shards aligned with the visible cracks.
function fracture(w,h,at){
 const x=T.MathUtils.clamp(at.x,-w*.45,w*.45),y=T.MathUtils.clamp(at.y,-h*.45,h*.45)
 const center=new V(x,y,0),rim=[]
 for(const side of [-1,1])for(let j=0;j<6;j++){
  const u=j===0?0:(j+random(-.35,.35))/6
  rim.push(new V(side*w/2,side*h*(u-.5),0),new V(-side*w*(u-.5),side*h/2,0))
 }
 rim.sort((a,b)=>Math.atan2(a.y-y,a.x-x)-Math.atan2(b.y-y,b.x-x))
 const pieces=[]
 let last=rim.map(()=>center)
 for(const t of [.13,.42,1]){
  const ring=rim.map(p=>center.clone().lerp(p,t===1?1:t*random(.68,1.32)))
  ring.forEach((p,i)=>{
   const j=(i+1)%ring.length
   pieces.push([last[i],p,ring[j]])
   if(last[i]!==center)pieces.push([last[i],ring[j],last[j]])
  })
  last=ring
 }
 return pieces
}
export function crack(o,at){
 o.pieces=fracture(o.w,o.h,at)
 const c=document.createElement('canvas');c.width=1024;c.height=768
 const g=c.getContext('2d')
 g.translate(512,384);g.scale(1024/o.w,-768/o.h)
 g.shadowColor='#153447';g.shadowBlur=3
 for(const [a,b,d] of o.pieces){
  g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.lineTo(d.x,d.y)
  g.lineWidth=.014;g.strokeStyle='rgba(9,46,70,.67)';g.stroke()
  g.lineWidth=random(.004,.009);g.strokeStyle='white';g.stroke()
  g.fillStyle='rgba(193,234,255,'+Math.random()*.2+')';g.fill()
 }
 const origin=o.pieces[0][0]
 g.fillStyle='white';g.beginPath();g.arc(origin.x,origin.y,.045,0,Math.PI*2);g.fill()
 const map=new T.CanvasTexture(c)
 const mesh=new T.Mesh(new T.PlaneGeometry(o.w,o.h),new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x85969a,transparent:true,depthWrite:false}))
 mesh.position.z=o.d/2+.027
 mesh.renderOrder=2;mesh.userData.crack=true
 o.group.add(mesh)
 snap(3800,.15);chime(2350,.21)
}

// Store marks in the hit object's coordinates so they travel with movable props.
export function foodEffects(scene){
 const geometry=new T.SphereGeometry(1,12,8),marks=[],capacity=600
 const material=new T.MeshStandardMaterial({roughness:.24})
 const mesh=new T.InstancedMesh(geometry,material,capacity*10)
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.frustumCulled=false;mesh.count=0;scene.add(mesh)
 const dummy=new T.Object3D(),up=new V(0,1,0),axis=new V(),p=new V(),q=new T.Quaternion()
 const red=new T.Color(0xc61d0b),white=new T.Color(0xfffae7),yellow=new T.Color(0xff9906),albumen=new T.Color(0xffedc3)
 let time=0,jet
 function record(kind,o,point,n){
  const inverse=o.group.quaternion.clone().invert()
  const local=point.clone().sub(o.group.position).applyQuaternion(inverse)
  const normal=n.clone().applyQuaternion(inverse)
  const mark={kind,o,local,normal,start:time,phase:random(0,6.28),height:0}
  if(marks.length===capacity)marks.shift()
  marks.push(mark)
  return mark
 }
 function dab(kind,o,point,n){
  const a=record(kind,o,point,n)
  const cream=kind==='생크림'
  for(let i=marks.length-2;i>=0;i--){
   const b=marks[i]
   if(b.kind!==kind||b.o!==o)continue
   const distance=b.local.distanceTo(a.local)
   if(distance>.17)continue
   if(!cream&&distance<.026){b.size=Math.min(.17,b.size+.006);marks.pop();return}
   if(cream)a.height=Math.max(a.height,Math.min(.77,b.height+.045-distance*.48))
  }
  a.size=cream ? .122 : random(.058,.075)
  return a.height
 }
 function dot(pos,x,y,z,color){
  dummy.position.copy(pos);dummy.scale.set(x,y,z)
  dummy.quaternion.copy(q);dummy.updateMatrix()
  mesh.setMatrixAt(mesh.count,dummy.matrix);mesh.setColorAt(mesh.count++,color)
 }
 const t1=new V(),t2=new V(),v=new V(),down=new V(0,-1,0)
 function render(now,spill){
  time=now;mesh.count=0
  for(let i=marks.length-1;i>=0;i--){
   const a=marks[i],{o,kind,phase}=a
   if(!o.group.parent||o.open){marks.splice(i,1);continue}
   p.copy(a.local).applyQuaternion(o.group.quaternion).add(o.group.position)
   const age=now-a.start
   if(o.name==='바닥'&&Math.hypot((p.x-2.65)/1.36,p.z-.93)<spill){
    a.wash??=now
    if(now-a.wash>.85){marks.splice(i,1);continue}
   }
   const fade=a.wash===undefined?1:1-(now-a.wash)/.85
   axis.copy(a.normal).applyQuaternion(o.group.quaternion)
   q.setFromUnitVectors(up,axis)
   t1.set(1,0,0).applyQuaternion(q);t2.set(0,0,1).applyQuaternion(q)
   const drip=1-Math.exp(-age*1.45)
   const vertical=Math.abs(axis.y)<.35
   const cream=kind==='생크림',egg=kind==='계란'
   const r=(egg ? .245 : a.size)*fade*(.65+.35*Math.min(1,age*15))
   p.addScaledVector(axis,cream?a.height+.045:.009)
   if(cream){
    const taper=1-a.height*.57
    dot(p,r*taper*.86,r*.69,r*taper*.86,white)
    for(let j=0;j<5;j++){
     const angle=j*1.2566+a.height*13
     v.copy(p).addScaledVector(t1,Math.cos(angle)*r*.55*taper).addScaledVector(t2,Math.sin(angle)*r*.55*taper)
     dot(v,r*taper*.49,r*.58,r*taper*.49,white)
    }
   }else{
    const color=egg?albumen:red
    dot(p,r,r*.19,r*.88,color)
    if(egg){
     for(let j=0;j<6;j++){
      const angle=j*1.047+phase
      v.copy(p).addScaledVector(t1,Math.sin(angle)*r*.83).addScaledVector(t2,Math.cos(angle)*r*.76)
      dot(v,r*(.38+.12*Math.sin(angle*3)),r*.105,r*.32,color)
      v.copy(p).addScaledVector(t1,Math.sin(angle)*r*1.54).addScaledVector(t2,Math.cos(angle)*r*1.27)
      dot(v,r*.083,r*.05,r*.088,color)
     }
     v.copy(p).addScaledVector(axis,.03)
     if(vertical)v.y-=drip*.12
     dot(v,r*.54,r*.42,r*.54,yellow)
    }
    if(vertical&&(egg||phase>5.6)){
     const d=drip*(egg ? .42 : r*2.7)
     v.copy(p).addScaledVector(down,d*.5)
     q.identity()
     dot(v,r*.26,d*.54+.001,r*.26,color)
     dot(v.copy(p).addScaledVector(down,d),r*.34,r*.43,r*.34,egg?yellow:red)
    }
   }
  }
  if(jet&&now-jet.start<.115&&jet.o.group.parent){
   const a=jet.o.group.localToWorld(v.set(0,jet.o.h*.5,0))
   axis.subVectors(jet.end,a)
   const length=axis.length(),color=jet.o.name==='케첩'?red:white
   q.setFromUnitVectors(up,axis.normalize())
   for(let j=0;j<16;j++){
    const u=(j+.5)/16
    p.copy(a).lerp(jet.end,u)
    p.y+=Math.sin(u*Math.PI)*.11
    const r=(color===red ? .016 : .031)*(1+.17*Math.sin(40*now+j))
    dot(p,r,length/23,r,color)
   }
  }
  mesh.instanceMatrix.needsUpdate=true
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
 return {dab,egg:(o,p,n)=>record('계란',o,p,n),jet:(o,end)=>{jet={o,end,start:time}},render,
  counts(){const counts={};for(const a of marks)counts[a.kind]=(counts[a.kind]||0)+1;return counts},
  dispose(){mesh.dispose();geometry.dispose()}}
}

// The free camera needs world-space anchors, movable furniture and local airflow.
export function paperRun(state,makeStrip){
 const strips=[],origin=new V(),tip=new V(),delta=new V(),across=new V()
 let active=null,speed=0,meters=0,rolls=0
 const clamp=T.MathUtils.clamp
 function release(){
  if(!active)return
  active=null;speed=0
  snap(3400,.12)
 }
 function feed(dt,o,target){
  const spool=o.group.children[0]
  const radius=spool.scale.x*.5
  origin.set(radius*.76,0,radius*.66).applyQuaternion(o.group.quaternion).add(o.group.position)
  if(!active){
   const mesh=makeStrip()
   mesh.material=mesh.material.clone()
   mesh.material.vertexColors=true
   mesh.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(183*6).fill(1),3))
   state.scene.add(mesh)
   active={mesh,nodes:[],length:0,phase:state.t}
   strips.push(active)
   if(strips.length>10)remove(strips.shift())
  }
  const distance=target.distanceTo(origin)
  speed=Math.min(5+Math.min(10,state.rush.age*1.6),speed+dt*(4+distance*3))
  const amount=Math.min(9-(o.used||0),speed*dt)
  meters+=amount;o.used=(o.used||0)+amount;active.length+=amount
  spool.rotation.y+=amount/Math.max(.04,radius)
  spool.scale.x=spool.scale.z=o.w*(.26+.74*Math.sqrt(Math.max(0,1-o.used/9)))
  if(Math.floor(o.used/.7)!==Math.floor((o.used-amount)/.7))snap(1450+speed*65,.045)
  const nodes=active.nodes
  while(nodes.length<Math.floor(active.length/.05)+2)nodes.push({p:origin.clone(),old:origin.clone(),smooth:origin.clone()})
  tip.copy(target).sub(origin).clampLength(0,active.length+.045).add(origin)
  if(o.used>=9-1e-6){
   rolls++;o.used=0;active=null
   spool.scale.x=spool.scale.z=o.w
   const core=state.add('휴지심',origin.x,origin.y+.38,origin.z,.08,.38,.08,0xb78350,false,true)
   core.body.velocity.set(-1.7,1.9,.8);core.body.angularVelocity.set(2,4,3)
   state.fx.burst('sheet',origin,24,new V(1,1,-.7))
   snap(290,.32)
  }
 }
 function remove(strip){
  strip.mesh.removeFromParent();strip.mesh.geometry.dispose();strip.mesh.material.dispose()
 }
 function update(dt){
  const table=state.objects.find(o=>o.name==='식탁')
  for(const strip of strips){
   const live=strip===active,n=strip.nodes,last=n.length-1
   const colors=strip.mesh.geometry.attributes.color
   for(let i=0;i<=last;i++){
    const node=n[i],{p,old}=node
    if(live&&(i===0||i===last)){p.copy(i?origin:tip);old.copy(p);continue}
    if(!node.wet&&state.water&&((p.y<.09&&Math.hypot((p.x-2.65)/1.36,p.z-.93)<state.spill)||(p.y<1.24&&Math.hypot(p.x-2.65,p.z-.5)<.54))){
     node.wet=true
     for(const j of [2*i,2*i+1])colors.setXYZ(j,.42,.53,.59)
     colors.needsUpdate=true
    }
    const fan=node.wet?0:state.blow(p),wind=node.wet?0:state.wind(p)
    const wave=Math.sin(state.t*5-i*.13+strip.phase),drag=node.wet?.94:.977
    delta.subVectors(p,old).multiplyScalar(drag)
    old.copy(p);p.add(delta)
    p.x+=dt*dt*(fan*6+wave*1.6)
    p.y+=dt*dt*((node.wet?-9.8:-4.6)+(fan+wind)*(5.6+wave*2.3)-Math.max(0,p.y-2.5)*7)
    p.z+=dt*dt*(wind*5+fan*2.4+Math.sin(i*.11+state.t*3))
   }
   for(let pass=0;pass<5;pass++){
    for(let i=last;i>0;i--){
     for(let step=pass===0?5:2;step>0;step--){
      if(i<step)continue
      const a=n[i].p,b=n[i-step].p
      delta.subVectors(a,b)
      const d=delta.length()||.0001
      const rest=step===1?.05:step*.0475
      if(step>1&&d>rest)continue
      delta.multiplyScalar((d-rest)/d*(step>1?.19:1))
      const fixedA=live&&i===last,fixedB=live&&i===step
      if(!fixedA)a.addScaledVector(delta,fixedB?-1:-.5)
      if(!fixedB)b.addScaledVector(delta,fixedA?1:.5)
     }
    }
    for(const {p,old} of n){
     const t=table?.body.position
     const onTable=t&&Math.abs(p.x-t.x)<1.12&&Math.abs(p.z-t.z)<.59&&old.y>t.y+.36
     const floor=onTable?t.y+.41:.029+.008*Math.sin(p.x*12+strip.phase)
     if(p.y<floor){p.y=floor;old.lerp(p,.55)}
     p.x=clamp(p.x,-5.86,5.86);p.z=clamp(p.z,-5.86,5.86);p.y=Math.min(4.95,p.y)
    }
   }
  }
 }
 function render(){
  for(const {mesh,nodes,phase} of strips){
   const g=mesh.geometry,attr=g.attributes.position
   const end=nodes.length-1
   for(let i=0;i<=end;i++){
    const {p,smooth}=nodes[i]
    smooth.copy(p)
    if(i&&i<end){
     smooth.multiplyScalar(.36).addScaledVector(nodes[i-1].p,.24).addScaledVector(nodes[i+1].p,.24)
     smooth.addScaledVector(nodes[Math.max(0,i-2)].p,.08).addScaledVector(nodes[Math.min(end,i+2)].p,.08)
    }
   }
   for(let i=0;i<=end;i++){
    const p=nodes[i].smooth
    delta.subVectors(nodes[Math.min(i+3,end)].smooth,nodes[Math.max(0,i-3)].smooth)
    const yaw=Math.atan2(delta.z,delta.x)
    const tilt=Math.min(1,Math.max(0,p.y-.035)*8)*(.86+.54*Math.sin(i*.17+phase+state.t*1.7))
    across.set(-Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt))
    if(i&&across.dot(previous)<0)across.negate()
    if(i)across.lerp(previous,.71).normalize()
    previous.copy(across);across.multiplyScalar(.139)
    attr.setXYZ(2*i,p.x-across.x,p.y-across.y,p.z-across.z)
    attr.setXYZ(2*i+1,p.x+across.x,p.y+across.y,p.z+across.z)
   }
   attr.needsUpdate=true;g.setDrawRange(0,(nodes.length-1)*6);g.computeVertexNormals()
  }
 }
 const previous=new V()
 return {feed,update,render,release,dispose:()=>strips.forEach(remove),stats:()=>({rolls,ribbon:meters,pulling:!!active})}
}

export function effects(scene,sheetGeo,paper){
 const particles=[],pools={},dummy=new T.Object3D()
 const triangle=new T.BufferGeometry()
 triangle.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0],3))
 triangle.computeVertexNormals()
 const feather=new T.SphereGeometry(.5,10,6)
 const box=new T.BoxGeometry()
 function pool(name,geometry,color,count,opacity=1){
  const material=new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.27,transparent:opacity<1,opacity,depthWrite:opacity===1})
  const m=new T.InstancedMesh(geometry,material,count)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.count=0
  m.raycast=()=>{}
  scene.add(m);pools[name]=m
 }
 pool('glass',triangle,0xabe3ff,420,.71)
 pool('ceramic',triangle,0xfff7e5,180)
 pool('down',feather,0xfffaf0,360)
 pool('bubble',feather,0xdbfaff,400,.68)
 pool('soda',feather,0xffc87d,300,.83)
 pool('water',feather,0x76caff,250,.63)
 pool('key',box,0x253446,200)
 pool('strip',box,0xfff6e6,360)
 pool('sheet',sheetGeo,0xfffbec,420)
 pools.sheet.material.map=paper.map
 const matrix=new T.Matrix4()
 function emit(type,pos,velocity,size,shape=null){
  const m=pools[type]
  if(m.live>=m.instanceMatrix.count)particles.splice(particles.findIndex(p=>p.m===m),1)
  else m.live=(m.live||0)+1
  particles.push({type,m,p:pos.clone(),v:velocity,scale:size,shape,age:0,spin:random(-9,9),phase:random(0,6.28)})
 }
 function burst(type,pos,n,aim=new V()){
  for(let i=0;i<n;i++){
   const v=new V(random(-2,2),random(.6,4),random(-2,2)).addScaledVector(aim,random(.7,1.2))
   const size=new V().setScalar(random(.025,.084))
   if(type==='down')size.set(.055,.012,random(.09,.19))
   if(type==='sheet')size.set(1,1,1)
   if(type==='strip')size.set(.021,.005,random(.13,.31))
   if(type==='key')size.set(.05,.028,.046)
   if(type==='ceramic')size.set(random(.025,.126),random(.03,.1),1)
   emit(type,pos,v,size)
  }
 }
 function shatter(o){
  for(const [a,b,c] of o.pieces){
   const p=a.clone().add(o.group.position);p.z+=.08
   const shape=new T.Matrix4().makeBasis(b.clone().sub(a),c.clone().sub(a),new V(0,0,1))
   emit('glass',p,new V(random(-1.7,1.7),random(-1,2.4),random(.8,4.6)),new V(1,1,1),shape)
  }
  snap(4600,.52);snap(950,.28)
  for(let i=0;i<17;i++)chime(random(1400,7200),random(.09,.46),Math.random()**2*.68)
 }
 function update(dt,time,wind,blow){
  for(const m of Object.values(pools))m.count=0
  for(let i=particles.length-1;i>=0;i--){
   const a=particles[i],{p,v,m,type,phase,scale}=a
   a.age+=dt
   const light=type==='down'||type==='strip'||type==='sheet',fluid=type==='soda'||type==='water',foam=type==='bubble'
   const life=fluid?1.3:foam?9:Infinity
   if(a.age>life){particles.splice(i,1);m.live--;continue}
   if(a.rest&&light&&wind(p)+blow(p)>.6){a.rest=false;v.y=1.4}
   if(!a.rest){
    if(light){
     const fan=blow(p),breeze=wind(p),wave=Math.sin(time*4+phase)
     v.x+=(wave*2+fan*3-v.x)*dt;v.z+=(breeze*3+fan-v.z)*dt
     v.y+=(-1.45+wave*.8+breeze*1.25+fan*2.6-v.y*1.6)*dt
    }else v.y-=dt*(foam?3:9.81)
    p.addScaledVector(v,dt)
    for(const axis of ['x','z'])if(Math.abs(p[axis])>5.85){p[axis]=Math.sign(p[axis])*5.85;v[axis]*=-.45}
    if(p.y<.014){
     p.y=.014
     if(!light&&v.y< -1.5){v.y*=-.28;v.x*=.54;v.z*=.54}
     else a.rest=true
    }
   }
   dummy.position.copy(p)
   dummy.rotation.set(a.rest?(a.shape||type==='ceramic'||type==='sheet'?Math.PI/2:0):a.age*a.spin,phase+(a.rest?0:a.age*2),a.rest?0:Math.sin(a.age*5+phase))
   dummy.scale.copy(scale)
   if(life!==Infinity)dummy.scale.multiplyScalar(Math.min(1,(life-a.age)*3))
   dummy.updateMatrix()
   m.setMatrixAt(m.count++,a.shape?matrix.multiplyMatrices(dummy.matrix,a.shape):dummy.matrix)
  }
  for(const m of Object.values(pools))m.instanceMatrix.needsUpdate=true
 }
 return {burst,shatter,update,count:()=>particles.length,dispose(){
  for(const m of Object.values(pools))m.dispose()
  for(const g of [triangle,feather,box])g.dispose()
 }}
}
