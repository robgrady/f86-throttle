import { build } from 'esbuild'
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises'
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
const bundle=await build({entryPoints:['app.js'],bundle:true,write:false,minify:true,target:'es2020'})
const template=await text('frame.html')
const credits=(await Promise.all(['three','fflate'].map(async k=>k+'\n'+await text(join(dirname(require.resolve(k)),'..','LICENSE'))))).join('\n\n')
const urls=Array.from({length:20},(_,i)=>'reference/'+String(i+1).padStart(2,'0')+'.jpg')
const embedded=await Promise.all(urls.map(async u=>'data:image/jpeg;base64,'+(await readFile(u)).toString('base64')))
const values={STEPS:buf.toString('base64'),GEO:geo,JS:bundle.outputFiles[0].text.replaceAll('</script','<\\/script'),CREDITS:credits.replaceAll('&','&amp;').replaceAll('<','&lt;')}
function render(sheets){
 const subs={...values,SHEETS:JSON.stringify(sheets)}
 const html=template.replace(/@@([A-Z]+)@@/g,(_,name)=>subs[name])
 assert(!html.includes('/Users/')&&!html.includes('file:///'))
 assert(html.includes('file/83-f-86-sabre-throttle/'))
 return html
}
await mkdir('dist',{recursive:true})
await cp('reference','dist/reference',{recursive:true})
await writeFile('dist/index.html',render(urls))
await writeFile('dist/F-86-3D-Assembly.html',render(embedded))
console.log('Built web and standalone guides with '+steps.length+' screens.')
