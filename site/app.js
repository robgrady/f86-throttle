import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {gunzipSync} from 'fflate';
const $=s=>document.getElementById(s),V=(a=[0,0,0])=>new T.Vector3(...a),clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
const icons={inward:"M4 4l6 6M4 10h6V4M20 20l-6-6m0 6v-6h6M4 20l6-6M20 4l-6 6",replay:"M4 4v6h6M4 10a8 8 0 1 1 1 7M10 9l5 3-5 3Z",plus:'M12 5v14M5 12h14',minus:'M5 12h14',reset:'M3 5v6h6M3.4 11A9 9 0 1 1 6 19',list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',left:'M20 12H4m7 7-7-7 7-7',right:'M4 12h16m-7-7 7 7-7 7',full:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',layers:'M2 7l10-5 10 5-10 5Z M2 12l10 5 10-5 M2 17l10 5 10-5',x:'M5 5l14 14M19 5 5 19',help:'M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2M12 17v.15',check:'M4 12l5 5L20 6',play:'M6 4l13 8-13 8Z',pause:'M8 5v14M16 5v14'}
function ico(k){return '<svg viewBox="0 0 24 24" width="20" height="20" fill="'+(k=='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',ico(b.dataset.icon)));
const ungz=s=>{let b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return gunzipSync(u)}
const data=JSON.parse(new TextDecoder().decode(ungz($('data').textContent))),meshes=JSON.parse($('meshes').textContent),paper=JSON.parse($('sheets').textContent)
const pal={steel:0x7c9abb,metal:0xbac9d4,base:0x8cb0d2,light:0xd0e2ee,blue:0x2666b5,teal:0x188e9c,dark:0x354f68,cork:0xc69359,red:0xdf2839,green:0x15a864,white:0xffffff,black:0x202939,yellow:0xffc127,new:0xff831e,drive:0x122437}
const gcache={},mcache={}
const line=new T.LineBasicMaterial({color:0x0d2840,transparent:true,opacity:.65,depthWrite:false}),hline=new T.LineBasicMaterial({color:0x7e3107,transparent:true,opacity:.78,depthWrite:false})
function mat(c,fade=false){
 let key=c+fade
 return mcache[key]??=new T.MeshPhongMaterial({color:pal[c],shininess:c=='steel'?46:24,specular:c=='steel'?0x556a80:0x222932,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,side:fade?T.FrontSide:T.DoubleSide,transparent:fade,opacity:fade?.125:1,depthWrite:!fade})
}
function cylinder(r,h,r2=r,n=36){return new T.CylinderGeometry(r,r2,h,n).rotateX(Math.PI/2)}
function lathe(profile,n=40){return new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),n).rotateX(Math.PI/2)}
function screwGeom(k){
 let M=+k[1],r=M/2,L=+k.slice(2),style=k[0],isC=style=='C',isS=style=='S',z=isC?-r:0
 let pitch=isS?.97:M*.165, bot=-L+(isS?1.75:.35),steps=Math.floor((z-bot)/pitch),pr=[[0,-L],[isS?.035:r*.71,-L],[r*.78,bot]]
 for(let i=0;i<steps;i++){
  let b=bot+i*(z-bot)/steps;pr.push([r,b+.32*pitch],[r,b+.44*pitch],[r*.78,b+.85*pitch])
 }
 pr.push([r*.78,z],[r,z]);let top
 if(isC){pr.push([r*1.96,-.12],[r*1.96,0]);top=0}
 else if(style=='A'){top=M;pr.push([r*1.61,.1],[r*1.61,top-.23],[r*1.51,top])}
 else{if(style=='F')pr.push([r*2.14,0],[r*2.14,.38],[r*1.7,.46]);top=r*1.28;pr.push([r*1.76,r*.39],[r*1.68,r*.74],[r*1.4,r*1.12],[r*1.03,top])}
 pr.push([0,top]);let body=lathe(pr,28),end=style=='A'?cylinder(r*.96,.1,r*.96,6).translate(0,0,top+.017):mergeGeometries([new T.BoxGeometry(r*.45,r*1.85,.12),new T.BoxGeometry(r*1.85,r*.45,.12)]).translate(0,0,top+.016)
 return {body,end,edge:new T.EdgesGeometry(body,68)}
}
function geom(o) {
 let k=(o.k=='51'&&smooth)?'0':o.k,a=o.size||[],key=o.spec||k+JSON.stringify([o.size,o.path,o.rad])
 if(gcache[key])return gcache[key]
 if(k=='screw')return gcache[key]=screwGeom(o.spec)
 let body,edge
 if(k=='box')body=new T.BoxGeometry(...a)
 else if(k=='ball')body=new T.SphereGeometry(a[0],28,16)
 else if(k=='cyl'){let [r,len,ri]=a,h=len/2;body=ri?lathe([[ri,-h],[r,-h],[r,h],[ri,h],[ri,-h]]):cylinder(r,len)}
 else if(k=='wire')body=new T.TubeGeometry(new T.CatmullRomCurve3(o.path.map(p=>V(p))),Math.min(250,o.path.length*5),o.rad,10,false)
 else{
  let [vs,idx,n,li]=meshes[k],type=n<65536?Uint16Array:Uint32Array,xyz=Float32Array.from(new Int32Array(ungz(vs).buffer),v=>v*.002),geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(xyz,3));geo.setIndex(new T.BufferAttribute(new type(ungz(idx).buffer),1))
  body=geo.toNonIndexed();body.computeVertexNormals()
  edge=new T.BufferGeometry().setAttribute('position',geo.attributes.position).setIndex(new T.BufferAttribute(new type(ungz(li).buffer),1))
 }
 if(!edge&&['box','cyl'].includes(k))edge=new T.EdgesGeometry(body,28)
 return gcache[key]={body,edge}
}
function make(items,active=false,fade=false){
 let group=new T.Group()
 for(let o of items){
  let {body,edge,end}=geom(o),c=active&&!['black','green','red','white','yellow'].includes(o.c)&&!(o.k=='wire'&&o.c=='blue')?'new':o.c
  if(active&&o.k=='wire'&&o.c=='blue')c=o.c
  if(active&&(st.name.includes('Thread the')||st.name.includes('tube'))&&o.k=='cyl'&&o.c!='metal')c=o.c
  let mesh=new T.Mesh(body,mat(c,fade));mesh.position.copy(V(o.p));mesh.quaternion.setFromRotationMatrix(new T.Matrix4().set(...o.r[0],0,...o.r[1],0,...o.r[2],0,0,0,0,1))
  if(edge&&!fade)mesh.add(new T.LineSegments(edge,active?hline:line))
  if(end&&!fade)mesh.add(new T.Mesh(end,mat('drive')))
  group.add(mesh)
 }
 return group
}
const bench=$('bench'),draw=$('draw'),canvas=$('render')
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,4300)
function light(sc,cam){
 sc.add(cam,new T.HemisphereLight(0xffffff,0xd1e0f0,1.79))
 for(let [x,y,z,i] of [[-3,5,4,1.78],[3,2,-3,1.32],[3,-2,4,.53]]){
  let l=new T.DirectionalLight(0xffffff,i);l.position.set(x,y,z);cam.add(l,l.target)
 }
}
light(scene,camera)
let renderer=null,orbit,miniRenderer=null
const pc=new T.OrthographicCamera(-1,1,1,-1,.1,4300),ps=new T.Scene();light(ps,pc)
let oldG,moveG,prevG,st,index,whole=false,ghost=false,t=0,running=false,raf,zero,W,H,valid=false,smooth=false,spd=1750;
function rendererFor(c){const r=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));return r}
try{
 renderer=rendererFor(canvas);miniRenderer=rendererFor($('mini'))
 orbit=new OrbitControls(camera,canvas);orbit.minZoom=.14;orbit.maxZoom=22;orbit.screenSpacePanning=true;orbit.addEventListener('change',()=>{if(valid)redraw()})
}catch(e){$('error').hidden=false;$('error').textContent='To rotate parts, open this file in a WebGL 2 browser such as Chrome or Safari with hardware acceleration. You can still read the steps and open the illustrated sheets.';console.warn(e)}
try{smooth=localStorage.f86strip=='smooth'}catch{}
function setCam(cam,dir,up,ar,span,target,shift=0){
 let h=span/2
 cam.left=-ar*h;cam.right=ar*h;cam.top=h;cam.bottom=-h
 cam.zoom=1;cam.up.copy(up);cam.position.copy(target).addScaledVector(dir,1800);cam.lookAt(target);cam.updateMatrixWorld()
 let dy=V([0,shift,0]).applyQuaternion(cam.quaternion);target.add(dy);cam.position.add(dy);cam.updateMatrixWorld();cam.updateProjectionMatrix()
}
function place(q){
 if(st.roll)moveG.rotation.z=(1-q)*st.roll*Math.PI/180
 else moveG.position.copy(V(st.delta).multiplyScalar(st.kind=='remove'?q:1-q))
 moveG.updateMatrixWorld()
}
function fitObjects(cam,dir,up,ar,objs,pre=false){
 let front=V().crossVectors(up,dir).normalize(),vertical=V().crossVectors(dir,front),x1=Infinity,y1=Infinity,x2=-Infinity,y2=-Infinity,z1=Infinity,z2=-Infinity
 function include(p){let x=p.dot(front),y=p.dot(vertical),z=p.dot(dir);x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y);z1=Math.min(z1,z);z2=Math.max(z2,z)}
 function compute(g){
  g.updateMatrixWorld(true);let a=V(),wrld=new T.Matrix4()
  for(let o of g.children){
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
   const {min,max}=o.geometry.boundingBox;
   for(let x of [min.x,max.x])for(let y of [min.y,max.y])for(let z of [min.z,max.z])include(a.set(x,y,z).applyMatrix4(o.matrixWorld))
  }
 }
 for(let g of objs){
  if(g==moveG){place(0);compute(g);place(1);compute(g);place(t)}else compute(g)
 }
 if(!pre)for(let tip of st.tips){include(V(tip));include(V(tip).addScaledVector(V(st.delta).normalize(),st.gap))}
 let target=front.multiplyScalar((x1+x2)/2).addScaledVector(vertical,(y1+y2)/2).addScaledVector(dir,(z1+z2)/2)
 let span=Math.max((x2-x1)/ar*(pre?1.10:1.15),(y2-y1)*(pre?1.11:1.15),1)
 if(!pre)span=Math.max(span,(y2-y1)*1.07/(1-Math.min(.41,(W<620?100:150)/H)))
 setCam(cam,dir,up,ar,span,target)
 return target
}
let lr,lg,lc,ls
function locator(){
 const loc=$('locator'),cv=$('overview')
 loc.hidden=!((st.focus||detailView.span<wideView.span*.76)&&!whole&&st.tips.length&&st.kind!='turn'&&st.base.length)
 if(loc.hidden||!cv.clientWidth)return
 if(!lr){
  try{lr=rendererFor(cv);lc=new T.OrthographicCamera(-1,1,1,-1,.1,4300);ls=new T.Scene();light(ls,lc)}catch{loc.hidden=true;return}
 }
 let w=cv.clientWidth,h=cv.clientHeight
 lr.setSize(w,h,false)
 if(lg)ls.remove(lg)
 lg=make(st.base);ls.add(lg)
 let dir=V(st.cam),up=V(st.up)
 if(st.kind=='screw'&&Math.abs(dir.z)>.66&&Math.abs(up.y)>.8)dir.z*=1.45
 dir.normalize()
 fitObjects(lc,dir,up,w/h,[lg],true)
 lr.render(ls,lc)
 let p=V(st.tips[0]).project(lc),dot=loc.querySelector('i')
 dot.style.left=(cv.offsetLeft+w*(1+p.x)/2)+'px';dot.style.top=(cv.offsetTop+h*(1-p.y)/2)+'px'
}
$('locator').onclick=()=>$('fit').click()
$('skip').onclick=()=>show(15)
// Keep the part animation and camera approach on separate clocks.
// The overview point is in the finished throttle's coordinates. The arrows
// and focus box use the working assembly's local frame.
const introScene=new T.Scene(),introCam=new T.OrthographicCamera(-1,1,1,-1,.1,4300)
light(introScene,introCam)
let fullModel,modelVariant,tour=null,tourFrame=0,wideView,detailView
const ease=q=>q*q*(3-2*q)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const dissolve=$('fade'),tag=$('zone')
function cameraPose(cam,dir,up,target){
 return {dir:dir.clone().normalize(),up:up.clone(),target:target.clone(),span:2*cam.top}
}
function updatePose(cam,pose){
 setCam(cam,pose.dir,pose.up,W/H,pose.span,pose.target.clone())
}
// Interpolate the projected aim point as well as scale. Even the smallest
// recessed hole stays on screen during a long move from a full view.
function glide(from,to,f){
 const span=from.span*(to.span/from.span)**f
 const a=f*span/to.span
 return {...to,span,target:from.target.clone().lerp(to.target,a)}
}
function fitWorkingArea(dir,up){
 const ar=W/H
 const center=fitObjects(camera,dir,up,ar,[oldG,moveG])
 wideView=cameraPose(camera,dir,up,center)
 detailView={...wideView}
 if(st.focus){
  detailView={...wideView,target:V(st.focus[0]),span:st.focus[1]/Math.min(1,ar)*Math.max(1,.78/(1-Math.min(.38,(W<620?105:145)/H)))}
 }else if(st.tips.length&&st.kind!='turn'&&st.new.length){
  // For long pieces show the joint, the exploded piece and the entire
  // insertion path. Avoid cutting off the arrow or socket numbers.
  const ctr=V()
  st.tips.forEach(p=>ctr.add(V(p)))
  ctr.divideScalar(st.tips.length).addScaledVector(V(st.delta).normalize(),st.gap*.44)
  const points=st.tips.flatMap(p=>[V(p),V(p).addScaledVector(V(st.delta).normalize(),st.gap)])
  if(st.slot)points.push(V([4,7,1]),V([4,-7,1]),V([-20,0,0]))
  for(const f of [0,1]){
   place(f)
   for(const o of moveG.children){
    let {min,max}=o.geometry.boundingBox
    for(let x of [min.x,max.x])for(let y of [min.y,max.y])for(let z of [min.z,max.z])points.push(V([x,y,z]).applyMatrix4(o.matrixWorld))
   }
  }
  place(t)
  const right=V().crossVectors(up,dir).normalize(),vertical=V().crossVectors(dir,right)
  const safeY=.5-Math.min(.26,(W<620?61:89)/H)
  for(let amount of [.78,.6,.45,.28,.14]){
   const target=center.clone().lerp(ctr,amount),span=wideView.span*(1-.61*amount)
   if(points.every(q=>{
    const delta=q.clone().sub(target)
    return Math.abs(delta.dot(right))<.455*ar*span&&Math.abs(delta.dot(vertical))<safeY*span
   })){
    detailView={...wideView,target,span};break
   }
  }
 }
 // Keep a complete working view, even on steps where the part is as large
 // as the base, and ensure the final camera always travels inward.
 if(st.overview)wideView.span=Math.max(wideView.span*1.06,detailView.span*1.25)
}
function overviewPose(){
 const info=st.overview
 if(!fullModel||modelVariant!==smooth){
  if(fullModel)introScene.remove(fullModel)
  fullModel=make(data[0].base);modelVariant=smooth;introScene.add(fullModel)
 }
 const dir=V(info.side=='rear'?[.61,.31,1]:info.side=='grip'?[.85,.72,-1]:[.69,.39,-1]).normalize()
 const up=V([0,1,0])
 const center=fitObjects(introCam,dir,up,W/H,[fullModel],true)
 let from=cameraPose(introCam,dir,up,center)
 from.span*=Math.max(1.09,.98/(1-Math.min(.44,(W<620?104:153)/H)))
 // Land the wide and close cameras on the same screen coordinate.
 // On large sections, carry the initial zoom through the change of view.
 const scale=Math.max(from.span*.50,Math.min(from.span*.84,wideView.span*.77))
 const to={...from,target:info.point?V(info.point):center.clone(),span:scale}
 const ratio=wideView.span/detailView.span
 const blend=clamp(Math.log(wideView.span/scale)/Math.log(ratio),0,.58)
 const entry=glide(wideView,detailView,blend)
 if(st.tips.length&&info.point){
  const local=V()
  st.tips.forEach(pt=>local.add(V(pt)))
  local.divideScalar(st.tips.length).sub(entry.target)
  const right=V().crossVectors(entry.up,entry.dir).normalize()
  const high=V().crossVectors(entry.dir,right)
  const refRight=V().crossVectors(up,dir).normalize()
  const refHigh=V().crossVectors(dir,refRight)
  to.target.addScaledVector(refRight,-local.dot(right)*scale/entry.span)
  to.target.addScaledVector(refHigh,-local.dot(high)*scale/entry.span)
 }
 return {from,to,entry}
}
function markArea(cam,point,label){
 if(!point){draw.innerHTML='';tag.hidden=true;return}
 const p=V(point).project(cam),x=(p.x+1)*W/2,y=(1-p.y)*H/2
 const rad=clamp(Math.min(W,H)*.048,16,32)
 // The ring shows a region until the bench view reveals the precise target.
 draw.innerHTML='<g transform="translate('+x+' '+y+')"><circle r="'+rad+'" fill="#ff8b1b2d" stroke="white" stroke-width="7"/><circle r="'+rad+'" fill="none" stroke="#ee5312" stroke-width="4"/><circle r="5" fill="#ee5312" stroke="white" stroke-width="2"/></g>'
 tag.hidden=false;tag.textContent=label
 const gap=rad+9,tw=tag.offsetWidth,th=tag.offsetHeight
 let tx=x+gap,ty=y-th/2
 if(tx+tw>W-6){
  if(x-gap-tw>6)tx=x-gap-tw
  else {tx=clamp(x-tw/2,6,W-tw-6);ty=y>H*.55?y-gap-th:y+gap}
 }
 tag.style.left=tx+'px';tag.style.top=clamp(ty,W<620?47:71,H-th-(W<620?56:85))+'px'
}
function tourUI(){
 const active=!!tour,b=$('zoomPath')
 b.hidden=!renderer||!st.overview
 const title=active?'Skip zoom':'Replay zoom'
 b.title=title;b.setAttribute('aria-label',title);b.innerHTML=ico(active?'inward':'replay')+'<span>'+title+'</span>'
 b.classList.toggle('isZooming',active)
 bench.dataset.view=active?'overview':whole?'assembly':'detail'
}
function discardTour(){
 cancelAnimationFrame(tourFrame);tour=null
 dissolve.hidden=tag.hidden=true;canvas.style.opacity='';draw.style.opacity=''
}
function settle(){
 discardTour()
 const to=whole?wideView:detailView
 valid=false;updatePose(camera,to)
 orbit.target.copy(to.target);orbit.update();valid=true
 tourUI();redraw();locator()
}
function finishTour(){if(tour)settle()}
function drawFull(f){
 const pose=glide(tour.from,tour.to,f)
 updatePose(introCam,pose)
 renderer.render(introScene,introCam)
 markArea(introCam,st.overview.point,st.overview.zone)
}
function drawLocal(f,showArea=false){
 updatePose(camera,glide(tour.entry||wideView,detailView,f))
 place(t);renderer.render(scene,camera)
 if(showArea)markArea(camera,st.overview.point,st.overview.zone)
 else {tag.hidden=true;overlay()}
}
function zoomTick(now){
 if(!tour)return
 if(tour.start===null)tour.start=now
 const elapsed=now-tour.start,direct=st.overview.direct,still=tour.still
 const hold=still?1150:900
 if(elapsed<hold){
  // No continuous WebGL work while the builder studies the full assembly.
 }else if(still){settle();return}
 else if(direct){
  const f=clamp((elapsed-hold)/1350,0,1)
  if(f===1){settle();return}
  bench.dataset.view='zooming';drawLocal(ease(f),f<.16)
 }else if(elapsed<hold+710){
  bench.dataset.view='zooming';drawFull(ease((elapsed-hold)/710))
 }else{
  const workTime=elapsed-hold-710
  if(!tour.switched){
   // Hold the last 3D perspective just long enough for a short dissolve
   // into the current subassembly. Both cameras target the same joint.
   drawFull(1)
   dissolve.width=canvas.width;dissolve.height=canvas.height
   dissolve.getContext('2d').drawImage(canvas,0,0);dissolve.hidden=false
   tour.switched=true;tag.hidden=true
  }
  const blend=ease(clamp(workTime/255,0,1))
  dissolve.style.opacity=1-blend;canvas.style.opacity=draw.style.opacity=blend
  if(blend===1)dissolve.hidden=true
  const length=clamp(550+250*Math.log(tour.entry.span/detailView.span),550,1180)
  const f=clamp((workTime-350)/length,0,1)
  if(f===1){settle();return}
  bench.dataset.view=f===0?'assembly':'zooming'
  drawLocal(ease(f))
 }
 tourFrame=requestAnimationFrame(zoomTick)
}
function beginTour(manual=false){
 if(!renderer||!st.overview){settle();return}
 discardTour();valid=false;whole=false;ui()
 $('locator').hidden=true
 tour={start:null,switched:false,still:motion.matches&&!manual,...(st.overview.direct?{}:overviewPose())}
 tourUI()
 if(st.overview.direct)drawLocal(0,true)
 else drawFull(0)
 tourFrame=requestAnimationFrame(zoomTick)
}
$('zoomPath').onclick=()=>{
 if(tour){settle();return}
 stop();t=0;labels();whole=false;ghost=false;ui();model(false);beginTour(true)
}
canvas.addEventListener('pointerdown',finishTour,true)
canvas.addEventListener('wheel',finishTour,{capture:true,passive:true})
function frame(animate=false){
 if(!renderer)return
 discardTour();valid=false;W=Math.max(1,bench.clientWidth);H=Math.max(1,bench.clientHeight)
 renderer.setSize(W,H,false)
 const dir=V(st.cam).normalize(),up=V(st.up)
 fitWorkingArea(dir,up)
 if(prevG&&prevG.children.length){
  let cw=$('mini').clientWidth,ch=$('mini').clientHeight
  if(cw&&ch){
   let d=st.kind=='screw'?V([.73,.42,.34]).normalize():dir
   miniRenderer.setSize(cw,ch,false);fitObjects(pc,d,st.kind=='screw'?V([0,0,1]):up,cw/ch,[prevG],true);miniRenderer.render(ps,pc)
  }
 }
 if(animate&&st.overview)beginTour()
 else settle()
}
function project(p){let a=p.clone().project(camera);return {x:W*(1+a.x)*.5,y:H*(1-a.y)*.5}}
function arrow(a,b,ring=true,path=''){
 let delta=Math.hypot(a.x-b.x,a.y-b.y),ang=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI,sc=clamp(W/760,.69,1.18),len=delta/sc
 if(!ring&&len<32&&len>1)len=33;if(ring&&t<.08&&len<32&&len>3)len=43;let mark=ring?'<circle r="9" fill="#ffffff55" stroke="#fff" stroke-width="6"/><circle r="9" fill="none" stroke="#dd3f0b" stroke-width="3.5"/><circle r="2.3" fill="#c93300"/>':''
 let d=Math.min(len-5,25),x=ring?-11:0
 let out=len<32?'':'<path d="M'+(-len)+' -4 H'+(x-d)+' V-12 L'+x+' 0 '+(x-d)+' 12 V4 H'+(-len)+'Z" stroke="white" stroke-width="3.2" stroke-linejoin="round" fill="#ed4912"/>'
 return '<g transform="translate('+b.x+','+b.y+') rotate('+ang+') scale('+sc+')" style="filter:drop-shadow(0px 1px 1px #411b0466)">'+mark+out+'</g>'
}
function overlay(){
 let out=''
 if(st.kind=='turn'&&t<.96){
  let coords=Array.from({length:40},(_,i)=>{let a=Math.PI/2*(t+(1-t)*i/39);return project(V([142*Math.cos(a),142*Math.sin(a),58]))})
  let line=coords.slice(0,-3).map(a=>a.x+','+a.y).join(' ')
  out='<polyline fill="none" points="'+line+'" stroke="white" stroke-width="12"/><polyline fill="none" points="'+line+'" stroke="#ed4912" stroke-width="7"/>'+arrow(coords[34],coords[39],false)
 }else if(t<.98&&st.kind!='turn'){
  let n=V(st.delta).normalize()
  for(let tip of st.tips){
   let b=project(V(tip)),a=project(V(tip).addScaledVector(n,st.gap*(1-t)))
   out+=st.kind=='remove'?arrow(b,a,false):arrow(a,b)
  }
 }
 if(st.slot||st.name=='Match the socket view'){
  for(let j=1;j<=8;j++){
   let p=project(V([4,j*2-9,1])),r=clamp(1.85*H*camera.zoom/(camera.top-camera.bottom)*.46,6,13)
   out+='<circle cx="'+p.x+'" cy="'+p.y+'" r="'+r+'" fill="'+(j==st.slot?'#ce4008':'#12314c')+'"/><text x="'+p.x+'" y="'+(p.y+r*.41)+'" fill="white" text-anchor="middle" font-family="Arial" font-weight="700" font-size="'+r*1.18+'">'+j+'</text>'
  }
 }
 draw.innerHTML=out
}
function redraw(){if(!valid)return;place(t);renderer.render(scene,camera);overlay()}
function labels(){
 $('play').innerHTML=running?ico('pause')+'Pause':(t>=.999?ico('reset')+'Replay':ico('play')+'Play')
 $('end').textContent=t>=.999?'Start view':'End view'
 $('slider').value=t*1000
}
function stop(){running=false;cancelAnimationFrame(raf);labels()}
function tick(now){t=clamp((now-zero)/spd,0,1);$('slider').value=t*1000;redraw();if(t===1)stop();else raf=requestAnimationFrame(tick)}
function play(){finishTour();if(!st.new.length||!renderer)return;if(running){stop();return}if(t>=.999)t=0;running=true;zero=performance.now()-t*spd;labels();raf=requestAnimationFrame(tick)}
function model(animate=false){
 if(!renderer)return
 valid=false
 if(oldG)scene.remove(oldG,moveG)
 if(prevG)ps.remove(prevG)
 oldG=make(st.base,false,ghost);moveG=make(st.new,true);scene.add(oldG,moveG)
 if(st.new.length){
  let prev=st.new
  if(st.kind=='screw')prev=[{...prev[0],p:[0,0,0],r:[[1,0,0],[0,1,0],[0,0,1]]}]
  prevG=make(prev,true);ps.add(prevG)
 }else prevG=null
 frame(animate)
}
function ui(){
 $('fit').hidden=!st.overview||!renderer
 let title=whole?'Close-up':'Whole step'
 $('fit').innerHTML=ico('full')+'<span>'+title+'</span>'
 $('fit').title=title;$('fit').setAttribute('aria-label',title)
 $('ghost').setAttribute('aria-pressed',ghost);$('smooth').setAttribute('aria-pressed',smooth);$('clicks').setAttribute('aria-pressed',!smooth)
}
function hash(){return clamp((parseInt(location.hash.replace(/^#s?/,''))||1)-1,0,data.length-1)}
const pad=n=>String(n).padStart(2,'0'),mobile=()=>matchMedia('(max-width:760px) and (orientation:portrait), (max-width:600px)').matches
function show(i){
 discardTour();stop();index=clamp(i,0,data.length-1);st=data[index];t=0;whole=false;ghost=false
 try{history.replaceState(null,'','#s'+(index+1))}catch{}
 $('where').textContent=(mobile()?'':'Step ')+(index+1)+' / '+data.length
 $('bar').style.width=(index+1)/data.length*100+'%'
 $('chapter').textContent=st.ch;$('skip').hidden=index!==0
 $('adult').hidden=!st.adult
 $('title').textContent=st.name
 $('step').innerHTML='<small>Step</small>'+pad(index+1)
 $('part').textContent=st.what
 $('label').textContent=st.kind=='screw'?'1 × screw':st.kind=='remove'?'Save this':st.new.length?'You need':index==0?'Before you start':'Look for'
 $('words').textContent=st.words
 $('check').hidden=!st.check;$('check').innerHTML=ico('check')+'<span>'+st.check+'</span>'
 $('mini').hidden=!st.new.length;document.querySelector('.take').classList.toggle('short',!st.new.length)
 $('gauge').hidden=st.kind!='screw';$('sheetbtn').innerHTML=ico('book')+'Open sheet '+pad(st.ref)
 $('toggle').hidden=st.variable!='strip'
 $('controls').hidden=!st.new.length||!renderer;$('hint').hidden=!$('controls').hidden
 $('prev').disabled=!index
 $('next').innerHTML=(index==data.length-1?'All steps':index==0?'Start building':'Next')+ico('right')
 $('number').value=index+1
 document.querySelector('.detail').scrollTop=0
 ui();labels();model(true)
}
$('play').onclick=play;$('slider').oninput=()=>{let q=+$('slider').value;finishTour();stop();t=q/1000;labels();redraw()}
$('end').onclick=()=>{finishTour();stop();t=t>=.999?0:1;labels();redraw()}
$('prev').onclick=()=>show(index-1);$('next').onclick=()=>index==data.length-1?openList():show(index+1)
$('reset').onclick=()=>{whole=false;ghost=false;ui();model()}
$('fit').onclick=()=>{whole=!whole;ui();frame()}
$('ghost').onclick=()=>{finishTour();ghost=!ghost;ui();if(!renderer)return;scene.remove(oldG);oldG=make(st.base,false,ghost);scene.add(oldG);redraw()}
for(let [id,f] of [['more',1.28],['less',1/1.28]])$(id).onclick=()=>{if(!renderer)return;finishTour();camera.zoom=clamp(camera.zoom*f,.14,22);camera.updateProjectionMatrix();redraw()}
for(let id of ['clicks','smooth'])$(id).onclick=()=>{smooth=id=='smooth';try{localStorage.f86strip=id}catch{}ui();model()}
const pages=['Tools and safety','Felt patterns','Wire lengths','Round pivots','Sensor wiring','Brake switches','Slider','Push buttons','Tubes and post C','Long lever','Flaps lever','Front plates','Throttle stops','Throttle wiring','Case halves','Posts A and B','Socket positions','Lid and labels','Windows tests','Screw chart']
pages.forEach((name,i)=>$('sheetno').add(new Option(pad(i+1)+' · '+name,i+1)))
function page(n){
 finishTour();stop();$('sheetno').value=n;$('sprev').disabled=n==1;$('snext').disabled=n==20
 $('page').src=paper[n-1];$('page').alt=pages[n-1];$('page').classList.remove('big');$('big').innerHTML=ico('plus')
 if(!$('pages').open)$('pages').showModal()
 $('paper').scrollTo(0,0)
}
$('big').onclick=$('page').onclick=()=>{$('big').innerHTML=ico($('page').classList.toggle('big')?'minus':'plus')}
$('sheetbtn').onclick=()=>page(st.ref);$('gauge').onclick=()=>page(20)
$('sheetno').onchange=e=>page(+e.target.value);$('sprev').onclick=()=>page(+$('sheetno').value-1);$('snext').onclick=()=>page(+$('sheetno').value+1)
$('about').onclick=()=>{finishTour();stop();$('help').showModal()}
$('number').max=data.length
let groups=new Map(),links=[]
data.forEach((s,i)=>{
 let g=groups.get(s.ch)
 if(!g){g=document.createElement('details');g.innerHTML='<summary>'+s.ch+'<small>Step '+pad(i+1)+'</small></summary>';$('list').append(g);groups.set(s.ch,g)}
 let b=document.createElement('button');b.innerHTML='<b>'+pad(i+1)+'</b>'+s.name;b.onclick=()=>{$('steps').close();show(i)};g.append(b);links.push(b)
})
function openList(){
 finishTour();stop();$('number').value=index+1
 groups.forEach((g,k)=>g.open=k==st.ch)
 links.forEach((b,i)=>b.classList.toggle('active',i==index))
 $('steps').showModal();links[index].scrollIntoView({block:'center'});$('steps').querySelector('.cross').focus({preventScroll:true})
}
$('index').onclick=openList;$('jump').onsubmit=e=>{e.preventDefault();$('steps').close();show(+$('number').value-1)}
document.querySelectorAll('dialog').forEach(d=>{d.querySelector('.cross').onclick=()=>d.close();d.onclick=e=>{if(e.target==d)d.close()}})
window.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]'))return
 if(e.target.tagName=='INPUT'&&e.key.startsWith('Arrow'))return
 if(e.key=='ArrowRight')$('next').click()
 else if(e.key=='ArrowLeft')$('prev').click()
 else if(e.key.toLowerCase()=='z')$('zoomPath').click()
 else if(e.key.toLowerCase()=='r')$('reset').click()
 else if(e.key==' '&&e.target.tagName!='BUTTON'){e.preventDefault();play()}
})
window.addEventListener('hashchange',()=>show(hash()))
show(hash())
new ResizeObserver(()=>{if(st){$('where').textContent=(mobile()?'':'Step ')+(index+1)+' / '+data.length;if(W!==bench.clientWidth||H!==bench.clientHeight)frame(!!tour)}}).observe(bench)
