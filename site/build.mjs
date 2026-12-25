import {catalog,wires} from './exploded-data.mjs'
import { lookup, screwRow, pdfName, titles } from './guide-data.mjs'
import { build } from 'esbuild'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import { strict as assert } from 'node:assert'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
process.chdir(dirname(fileURLToPath(import.meta.url)))
const require=createRequire(import.meta.url)
const text=file=>readFile(file,'utf8')
const buf=await readFile('data/steps.json.gz')
const steps=JSON.parse(gunzipSync(buf))
const geo=await text('data/meshes.json')
const meshes=JSON.parse(geo)
const primitives=new Set(['screw','wire','ball','box','cyl'])
assert.equal(steps.length,241)
assert.equal(steps.at(-1).base.filter(o=>o.k=='screw').length,86)
for(const [i,s] of steps.entries()){
 const entry=lookup(i+1)
 assert.equal(entry.page,s.ref,'Wrong guide page for step '+(i+1))
 assert(titles[entry.page-1] && (!entry.paragraph || entry.passage?.text))
 if(typeof entry.figure==='number')assert(entry.crop,'No diagram for step '+(i+1))
 for(const [x,y,w,h] of [entry.crop,entry.passage?.box].filter(Boolean)){
  assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=612&&y+h<=792,'Page bounds on step '+(i+1))
 }
 if(s.kind==='screw')assert(screwRow(s)>=0,'Screw missing from chart for step '+(i+1))
 if(s.new.length||s.tips.length)assert(s.overview,'Missing overview on step '+(i+1))
 if(s.tips.length)assert.equal(s.overview.point?.length,3)
 for(const o of [...s.base,...s.new])assert(primitives.has(o.k)||meshes[o.k])
 if(s.kind=='screw'){
  assert.equal(s.new.length,1)
  const d=s.new[0].r.map(row=>row[2])
  const axis=s.delta.map(x=>x/Math.hypot(...s.delta))
  assert(axis.every((v,j)=>Math.abs(d[j]-v)<.0001))
 }
}
const parts=catalog(steps)
assert.equal(parts.length,new Set(parts.map(p=>p.id)).size)
const used=parts.flatMap(p=>p.ids)
assert.equal(used.length,new Set(used).size)
const base=steps[0].base
base.forEach((o,i)=>assert(used.includes(i)||o.k==='wire'&&['red','black','green','yellow','blue','white'].includes(o.c),'Unassigned part '+i))
for(const p of parts){
 assert(steps[p.step-1])
 if(p.spec)assert.equal(steps[p.step-1].new[0]?.spec,p.spec)
 if(p.wire&&p.to.startsWith('H')){
  assert.equal(steps[p.end-1].name,p.to.replace('.',' · position '))
  assert.equal(steps[p.end-1].what.split(' · ')[0].toLowerCase(),p.color)
 }
}
// Count installed pieces only. The two temporary guard screws at steps 59–60
// are reused in steps 67–68. The selected strip replaces the other option.
assert.equal(parts.length,195)
const felt=new Set(['thin','step','pad','brace'])
assert.equal(base.filter(o=>felt.has(o.k)).length,5)
assert.equal(base.filter(o=>Object.hasOwn(meshes,o.k)&&!felt.has(o.k)).length,47)
const fasteners=parts.filter(p=>p.spec)
assert.equal(fasteners.length,86)
assert.equal(new Set(fasteners.map(p=>p.step)).size,86)
const screwCounts={A516:2,C306:4,C406:3,C408:2,C410:3,C414:11,C420:13,C425:3,C450:10,F306:5,R208:4,R212:2,R308:8,R408:1,R412:10,S206:5}
for(const [spec,n] of Object.entries(screwCounts))assert.equal(fasteners.filter(p=>p.spec===spec).length,n,spec)
for(const w of parts.filter(p=>p.wire)){
 assert(steps[w.end-1]&&steps[w.cut-1])
 for(const id of [w.source,w.dest])assert(parts.some(p=>p.id===id&&!p.wire))
}
assert.equal(parts.filter(p=>p.ferrule).length,14)
assert.equal(wires.length,18)
for(const [color,total] of Object.entries({red:180,green:190,blue:45,white:45,black:205,yellow:70}))
 assert.equal(wires.reduce((sum,w)=>sum+(w[2]===color?w[3]:0),0),total)
const bundle=await build({entryPoints:['app.js'],bundle:true,write:false,minify:true,target:'es2020'})
const template=(await text('frame.html')).replace('@@EXPLODED@@',await text('exploded.html'))
const credits=(await Promise.all(['three','fflate'].map(async k=>k+'\n'+await text(join(dirname(require.resolve(k)),'..','LICENSE'))))).join('\n\n')
const urls=Array.from({length:20},(_,i)=>'reference/'+String(i+1).padStart(2,'0')+'.jpg')
const embedded=await Promise.all(urls.map(async u=>'data:image/jpeg;base64,'+(await readFile(u)).toString('base64')))
const posterName='F-86-Exploded-Poster.pdf'
const poster=await readFile(posterName)
assert(poster.subarray(0,5).toString()==='%PDF-')
const pdf=await readFile(pdfName)
assert(pdf.subarray(0,5).toString()==='%PDF-')
const PROJECT='https://download.authentikit.org/filebase/index.php?file/83-f-86-sabre-throttle/'
function source(id){
 return `<div class="source-note">
  <strong>Assembly aid only</strong>
  <a id="${id}" href="${PROJECT}" target="_blank" rel="noopener noreferrer" aria-label="Original AuthentiKit F-86 Sabre Throttle project and downloads"><span>Original AuthentiKit </span>F-86 project ↗</a>
  <span class="source-thanks">Thank you, <a href="https://authentikit.org/" target="_blank" rel="noopener noreferrer" aria-label="Visit AuthentiKit.org">AuthentiKit</a><span>, for designing<span class="long-credit">, testing</span> and sharing this throttle.</span></span>
 </div>`
}
const values={PROJECT,SOURCE:source('original'),XSOURCE:source('xoriginal'),
 CSS:await text('guide.css')+'\n'+await text('exploded.css')+'\n'+await text('credits.css'),STEPS:buf.toString('base64'),GEO:geo,JS:bundle.outputFiles[0].text.replaceAll('</script','<\\/script'),CREDITS:credits.replaceAll('&','&amp;').replaceAll('<','&lt;')}
function render(sheets,attachment=""){
 const subs={...values,PDF:attachment,POSTER:attachment?poster.toString('base64'):'',SHEETS:JSON.stringify(sheets)}
 const html=template.replace(/@@([A-Z]+)@@/g,(_,name)=>subs[name])
 assert(!html.includes('/Users/')&&!html.includes('file:///'))
 for(const id of ['original','xoriginal'])assert(html.includes('id="'+id+'" href="'+PROJECT+'"'))
 assert(!html.includes('@@PROJECT@@')&&html.includes('independent assembly aid only'))
 return html
}
await mkdir('dist',{recursive:true})
await writeFile('dist/'+pdfName,pdf)
await writeFile('dist/'+posterName,poster)
await mkdir('dist/reference',{recursive:true})
for(const u of urls)await writeFile('dist/'+u,await readFile(u))
await writeFile('dist/index.html',render(urls))
await writeFile('dist/F-86-3D-Assembly.html',render(embedded,pdf.toString('base64')))
console.log('Built web and standalone guides with '+steps.length+' screens.')
