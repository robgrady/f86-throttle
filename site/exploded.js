import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {createParts} from './exploded-scene.js'
import {width,height,zones,wireColor,catalog,portrait} from './exploded-data.mjs'

const $=id=>document.getElementById(id),v=(...a)=>new T.Vector3(...a)
const labelFor=z=>zones.find(a=>a[0]===z)[1]
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const pose=t=>t===0?'Assembled':t===48?'Open case':t===100?'All parts':t+'% separated'
const wireId=p=>p.id+' · '+p.color+' · '+p.cm+' cm'
const dot=c=>'<i class="swatch" style="background:'+wireColor[c]+'"></i>'
const point=(x,y)=>v(x-width/2,height/2-y,0)
const spreadLabel=(p)=>p.wire?p.name+' · '+wireId(p):p.name
export function installExploded({data,make,light,ico,go,pause,step,smooth}){
 const dialog=$('xview'),canvas=$('xcanvas'),stage=$('xviewport'),side=$('xside')
 const mobile=matchMedia('(max-width:980px)'),section=$('xsection'),list=$('xrows'),slider=$('xslider')
 const cam=new T.OrthographicCamera(-1,1,1,-1,.1,9000),scene=new T.Scene()
 const ray=new T.Raycaster(),pointer=new T.Vector2(),tmp=new T.Box3()
 let controls,renderer,model,variant,parts=[],selected=null,trace=false,value=100,filter='all',visible=[],pickMeshes=[]
 let started=false,anim=0,update=0,drag=null,hover=null,labels=[],posterURL,writing=false,turn=false
 const target=v()
 const range=()=>Math.max(1,stage.clientWidth)/Math.max(1,stage.clientHeight)
 const buttons=[...document.querySelectorAll('[data-pose]')]
 const tall=()=>range()<.90
 function diagramPoint(z,x,y,i=0){
  if(!tall()||section.value&&section.value!=='L')return point(x,y)
  const [a,b]=portrait(z,x,y,i,section.value)
  return v(a-(section.value?280:484),(section.value?435:755)-b,0)
 }
 const matched=()=>parts.filter(p=>!section.value||p.z===section.value)
 const toScreen=pt=>{
  const a=pt.clone().project(cam)
  return [(a.x+1)*stage.clientWidth/2,(1-a.y)*stage.clientHeight/2]
 }
 function render(){
  update=0
  if(!renderer||!dialog.open)return
  renderer.render(scene,cam)
  placeLabels()
 }
 function schedule(){if(!writing&&!update)update=requestAnimationFrame(render)}
 function init(){
  if(!started){
   started=true
   light(scene,cam)
   try{
    renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
    renderer.setPixelRatio(Math.min(2,devicePixelRatio||1))
    cam.position.set(0,0,3400)
    controls=new OrbitControls(cam,canvas)
    controls.minZoom=.22;controls.maxZoom=44;controls.screenSpacePanning=true
    controls.addEventListener('change',schedule)
    controls.addEventListener('start',()=>{stop();hideTip()})
   }catch(e){$('xerror').hidden=false;console.warn(e)}
  }
  if(!model||variant!==smooth()){
   model?.dispose()
   variant=smooth()
   if(renderer)model=createParts({make,data,smooth:variant,scene})
   parts=model?.parts||catalog(data,variant)
   pickMeshes=[]
   model?.root.traverse(m=>{if(m.isMesh)pickMeshes.push(m)})
   if(selected)selected=parts.find(p=>p.id===selected.id)
  }
 }
 function panel(show){
  side.hidden=!show;$('xfinder').setAttribute('aria-expanded',show)
  schedule()
 }
 function clearView(){
  if(!controls)return
  controls.target.set(0,0,0);cam.up.set(0,1,0);cam.position.set(0,0,3400);cam.zoom=1;controls.update()
 }
 function layout(reset=false){
  if(!renderer||!dialog.open)return
  writing=true
  if(reset)clearView()
  // Fit the whole dynamic envelope and preserve the orbit angle while scrubbing.
  const a=range(),z=section.value
  const u=cam.position.clone().sub(controls.target).normalize()
  const focused=z&&value===100&&!trace
  let w,h
  if(focused){
   const [,,x,y,zw,zh]=zones.find(b=>b[0]===z)
   target.copy(point(x+zw/2,y+zh/2));w=zw+36;h=zh+36
   if(tall()&&z==='L'){target.set(0,0,0);w=585;h=890}
  }else{
   tmp.makeEmpty()
   for(const p of parts)tmp.union(p.bounds)
   tmp.getCenter(target)
   const size=tmp.getSize(v())
   w=size.x*1.09;h=size.y*1.09
   if(selected?.wire&&trace){
    selected.bounds.getCenter(target)
    const span=selected.bounds.getSize(v())
    w=Math.max(165,span.x+120)
    h=Math.max(185,span.y+124)
   }
   if(value>48){
    const t=T.MathUtils.smoothstep(value,48,100)
    target.lerp(v(),t)
    w=T.MathUtils.lerp(w,tall()?1002:width+38,t);h=T.MathUtils.lerp(h,tall()?1540:height+30,t)
   }
  }
  const span=Math.max(w/a,h)
  cam.top=span/2;cam.bottom=-span/2;cam.left=-span*a/2;cam.right=span*a/2
  if(reset||turn){
   controls.target.copy(target)
   cam.position.copy(target).addScaledVector(u,3400)
  }
  cam.updateProjectionMatrix();controls.update()
  writing=false;schedule()
 }
 function resize(){
  if(!dialog.open||!renderer)return
  renderer.setSize(stage.clientWidth,stage.clientHeight,false)
  if(model&&model.vertical!==tall()){
   model.vertical=tall()
   model.place(value/100,tall(),section.value);setLabels()
  }
  layout()
 }
 function addLabel(cls,text,q,z,wire){
  const b=document.createElement(z||wire?'button':'span')
  b.className=cls;b.innerHTML=text
  if(z){b.dataset.zone=z;b.title='Zoom to '+labelFor(z);b.onclick=()=>focusZone(section.value===z?'':z)}
  if(wire){b.title='Trace '+wire.name;b.onclick=()=>select(wire)}
  $('xlabels').append(b)
  labels.push({b,q})
 }
 function setLabels(){
  labels=[];$('xlabels').replaceChildren()
  if(!model)return
  if(trace&&selected?.wire){
   const w=selected,ps=w.group.children[0].geometry.attributes.position
   for(const [i,t] of [[0,w.from],[ps.count-1,w.to]])addLabel('xpin',t,v().fromBufferAttribute(ps,i))
  }else if(value===100){
   for(const [z,title,x,y] of zones){
    if(section.value&&section.value!==z)continue
    addLabel('xzone','<b>'+z+'</b>'+title,z==='L'&&tall()?(section.value?v(-274,408,0):v(-470,-447,0)):diagramPoint(z,x+6,y+13),z)
   }
   for(const p of matched().filter(p=>p.wire)){
    const q=diagramPoint('L',p.x,p.y,+p.id.slice(1)-1)
    const dx=tall()&&!section.value?167:204
    addLabel('xtext',p.from,q.clone().add(v(-dx,0,0)),null,p)
    addLabel('xtext',p.to+' · '+p.cm+' cm',q.clone().add(v(dx,0,0)),null,p)
   }
   for(const p of matched().filter(p=>!p.wire&&!p.spec&&!p.ferrule)){
    addLabel('xpart',p.name,diagramPoint(p.z,p.x,p.y+p.screen[3]/2+8))
   }
  }
 }
 function placeLabels(){
  const px=stage.clientHeight*cam.zoom/(cam.top-cam.bottom)
  const facing=cam.getWorldDirection(v()).z<-.994
  const used=[],W=stage.clientWidth,H=stage.clientHeight
  for(const {b,q} of labels){
   const zone=b.classList.contains('xzone'),pin=b.classList.contains('xpin'),detail=b.classList.contains('xpart')
   const [x,y]=toScreen(q)
   b.hidden=!pin&&(!facing||px<(zone?.235:detail?1.08:section.value==='L'?.32:.51)||x<0||y<0||x>W||y>H)
   if(b.hidden)continue
   const w=b.offsetWidth,h=b.offsetHeight
   const left=clamp(x-(zone?0:w/2),3,W-w-3),top=clamp(y-(pin?h*1.2:h/2),3,H-h-3)
   const rect=[left,top,left+w,top+h]
   if(pin&&used.some(([a,b,c,d])=>left<c+2&&left+w>a-2&&top<d+1&&top+h>b-1)){
    const edge=used[0]
    rect[1]=edge[3]+h+5<H?edge[3]+4:edge[1]-h-4
    rect[3]=rect[1]+h
   }
   if(!pin&&used.some(([a,b,c,d])=>left<c+2&&left+w>a-2&&top<d+1&&top+h>b-1)){b.hidden=true;continue}
   used.push(rect)
   b.style.left=left+'px';b.style.top=rect[1]+'px'
  }
 }
 function tint(){
  model?.emphasize(selected?.id,trace)
  if(model){
   for(const p of parts)p.group.visible=!section.value||p.z===section.value
   model.guides.visible=value===100&&!section.value&&!selected&&!tall()
  }
  schedule()
 }
 function setPose(n,reset=false){
  value=clamp(Math.round(n),0,100)
  if(value!==100)section.value=''
  slider.value=value;slider.setAttribute('aria-valuetext',pose(value))
  $('xamount').textContent=value+'%'
  buttons.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pose===value))
  model?.place(value/100,tall(),section.value)
  setLabels()
  if(model)model.guides.visible=value===100&&!section.value&&!selected&&!tall()
  layout(reset)
 }
 function pickFilter(which){
  filter=which
  for(const b of $('xfilters').children)b.setAttribute('aria-pressed',b.dataset.filter===filter)
  populate()
 }
 function stop(){
  cancelAnimationFrame(anim);anim=0;turn=false
  $('xplay').innerHTML=ico('play')
 }
 function showTrace(active){
  trace=active;$('xtrace').setAttribute('aria-pressed',active)
  $('xhelp').textContent=active?'Tap a wire to trace both ends. Choose a step to see how it fits.':'Drag to turn · Pinch or scroll to zoom · Tap a part to open its step'
 }
 function detail(){
  const p=selected,box=$('xdetail')
  box.hidden=!p;box.replaceChildren()
  if(p){
   const lead=p.wire
   box.classList.toggle('xlead',!!lead)
   box.innerHTML='<strong>'+(lead?dot(p.color):'')+spreadLabel(p)+'</strong>'
   const link=(n,text)=>{
    const b=document.createElement('button');b.textContent=text+' '+n+' →';b.onclick=()=>jump(n)
    if(n===p.step)b.className='primary'
    box.append(b)
   }
   if(lead)link(p.cut,'Cut')
   link(p.step,lead?'Fit':'Step')
   if(lead)link(p.end,'Connect')
   const c=document.createElement('button');c.className='xclear';c.innerHTML=ico('x');c.setAttribute('aria-label','Clear highlight')
   c.onclick=()=>select(null);box.append(c)
  }
  for(const row of list.children)if(row.matches('.xrow'))row.classList.toggle('active',!!p&&row.dataset.id===String(p.id))
  tint()
 }
 function select(p){
  stop();hideTip()
  selected=p
  if(p&&mobile.matches)panel(false)
  if(p?.wire){
   section.value='';showTrace(true);setPose(48,true)
  }else if(p){
   section.value=p.z;showTrace(false);setPose(100,true)
  }
  if(!p)layout(true)
  setLabels();detail()
 }
 function focusZone(z){
  stop();hideTip();selected=null;showTrace(false)
  section.value=z;setPose(100,true)
  $('xquery').value='';pickFilter('all');detail()
  if(mobile.matches)panel(false)
 }
 function resetPose(n,wire=false){
  stop();hideTip();selected=null;section.value='';showTrace(wire)
  $('xquery').value='';pickFilter(wire?'wires':'all')
  setPose(n,true);detail()
 }
 function jump(n){
  dialog.close();go(n-1)
 }
 function populate(){
  const q=$('xquery').value.toLowerCase().trim()
  const all=q?parts:matched()
  visible=all.filter(p=>{
   if(filter==='wires'&&!p.wire||filter==='screws'&&!p.spec||filter==='parts'&&(p.wire||p.spec))return false
   const key=[p.name,p.spec,'Step '+p.step,p.color,p.wire?wireId(p)+' Step '+p.cut+' Step '+p.end:'',labelFor(p.z),p.wire&&p.to.replace('.', ' position '),p.spec?'screw ATK1'+p.spec:''].join(' ').toLowerCase()
   return q.split(/\s+/).every(k=>key.includes(k))
  })
  $('xcount').textContent=visible.length?visible.length+' results · Choose a name or step':'No matches. Try a color, name or screw code.'
  let last=''
  list.replaceChildren()
  for(const p of visible){
   if(p.z!==last){
    const h=document.createElement('h3');h.textContent=p.z+'  /  '+labelFor(p.z);list.append(h);last=p.z
   }
   const row=document.createElement('div');row.className='xrow';row.dataset.id=p.id
   row.classList.toggle('active',p===selected)
   const b=document.createElement('button')
   b.innerHTML=(p.wire?dot(p.color):'')+'<span>'+p.name+(p.wire?'<small>'+wireId(p)+'</small>':p.spec?'<small>ATK1'+p.spec+'</small>':'')+'</span>'
   b.title=p.wire?'Trace both ends':'Highlight in 3D'
   b.onclick=()=>select(selected===p?null:p)
   const link=document.createElement('button')
   link.className='xgo';link.textContent=p.step+' →'
   link.setAttribute('aria-label','Open step '+p.step+' for '+p.name);link.onclick=()=>jump(p.step)
   row.append(b,link);list.append(row)
  }
  list.scrollTop=0
 }
 function hit(e){
  const b=canvas.getBoundingClientRect()
  pointer.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2)
  ray.setFromCamera(pointer,cam)
  const hits=ray.intersectObjects(pickMeshes.filter(m=>m.userData.item.group.visible&&(!trace||m.userData.item.wire)),false)
  if(hits.length)return hits[0].object.userData.item
  // A little screen-space tolerance helps fingers pick small screws and wires.
  if(value===100&&cam.getWorldDirection(v()).z<-.994){
   let dist=e.pointerType==='touch'?19:8,near=null
   for(const p of matched()){
    const [x,y]=toScreen(diagramPoint(p.z,p.x,p.y,p.wire?+p.id.slice(1)-1:0))
    const delta=Math.hypot(e.clientX-b.left-x,e.clientY-b.top-y)
    if(delta<dist){dist=delta;near=p}
    if(p.wire){
     const r=stage.clientHeight*cam.zoom/(cam.top-cam.bottom)
     const scale=tall()?(section.value?.93:.73):1
     const u=(e.clientX-b.left-x)/(p.w*r*scale)+.5
     if(u>=0&&u<=1){
      const gap=Math.abs(e.clientY-b.top-y-5*r*scale*Math.sin(2*Math.PI*u))
      if(gap<dist){dist=gap;near=p}
     }
    }
   }
   return near
  }
  return null
 }
 function hideTip(){hover=null;$('xtip').hidden=true;canvas.style.cursor=''}
 canvas.addEventListener('pointerdown',e=>{drag=drag?null:[e.clientX,e.clientY]})
 canvas.addEventListener('pointercancel',()=>{drag=null;hideTip()})
 canvas.addEventListener('pointerup',e=>{
  const prev=drag;drag=null
  if(!prev||e.button!==0||Math.hypot(e.clientX-prev[0],e.clientY-prev[1])>5)return
  const p=hit(e)
  if(!p){if(selected)select(null);return}
  if(p.wire)select(p)
  else jump(p.step)
 })
 canvas.addEventListener('pointerleave',hideTip)
 canvas.addEventListener('pointermove',e=>{
  if(e.buttons||e.pointerType==='touch'||anim)return
  const p=hit(e)
  if(!p){hideTip();return}
  const tip=$('xtip')
  if(hover!==p){
   hover=p;canvas.style.cursor='pointer';tip.hidden=false
   tip.innerHTML='<b>'+p.name+'</b><small>'+(p.wire?wireId(p)+' · Trace wire':labelFor(p.z)+' · Step '+p.step+' →')+'</small>'
  }
  const b=stage.getBoundingClientRect()
  tip.style.left=clamp(e.clientX-b.left+12,4,b.width-tip.offsetWidth-4)+'px'
  tip.style.top=clamp(e.clientY-b.top+12,4,b.height-tip.offsetHeight-4)+'px'
 })
 function togglePlay(){
  if(anim){stop();return}
  const start=value,goal=value>=99?0:100,t0=performance.now()
  resetPose(start)
  turn=true
  function tick(t){
   let f=clamp((t-t0)/(Math.max(1200,Math.abs(goal-start)*36)),0,1)
   setPose(start+(goal-start)*f)
   if(f===1)stop()
   else anim=requestAnimationFrame(tick)
  }
  $('xplay').innerHTML=ico('pause')
  anim=requestAnimationFrame(tick)
 }
 function open(){
  if(dialog.open)return
  pause()
  dialog.showModal()
  panel(!mobile.matches)
  init()
  $('xreturn').querySelector('span').textContent='Step '+step()
  $('xreturn').setAttribute('aria-label','Back to step '+step())
  try{history.replaceState(null,'','#exploded'+(step()>1?'-s'+step():''))}catch{}
  resetPose(100);resize()
  if(!renderer)panel(true)
 }
 dialog.addEventListener('close',()=>{
  stop();hideTip()
  if(location.hash.startsWith('#exploded'))try{history.replaceState(null,'','#s'+step())}catch{}
 })
 $('xreturn').onclick=()=>dialog.close()
 $('xplay').onclick=togglePlay
 $('seeAll').onclick=open
 $('xposter').onclick=e=>{
  if($('xfile').textContent){
   if(!posterURL){
    const raw=atob($('xfile').textContent)
    const bytes=new Uint8Array(raw.length)
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
    posterURL=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
   }
   e.currentTarget.href=posterURL
  }
 }
 slider.oninput=()=>{
  stop();hideTip()
  if(selected||section.value||trace){
   selected=null;section.value='';showTrace(false);pickFilter('all');detail()
  }
  turn=true;setPose(+slider.value);turn=false
 }
 for(const b of buttons)b.onclick=()=>resetPose(+b.dataset.pose)
 $('xfit').onclick=()=>resetPose(100)
 $('xtrace').onclick=()=>{resetPose(trace?100:48,!trace);panel(trace)}
 $('xfinder').onclick=()=>{panel(side.hidden);if(!side.hidden)$('xquery').focus()}
 $('xquery').oninput=populate
 for(const b of $('xfilters').children)b.onclick=()=>{
  if(section.value){section.value='';selected=null;setPose(100,true);detail()}
  pickFilter(b.dataset.filter)
 }
 for(const [id,gain] of [['xout',.74],['xin',1/.74]])$(id).onclick=()=>{
  if(!renderer)return
  stop();cam.zoom=clamp(cam.zoom*gain,.22,44);cam.updateProjectionMatrix();schedule()
 }
 for(const [z,name] of zones)section.add(new Option(z+' · '+name,z))
 section.onchange=()=>focusZone(section.value)
 new ResizeObserver(resize).observe(stage)
 mobile.addEventListener('change',()=>panel(!mobile.matches))
 return open
}
