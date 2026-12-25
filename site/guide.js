import {lookup, titles, screwRow, pdfName} from './guide-data.mjs'

const $=id=>document.getElementById(id)
const colors={red:'#d3352d',yellow:'#f5c91c',green:'#138655',blue:'#2067bb',black:'#202c36',white:'#fff'}
const dot=color=>'<i class="swatch" style="background:'+colors[color.toLowerCase()]+'"></i>'
const chart=(items,active=-1)=>'<span class="cells">'+items.map(([label,color],i)=>
 '<span class="'+(i===active?'current':'')+'"><small>'+label+'</small><strong>'+(color?dot(color)+color:'Empty')+'</strong></span>').join('')+'</span>'

// A viewport onto an existing illustration, using the PDF's 612 × 792 pt coordinates.
// The nested viewport clips the rest of the page at every screen aspect ratio.
function picture([x,y,w,h]){
 return `<svg class="sample" aria-hidden="true" viewBox="0 0 ${w} ${h}"><svg width="${w}" height="${h}" overflow="hidden"><image x="${-x}" y="${-y}" width="612" height="792"/></svg></svg>`
}
function example(box,title,tip){
 return picture(box)+'<span class="caption"><strong>'+title+'</strong>'+tip+'</span>'
}
const heads=['Countersunk','Round','Flange','Socket','Self-tapping']
const headShapes=['M2 2h4l8 8v6l-8 8H2z','M11 1a10 12 0 0 0 0 24z','M8 3a7 10 0 0 0 0 20V3M8 0h4v26H8z','M1 3h14v20H1V16h7v-6H1z','M10 2a9 11 0 0 0 0 22z']
function screwHeads(){
 return '<span class="heads">'+heads.map((name,i)=>`<span><svg aria-hidden="true" viewBox="0 0 46 26"><path fill="currentColor" d="${headShapes[i]} ${i===4?'M10 7l34 6-34 6z':'M10 8h31v10H10z'}"/><path d="M20 8l-3 10m9-10-3 10m9-10-3 10m9-10-3 10" stroke="white" stroke-width="1.5"/></svg>${name}</span>`).join('')+'</span>'
}
// Redraw the four actions with the wire color for this leg.
function foldDiagram(color){
 const wire=colors[color.toLowerCase()]
 const actions=['Strip 5 mm','Fold back','Slide on','Press flat']
 const drawings=actions.map((action,i)=>`<svg aria-hidden="true" viewBox="0 0 86 28">
  <path d="M3 13h30v7H3Z" fill="${wire}" stroke="#294458" stroke-width=".6"/>
  <path d="${i===0?'M33 16h38':i===3?'M33 16h28':'M33 16h28a5 5 0 0 0 0-10H48'}" stroke="#b55617" stroke-width="2.8" fill="none"/>
  ${i>=2?'<path d="M44 19h38" stroke="#263e50" stroke-width="2.6"/>':''}
  ${i===0?'<path stroke="#00756e" d="M33 6h38M33 3v6m38-6v6"/>':'<rect x="37" y="'+(i===3?13:9)+'" width="20" height="'+(i===3?7:13)+'" fill="#aac1cc" fill-opacity=".8" stroke="#375269" rx="1.5"/>'}
  ${i===3?'<path fill="none" stroke="#00655b" stroke-width="2" d="M47 0v10m-4-5 4 5 4-5"/>':''}
 </svg>`)
 return '<span class="fold"><span>'+drawings.join('')+'</span><span>'+actions.map(s=>'<span>'+s+'</span>').join('')+'</span></span>'
}
function socketGrid(steps,n){
 const rows=Array.from({length:8},(_,r)=>[8-r,'—','—','—'])
 for(let j=202;j<=212;j++){
  const step=steps[j-1], [id,number]=step.name.split(' · position ')
  const [color,wire]=step.what.split(' · ')
  rows[8-number][['H2','H5','H7'].indexOf(id)+1]=`<span class="${j===n?'current':''}">${dot(color)}<span class="sr">${color} </span>${wire}</span>`
 }
 return '<span class="pinout"><b>Slot</b><b>H2</b><b>H5</b><b>H7</b>'+rows.map(row=>'<span class="pinrow">'+row.map(c=>'<span>'+c+'</span>').join('')+'</span>').join('')+'</span>'
}
function diagram(a,n,steps,smooth){
 const {title,tip,crop}=a
 if(crop)return example(crop,title,tip)
 const name=steps[n-1].name
 switch(a.figure){
  case 'heads':return screwHeads()+'<span>Measure countersunk screws from the flat top to the tip. For the other heads, start underneath the head.</span>'
  case 'cuts':{
   const cuts=n===15?['Black 20','Black 20']:[...steps[n-1].words.matchAll(/(\d+) cm (\w+)/g)].map(([,cm,c])=>c+' '+cm)
   return '<strong>'+name.split(' · ')[1]+' · cut list</strong><span class="cuts">'+cuts.map(s=>{
    const [color,cm]=s.split(' ')
    return '<span>'+dot(color)+color+'<b>'+cm+' cm</b></span>'
   }).join('')+'</span>'
  }
  case 'sensor':{
   const start=n<29?26:39
   const legs=['Left','Middle','Right'].map((leg,i)=>[leg,steps[start-1+i].what.split(' ')[0]])
   return '<strong>'+title+' · grooves down</strong>'+chart(legs,n-start)+foldDiagram(legs[n-start][1])
  }
  case 'switch':return '<strong>'+title+'</strong>'+chart([['Top',n<45?'Red':'Green'],['Middle','Black'],['Bottom',null]],n<45?n-43:n-46)
  case 'tube':return '<strong>'+title+' · leave at the grip</strong>'+chart(n===87?[['9 cm','Red'],['9 cm','Green']]:[['9 cm','Yellow'],['9 cm','Green'],['2 cm','Black']])
  case 'strip':return smooth?example([170,126,132,43],'Smooth travel','Use the NO DETENTS strip for one smooth range.'):example([30,124,133,48],'Three clicks','Use 3 DETENTS for the OFF, START and IDLE positions.')
  case 'bundles':return '<strong>'+title+'</strong><span class="bundles">'+[['Throttle','Red','Blue','White'],['Flaps','Red','Black','Green'],['Buttons','Green','Black','Yellow'],['Brake','Red','Green']].map(([label,...w])=>'<span>'+label+' '+w.map(c=>dot(c)+'<span class="sr">'+c+'</span>').join('')+'</span>').join('')+'</span>'
  case 'socket':return n===201?example([44,194,92,99],'Match this view first','Socket opening on the left. The green mark shows slot 1.'):'<strong>Count up from the bottom · 1 to 8</strong>'+socketGrid(steps,n)
  case 'test':{
   if(n===233)return '<strong>'+title+'</strong><span class="results">'+['H2','H5','H7'].map(id=>'<span>'+id+' → '+id+'</span>').join('')+'</span>'
   if(n===234)return '<strong>Windows + R &nbsp; → &nbsp; joy.cpl &nbsp; → &nbsp; Enter</strong><span>Choose the physical controller, then Properties → Test.</span>'
   if(n===241)return '<strong>'+title+'</strong><span>Unplug USB before checking wires. Check H2 and post A for the axes. Check C and B if all four buttons fail.</span>'
   return '<strong>Windows · physical controller</strong><span class="results">'+
    ['Z axis','Y Rotation','Button 3','Button 5','Button 6','Button 8'].map((item,i)=>'<span class="'+(235+i===n?'current':'')+'">'+item+'</span>').join('')+'</span>'
  }
 }
}

// Highlight the printed paragraph, table row, or exact socket cell for this step.
// The original sheets and downloadable PDF stay unmodified.
function focus(n,s,page){
 const row=(y,h,text)=>({box:[30,y,552,h],text})
 if(page===20&&s.kind==='screw')return row(244+24*screwRow(s),23,s.what+' · Use a ruler. Only measure on paper printed at actual size.')
 if(page!==s.ref)return null
 if(n===18||n===31)return row(251,62,'Try the cork with the backing on. If you only have 18 mm discs, check with the supplier before peeling.')
 if(n===43||n===44||n===46||n===47)return row(n<45?398:422,24,s.what+'. '+s.words)
 if(n===191)return row(695,46,s.words)
 if(n===2)return row(177,35,'Measure with a ruler. To use the length chart on paper, print at 100% and check the 50 mm line.')
 if(page===3)return row(284+(n-7)*31,29,s.words.split('.')[0]+'.')
 if(page===5)return {box:[197+117*(n<29?n-26:n-39),327+(n<29?0:31),116,27],text:s.ch+' · '+s.what+'. '+instruction(n,s)}
 if(page===17){
  if(n===201)return row(194,98,s.words)
  if(n===213)return row(299,236,'Read each wire tag. Leave every dash empty. Check six wires on H2, two on H5 and three on H7.')
  let [id,number]=s.name.split(' · position ')
  return {box:[74+169*['H2','H5','H7'].indexOf(id),325+(8-number)*26.25,169,26],text:s.name+' · '+s.what+'. Count from the bottom up.'}
 }
 if(n>=235&&n<=240)return row(358+(n-235)*31,30,s.name+' · '+s.words)
 if(n===241)return row(558,67,'Unplug USB before checking the wiring. Review the troubleshooting instructions below.')
 return lookup(n).passage
}

export function instruction(n,s){
 if(n===1)return 'Read each step. Tap Play when it appears. Fit the real part, then tap Next. Keep USB unplugged.'
 if(n===2)return 'Sort each screw size into its own cup. Use a ruler for length. Tap Instructions to see every size and count.'
 if(n>=7&&n<=15)return s.words.replace(' See sheet 03 for all cuts.','')
 if(s.ref===5)return 'Face the back toward you. Strip 5 mm and twist the strands. Fold the copper over the tiny metal tube. Slide it onto the '+s.name.split(' ')[2]+' leg and press it flat in the groove.'
 if(n===201)return 'Opening left, slots right. Count up from 1 at the bottom. Check each contact against the unplugged hub. Stop if your socket differs.'
 if(n>=202&&n<=212&&s.slot!==1)return 'Check the tag. Count up to '+s.slot+' from the bottom. Seat the wire fully. Check for stray strands.'
 if(n===165)return 'Keep the teeth at the top. Turn just the peg until its flat edge points right.'
 if(n===213)return 'Compare all 11 wires with the chart. Check posts A and B and the hub contacts. Stop if a slot is uncertain or a strand has come loose.'
 if(n>=237&&n<=240)return s.words.replace('checking sheet 17','checking the wires on page 17')
 if(n===241)return s.words.replace(' Sheet 19 has the troubleshooting checks.','')
 return s.words
}

export function createGuide(steps,images,pause){
 let n=1,s=steps[0],pdfUrl=pdfName
 const offline=$('pdfdata').textContent
 function link(anchor,page){
  const target=()=>pdfUrl+'#page='+page
  anchor.href=target()
  anchor.title='Open the illustrated PDF at page '+page+' of 20 in a new tab'
  anchor.setAttribute('aria-label',anchor.title)
  anchor.onclick=()=>{
   pause()
   if(offline&&pdfUrl===pdfName){
    // Decode the standalone copy only when the reader requests it.
    const raw=atob(offline),bytes=new Uint8Array(raw.length)
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
    pdfUrl=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
   }
   anchor.href=target()
  }
 }
 function update(step,smooth){
  n=step;s=steps[n-1]
  const info=lookup(n),button=$('illustration')
  button.classList.toggle('pictured',!!info.crop||info.figure==='strip'||n===201)
  button.dataset.page=s.ref
  button.title='See the highlighted instructions on page '+s.ref
  button.innerHTML=diagram(info,n,steps,smooth)
  const img=button.querySelector('image')
  if(img)img.setAttribute('href',images[info.imagePage-1])
  $('sheetlabel').textContent='Instructions · p. '+s.ref
  link($('pdfbtn'),s.ref)
  checkHeight()
 }
 const detail=document.querySelector('.detail')
 const readMore=$('readmore')
 function checkHeight(){
  readMore.hidden=detail.scrollHeight<=detail.clientHeight+9
 }
 readMore.onclick=()=>detail.scrollBy(0,Math.floor(detail.clientHeight*.86))
 const observer=new ResizeObserver(checkHeight)
 observer.observe(detail)
 observer.observe($('illustration'))
 const select=$('sheetno')
 titles.forEach((title,i)=>select.add(new Option((i+1)+' · '+title,i+1)))
 function center(){
  const scroller=$('paper'),mark=$('mark')
  if(mark.hidden){scroller.scrollTo(0,0);return}
  const viewport=scroller.getBoundingClientRect(),r=mark.getBoundingClientRect()
  scroller.scrollBy(r.left-viewport.left+(r.width-scroller.clientWidth)/2,r.top-viewport.top+(r.height-scroller.clientHeight)/2)
 }
 function page(p){
  pause()
  select.value=p;$('sprev').disabled=p===1;$('snext').disabled=p===titles.length
  $('coverLinks').hidden=p!==1
  $('page').src=images[p-1];$('page').alt='Page '+p+' · '+titles[p-1]
  $('spread').classList.remove('big');$('big').setAttribute('aria-pressed','false')
  const block=focus(n,s,p)
  $('excerpt').classList.toggle('ruler',p===20)
  $('mark').hidden=$('excerpt').hidden=!block
  if(block){
   const [x,y,w,h]=block.box
   Object.assign($('mark').style,{left:x/612*100+'%',top:y/792*100+'%',width:w/612*100+'%',height:h/792*100+'%'})
   $('excerpt').textContent=block.text
  }
  if(!block&&p===20){
   $('excerpt').textContent='Use a ruler. The length lines are only for paper printed at actual size.'
   $('excerpt').hidden=false
  }
  link($('pagepdf'),p)
  if(!$('pages').open)$('pages').showModal()
  center()
 }
 $('big').onclick=$('page').onclick=()=>{
  const big=$('spread').classList.toggle('big')
  $('big').setAttribute('aria-pressed',String(big))
  if(!$('mark').hidden)center()
 }
 $('illustration').onclick=$('sheetbtn').onclick=()=>page(s.ref)
 $('gauge').onclick=()=>page(20)
 select.onchange=()=>page(+select.value)
 $('sprev').onclick=()=>page(+select.value-1)
 $('snext').onclick=()=>page(+select.value+1)
 return update
}
