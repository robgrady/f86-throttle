// Run from site/ after npm run build. Use the same geometry and lighting as the viewer.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {readFile,writeFile,mkdir,unlink} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {zones,wireColor} from '../exploded-data.mjs'
const out=resolve(process.argv[2]||'dist/proofs')
await mkdir(out,{recursive:true})
const source=await readFile('app.js','utf8')
const driver=source+`
import {createParts} from './exploded-scene.js'
const board=new T.Scene(),view=new T.OrthographicCamera(-840,840,470,-470,.1,9000)
view.position.set(0,0,3400)
light(board,view)
const items=createParts({data,make,smooth:false,scene:board})
items.place(1)
const output=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
output.setClearColor(0xffffff)
window.getParts=()=>items.parts.map(({id,z,name,x,y,screen,step,spec,ferrule,wire,cm,from,to,color,cut,end})=>
 ({id,z,name,x,y,screen,step,spec,ferrule,wire,cm,from,to,color,cut,end}))
window.getStrip=([top,bottom])=>{
 view.top=470-top;view.bottom=470-bottom
 view.updateProjectionMatrix()
 output.setSize(1680*4,(bottom-top)*4,false)
 output.render(board,view)
 return output.domElement.toDataURL('image/jpeg',.985).split(',')[1]
}
`
const result=await build({stdin:{contents:driver,resolveDir:process.cwd(),loader:'js'},bundle:true,write:false,minify:true,target:'es2020'})
const html=await readFile('dist/index.html','utf8')
const temp=join(out,'renderer.html')
await writeFile(temp,html.slice(0,html.lastIndexOf('<script>'))+'<script>'+result.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script></body></html>')
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({reducedMotion:'reduce'})
 page.on('pageerror',err=>console.error(err.message))
 await page.goto(pathToFileURL(temp).href)
 const parts=await page.evaluate(()=>window.getParts())
 const strips=[[0,258],[263,552],[559,729]]
 for(const [i,strip] of strips.entries()){
  const jpg=await page.evaluate(b=>window.getStrip(b),strip)
  await writeFile(join(out,'board-'+i+'.jpg'),Buffer.from(jpg,'base64'))
 }
 await writeFile(join(out,'board.json'),JSON.stringify({strips,zones,wireColor,parts}))
 console.log('Rendered '+parts.length+' items in '+out)
}finally{await browser.close();await unlink(temp)}
