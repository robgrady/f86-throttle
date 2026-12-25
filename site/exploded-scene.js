import * as T from 'three'
import {catalog,width,height,shifts,wireColor,portrait} from './exploded-data.mjs'

const v=(...xyz)=>new T.Vector3(...xyz)
const front=v(-.82,.36,-.62).normalize()
const tilt=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(front,v(),v(0,1,0))).invert()
const project=p=>p.clone().sub(v(-4,124,64)).applyQuaternion(tilt)
const toLocal=(item,p)=>v(...item.r.map((row,i)=>row.reduce((a,b,k)=>a+b*p[k],item.p[i])))
const slide=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const home=(x,y,z)=>v(x-width/2,height/2-y,z)
const M=(color,opts={})=>new T.MeshPhongMaterial({color,side:T.DoubleSide,shininess:32,...opts})

// The step scenes intentionally stop drawing a lead when it disappears behind a
// part. Rejoin those routes here. Each lead has one tube and two physical ends.
function routes(base,parts){
 const byId=new Map(parts.map(a=>[a.id,a]))
 const path=id=>base[id].path.map(p=>toLocal(base[id],p))
 const position=id=>v(...base[id].p)
 const location=(id,p)=>toLocal(base[id],p)
 const pin=(id,s)=>location(id,[(s-4.5)*1.55,0,-11.5])
 const ferrules=[...parts.filter(p=>p.ferrule)]
 const sockets={141:[146,147],148:[153,154]}
 const lines=parts.filter(p=>p.wire)
 const cable=(b,a)=>[location(119,[b?-4:4,a,22]),location(171,[b?-4:4,a,0]),location(171,[b?-4:4,a,-24])]
 const add=(p,ps,unit)=>ps.forEach(pt=>p.push({pt:project(pt),shift:v(...shifts[unit])}))
 lines.forEach((w,i)=>{
  const r=[],dest=byId.get(w.dest)
  if(i<14){
   const f=ferrules.find(p=>p.step===w.step)
   const id=sockets[w.source]?.[i%2]
   const p=id?position(id):f.anchor
   add(r,[p],f.unit)
   if(i<3){
    add(r,path(w.paths[0]).slice(0,3),'plate')
    add(r,path(w.paths[0]).slice(3),'divider')
    // Channel through the spacer and out through the backplate.
    add(r,[v(2,-32,79),v(2,-29,94),v(-12,-26,96),v(-28,-19,95),v(-42,2,95),v(-47,28,95),v(-34,56,95),v(-18,68,95),v(-18,68,107)].map(q=>q.add(v(i-1,0,i-1))),'back')
   }else if(i<6){
    add(r,path(w.paths[0]).slice(0,1),'thrSensor')
    add(r,path(w.paths[0]).slice(1),'back')
   }else{
    add(r,[location(119,[(i-10)*1.7,i%2?-3:2,52])],'grip')
    if(i%2)add(r,[location(119,[(i-10)*1.2,-1,19])],'grip')
   }
  }else add(r,[position(w.source)],byId.get(w.source).unit)
  if(w.paths.length===2){
   const brake=i===6||i===8, lane=brake?(i===6?-.62:.62):i===10?-.8:i===12?0:.8
   add(r,cable(brake,lane).slice(i===14?1:0),'grip')
   add(r,path(brake?117:118).reverse().map(p=>p.add(v(lane,0,0))),'lever')
   add(r,[v(brake?-9:9,95,63+lane),...path(w.paths[0])],'lever')
   add(r,path(w.paths[1]).slice(1),'back')
  }
  if(w.dest===172)add(r,[position(w.dest)],'grip')
  else{
   if(i<=14)add(r,[v(-16,68,112).add(v((i%4-1.5)*1.1,Math.floor(i/4)-1,1))],'box')
   if(w.to.startsWith('H')){
    const q=pin(w.dest,+w.to.at(-1))
    add(r,[q.clone().lerp(r.at(-1).pt.clone().applyQuaternion(tilt.clone().invert()).add(v(-4,124,64)),.46).add(v(0,3,i%3))],'box')
    add(r,[q],'jacks')
   }else add(r,[position(w.dest)],dest.unit)
  }
  w.route=r
 })
}

// Build a path once, then update its rings in place while the slider moves.
// Keeping all the materials and buffers avoids allocating new meshes per frame.
const rings=64,sides=8
function makeLead(part,group){
 const pts=part.route.map(()=>v())
 const curve=new T.CatmullRomCurve3(pts)
 const geo=new T.TubeGeometry(new T.LineCurve3(v(),v(1,0,0)),rings,1,sides,false)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:wireColor[part.color],side:T.DoubleSide}))
 mesh.frustumCulled=false
 group.add(mesh)
 if(part.color==='white'||part.color==='yellow'){
  const rim=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.BackSide,color:0x395168}))
  rim.material.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','vec3 transformed = position + normal * 0.6;')
  }
  rim.frustumCulled=false;group.add(rim)
 }
 const {position,normal}=geo.attributes
 const axis=v(),tangent=v(),b=v(),point=v(),N=v(),a=v(),d=v()
 const end=home(part.x,part.y,-26)
 part.place=(f,s)=>{
  part.route.forEach((q,i)=>pts[i].copy(q.pt).addScaledVector(q.shift,f))
  for(let j=0;j<=rings;j++){
   const u=j/rings
   curve.getPoint(u,point)
   const target=u=>a.set(end.x+(u-.5)*part.w,end.y-5*Math.sin(Math.PI*u*2),end.z+12*Math.sin(Math.PI*u))
   point.lerp(target(u),s)
   curve.getTangent(u,tangent)
   tangent.lerp(d.set(part.w,-10*Math.PI*Math.cos(2*Math.PI*u),12*Math.PI*Math.cos(Math.PI*u)).normalize(),s).normalize()
   if(!j)axis.set(0,Math.abs(tangent.y)>.94?0:1,Math.abs(tangent.y)>.94?1:0)
   b.crossVectors(tangent,axis).normalize()
   axis.crossVectors(b,tangent).normalize()
   for(let k=0;k<=sides;k++){
    const theta=2*Math.PI*k/sides,m=j*(sides+1)+k
    N.copy(axis).multiplyScalar(Math.cos(theta)).addScaledVector(b,-Math.sin(theta))
    normal.setXYZ(m,N.x,N.y,N.z)
    const r=.62+f*.57+s*1.97
    position.setXYZ(m,point.x+r*N.x,point.y+r*N.y,point.z+r*N.z)
   }
  }
  position.needsUpdate=normal.needsUpdate=true
  geo.computeBoundingSphere()
  if(!geo.boundingBox)geo.boundingBox=new T.Box3()
  geo.boundingBox.setFromBufferAttribute(position)
  part.bounds=geo.boundingBox
 }
}
const paint={base:'#91b2ce',light:'#c0d6e6',teal:'#16868d',blue:'#225bb0',steel:'#677f9d',metal:'#9dabbc',dark:'#30445b',cork:'#bc844d',red:'#d83929'}
export function createParts({make,data,smooth,scene}){
 const base=data[0].base
 const parts=catalog(data,smooth),root=new T.Group()
 const fastener=new T.Quaternion().setFromUnitVectors(v(0,0,1),v(-.83,.28,.48).normalize())
 scene.add(root)
 const mats={},outline=new T.LineBasicMaterial({color:0x193b50,transparent:true,opacity:.67})

 for(const p of parts){
  const group=p.group=new T.Group()
  group.userData.item=p
  root.add(group)
  if(p.wire)continue
  let objects=p.ids.map(i=>base[i])
  if(p.ferrule&&p.at!=null){
   const o=data[p.match-1].new.find(q=>q.k==='cyl')
   p.anchor=toLocal(base[p.at],o.p)
   const r=base[p.at].r.map(row=>[0,1,2].map(j=>row.reduce((sum,k,i)=>sum+k*o.r[i][j],0)))
   objects=[{...o,p:p.anchor.toArray(),r}]
  }
  if(p.id===117||p.id===118){
   const o=objects[0],ps=o.path.map(pt=>toLocal(o,pt)),x=p.id===117?-1:1
   // Both arm guides continue under the connector and into the grip.
   objects=[{...o,p:[0,0,0],path:[[9*x,57,63],[10*x,93,64],...ps.map(q=>q.toArray()),toLocal(base[171],[4*x,0,-16]).toArray(),toLocal(base[119],[4*x,0,0]).toArray(),toLocal(base[119],[4*x,0,32]).toArray()]}]
  }
  const sub=make(objects)
  sub.children.forEach((mesh,i)=>{
   const c=objects[i].c
   mesh.material=mats[c]??=M(paint[c]||'#a9c6db')
   for(const child of mesh.children)if(child.isLine)child.material=outline
  })
  // Center the part about its own true shape, including tiny switch arms.
  const pivot=new T.Box3().setFromObject(sub,true).getCenter(v())
  sub.position.copy(pivot).negate()
  group.add(sub)
  const assembled=project(pivot),mid=assembled.clone().add(v(...shifts[p.unit]))
  const orient=tilt.clone()
  // Present the openings of the three jacks and the two lamp-free buttons.
  if([224,227,230].includes(p.id))orient.setFromUnitVectors(v(0,0,1).applyQuaternion(sub.children[0].quaternion),v(-.38,.38,.84).normalize())
  if(p.id===206||p.id===233)orient.multiply(new T.Quaternion().setFromAxisAngle(v(0,1,0),Math.PI))
  if(p.id===119||p.id===136)orient.premultiply(new T.Quaternion().setFromAxisAngle(v(0,1,0),-.43))
  if(p.spec||p.ferrule)orient.copy(fastener).multiply(sub.children[0].quaternion.clone().invert())
  if(p.z==='C')orient.setFromUnitVectors(v(0,0,1).applyQuaternion(sub.children[0].quaternion),v(.86,.12,.5).normalize())
  if(p.id===146||p.id===147||p.id===153||p.id===154)orient.copy(fastener).multiply(sub.children[0].quaternion.clone().invert())
  group.quaternion.copy(orient)
  const bb=new T.Box3().setFromObject(group,true),sz=bb.getSize(v()),scale=Math.min(p.w/sz.x,p.h/sz.y)
  const end=home(p.x,p.y,mid.z*.44).addScaledVector(bb.getCenter(v()),-scale)
  p.screen=[p.x-sz.x*scale/2,p.y-sz.y*scale/2,sz.x*scale,sz.y*scale]
  p.bounds=new T.Box3()
  const localBounds=new T.Box3().setFromObject(sub,true)
  p.place=(f,s)=>{
   group.position.copy(assembled).lerp(mid,f).lerp(end,s)
   group.quaternion.copy(tilt).slerp(orient,s)
   group.scale.setScalar(1+(scale-1)*s)
   group.updateMatrixWorld(true)
   p.bounds.copy(localBounds).applyMatrix4(group.matrixWorld)
  }
 }
 routes(base,parts)
 for(const p of parts){
  if(p.wire)makeLead(p,p.group)
  p.group.traverse(m=>{if(m.isMesh||m.isLine){m.userData.item=p;m.userData.rest=m.material}})
 }
 const segments=[]
 const axes=[
  [[32,423],[1184,423]],[[1285,401],[1650,401]],[[30,648],[516,648]],[[578,648],[1064,648]],
  [[1130,649],[1620,649]],[[663,85],[926,85]],[[663,192],[926,192]],
  [[311,138],[490,138]],[[399,58],[399,192]],[[1291,74],[1570,74]],[[1291,171],[1552,171]],
  [[1619,66],[1619,150]],[[39,68],[94,116],[40,183]],[[1054,57],[1064,137],[1174,186],[1182,84]]
 ]
 for(const row of axes)for(let j=1;j<row.length;j++)segments.push(home(...row[j-1],-285),home(...row[j],-285))
 const guides=new T.LineSegments(new T.BufferGeometry().setFromPoints(segments),new T.LineDashedMaterial({color:0x67899e,transparent:true,opacity:.6,dashSize:6,gapSize:5}))
 guides.computeLineDistances()
 root.add(guides)
 const faded=M('#9cb8c9',{transparent:true,opacity:.135,depthWrite:false,side:T.FrontSide})
 const orange=M('#ff741f',{emissive:0x542100})
 const place=(t,vertical=false,focus='')=>{
  const f=slide(0,.48,t),s=slide(.48,1,t)
  for(const p of parts){
   p.place(f,s)
   const item=p.group
   if(p.wire){item.position.set(0,0,0);item.scale.setScalar(1)}
   if(vertical&&s>0&&(!focus||focus==='L')){
    const [x,y,k]=portrait(p.z,p.x,p.y,p.wire?+p.id.slice(1)-1:0,focus)
    const [w,h]=focus?[560,870]:[968,1510]
    const offset=v(x-w/2-p.x+width/2,h/2-y-height/2+p.y,0)
    const ratio=1+(k-1)*s
    if(p.wire)item.position.copy(home(p.x,p.y,-26)).multiplyScalar(1-ratio)
    item.scale.multiplyScalar(ratio)
    item.position.addScaledVector(offset,s)
    if(p.wire)p.bounds=p.bounds.clone()
    p.bounds.translate(offset)
   }
   item.updateMatrixWorld(true)
  }
  guides.visible=s>.99&&!vertical
 }
 function emphasize(id,trace=false){
  const item=parts.find(p=>p.id===id)
  for(const p of parts){
   const hot=p===item
   const end=item?.wire&&(p.id===item.source||p.id===item.dest)
   const fade=!!item?!hot&&!end:trace&&!p.wire
   p.group.traverse(m=>{
    if(!m.userData.rest)return
    if(m.isLine){m.visible=!fade;return}
    if(m.isMesh)m.material=fade?faded:hot&&!p.wire?orange:m.userData.rest
   })
  }
 }
 const dispose=()=>{
  root.traverse(m=>{if(m.isMesh&&m.userData.item.wire){m.geometry.dispose();m.userData.rest.dispose()}})
  guides.geometry.dispose();guides.material.dispose()
  for(const m of [...Object.values(mats),outline,faded,orange])m.dispose()
  scene.remove(root)
 }
 return {root,parts,place,emphasize,dispose,guides}
}
