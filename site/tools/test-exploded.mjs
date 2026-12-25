// Optional browser acceptance tests. Run from site/ after npm run build.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {gunzipSync} from 'node:zlib'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {catalog,zones} from '../exploded-data.mjs'
const local=name=>pathToFileURL('dist/'+name).href
const site=process.argv[2]||local('index.html')
const poster=await readFile('F-86-Exploded-Poster.pdf')
const parts=catalog(JSON.parse(gunzipSync(await readFile('data/steps.json.gz'))))
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1512,height:960},reducedMotion:'reduce'})
 page.setDefaultTimeout(9500)
 page.on('pageerror',e=>errors.push(e.message))
 const $=sel=>page.locator(sel)
 const click=sel=>$(sel).click()
 const shot=async name=>{
  if(process.env.PROOFS)await page.screenshot({path:process.env.PROOFS+'/'+name+'.png'})
 }
 const ready=async()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
 const slider=async n=>assert.equal(await $('#xslider').inputValue(),String(n))
 const row=(id)=>'.xrow[data-id="'+id+'"] button:first-child'
 async function posterCheck(offline){
  const [opened]=await Promise.all([page.waitForEvent('popup'),click('#xposter')])
  const href=await $('#xposter').evaluate(a=>a.href)
  assert.equal(href.startsWith('blob:'),offline)
  await opened.waitForLoadState('domcontentloaded')
  assert.equal(opened.url(),href)
  if(offline)assert.equal(await page.evaluate(async u=>(await (await fetch(u)).arrayBuffer()).byteLength,href),poster.length)
  else if(href.startsWith('https:'))assert(poster.equals(await (await page.request.get(href)).body()))
  await opened.close()
 }
 await page.goto(site+'#exploded',{timeout:60000})
 await $('#xview[open]').waitFor()
 await ready()
 assert(await $('#xerror').isHidden())
 assert.equal(await $('.xrow').count(),195)
 assert.equal(await $('.xzone:visible').count(),zones.length)
 const project='https://download.authentikit.org/filebase/index.php?file/83-f-86-sabre-throttle/'
 async function checkSource(scope){
  const note=$(scope+' .source-note')
  assert(await note.isVisible())
  assert.match(await note.innerText(),/Assembly aid only/)
  assert.match(await note.innerText(),/Thank you, AuthentiKit/)
  assert.equal(await note.locator(':scope > a').getAttribute('href'),project)
  assert.equal(await note.locator('.source-thanks a').getAttribute('href'),'https://authentikit.org/')
 }
 await checkSource('#xview')
 await shot('all-parts')
 await posterCheck(false)
 const misses=await page.evaluate(parts=>{
  const cv=document.querySelector('#xcanvas'),box=cv.getBoundingClientRect()
  const px=Math.min(box.width/1718,box.height/970)
  const tip=document.querySelector('#xtip'),bad=[]
  for(const part of parts){
   const clientX=box.left+box.width/2+(part.x-840)*px
   const clientY=box.top+box.height/2+(part.y-470)*px
   cv.dispatchEvent(new PointerEvent('pointermove',{clientX,clientY,pointerType:'mouse'}))
   if(tip.hidden||tip.firstChild?.textContent!==part.name||!tip.textContent.includes(part.wire?part.id:'Step '+part.step+' →'))bad.push([part.id,tip.hidden?'none':tip.textContent])
  }
  return bad
 },parts)
 assert.deepEqual(misses,[])
 console.log('All 195 parts, including individual screws and wires, matched their on-screen targets')
 const canvas=$('#xcanvas'),box=await canvas.boundingBox()
 const px=Math.min(box.width/1718,box.height/970)
 await canvas.click({position:{x:box.width/2+240*px,y:box.height/2+(303-470)*px}})
 await $('#xview').waitFor({state:'hidden'})
 assert.equal(new URL(page.url()).hash,'#s184')
 await click('#seeAll');await ready()
 assert.equal(new URL(page.url()).hash,'#exploded-s184')
 await click('#xreturn')
 await page.waitForURL('**#s184')
 await checkSource('header')
 await click('#about')
 assert.match(await $('#help').innerText(),/independent assembly aid only/i)
 await page.keyboard.press('Escape')
 await click('#sheetbtn')
 assert.equal(await $('.sheet-project').getAttribute('href'),project)
 await page.keyboard.press('Escape')
 await click('#seeAll')
 await click('[data-filter="screws"]')
 assert.equal(await $('.xrow').count(),86)
 await $('#xquery').fill('C450')
 assert.equal(await $('.xrow').count(),10)
 await click(row(200))
 assert.equal(await $('#xsection').inputValue(),'F')
 await click('#xfit')
 await click('[data-pose="0"]');await slider(0);await ready();await shot('closed')
 const sx=box.x+box.width*.5,sy=box.y+box.height*.5
 await page.mouse.move(sx,sy);await page.mouse.down();await page.mouse.move(sx+90,sy+70,{steps:6});await page.mouse.up()
 await click('#xin');await click('#xout')
 await $('#xslider').focus();await page.keyboard.press('ArrowRight');await slider(1)
 await click('#xplay');await page.waitForFunction(()=>document.querySelector('#xslider').value==='100')
 for(const [z] of zones)await $('#xsection').selectOption(z)
 await click('#xtrace');await slider(48)
 assert.equal(await $('.xrow').count(),18)
 for(const p of parts.filter(a=>a.wire)){
  await click(row(p.id));await ready()
  assert.deepEqual(await $('.xpin:visible').allTextContents(),[p.from,p.to])
  assert.deepEqual(await $('#xdetail button:not(.xclear)').allTextContents(),['Cut '+p.cut+' →','Fit '+p.step+' →','Connect '+p.end+' →'])
  const overlap=await $('.xpin').evaluateAll(els=>{
   const [a,b]=els.map(e=>e.getBoundingClientRect())
   return a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom
  })
  if(overlap)errors.push(p.id+' labels overlap')
  if(['W01','W15','W17'].includes(p.id))await shot(p.id)
 }
 await click('#xdetail button:nth-of-type(3)')
 await page.waitForURL('**#s210')
 console.log('Checked wire endpoints and cut, fit and connection links for 18 leads')
 await page.evaluate(()=>location.hash='s156')
 await click('#smooth');await click('#seeAll')
 assert.match(await $(row(54)).innerText(),/Smooth strip/)
 await click('#xview .cross')
 await click('#clicks')
 await page.setViewportSize({width:390,height:844})
 await click('#seeAll');await ready();await shot('portrait')
 assert(await $('#xside').isHidden())
 await click('.xzone[data-zone=L]');await ready();await shot('portrait-wires')
 assert.equal(await $('.xtext:visible').count(),36)
 await $('.xtext').filter({hasText:'H7.1'}).click();await ready()
 assert.deepEqual(await $('.xpin:visible').allTextContents(),['Post B','H7.1'])
 await click('#xfinder');await $('#xquery').fill('W11')
 await click(row('W11'));await ready();await shot('portrait-trace')
 await click('#xdetail button.primary');await page.waitForURL('**#s82')
 await page.goto(local('F-86-3D-Assembly.html')+'#exploded-s18',{timeout:60000})
 await $('#xview[open]').waitFor()
 await checkSource('#xview');await posterCheck(true);await click('#xreturn')
 await page.waitForURL('**#s18')
 assert.deepEqual(errors,[])
 console.log('Passed rotation, zoom, playback, step return, strip variant, portrait layout and offline poster checks')
}finally{await browser.close()}
