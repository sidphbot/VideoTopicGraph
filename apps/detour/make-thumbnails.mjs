// Run with Node and sharp installed. Draw the diagrams at list size directly
// from the records. The public catalog order is identical on every phone.
import {createRequire} from 'node:module'
import fs from 'node:fs'
import {visual} from './gallery.mjs'
const sharp=createRequire(import.meta.url)('sharp'),dir=new URL('./',import.meta.url)
const load=k=>JSON.parse(fs.readFileSync(new URL(k,dir)))
let manifest=load('edition.json')
const data=[...load('atlas.json'),...manifest.packs.flatMap(p=>load(p.file))]
const map=new Map(data.map(n=>[n.id,n]))
const order=[...data.slice(0,120).map(n=>n.id),...load(manifest.index.file).map(row=>row[0])]
let misses=0
const w=120,h=64
function tile(n){
 let svg=visual(n)
 if(!svg.startsWith('<svg')){misses++;return ''}
 // Drop the footer because the question sits beside the thumbnail.
 svg=svg.split('<g font-weight="700"><text x="35" y="282"')[0]+'</svg>'
 const view=n.board?'395 5 272 255':n.id.startsWith('awflag')?'18 32 344 223':n.id.startsWith('gwun')||n.id.startsWith('hwun')?'18 27 390 200':'-10 -58 740 390'
 svg=svg.replace('viewBox="0 0 720 350"',`width="${w}" height="${h}" viewBox="${view}"`).replace('width="720" height="350" fill="url(#ocean)"','x="-90" y="-80" width="900" height="500" fill="url(#ocean)"').replace('width="720" height="350" fill="url(#dots)"','width="0" height="0"')
 return svg
}
for(let s=Number(process.argv[2]||0);s<Math.min(40,Number(process.argv[3]||40));s++){
 const items=[]
 for(let i=0;i<300;i++){
 const n=map.get(order[300*s+i]),svg=tile(n)
 if(!svg)continue
 items.push({input:Buffer.from(svg),left:i%15*w,top:Math.floor(i/15)*h})
 }
 await sharp({create:{width:w*15,height:h*20,channels:3,background:'#124440'}}).composite(items).webp({quality:79,effort:4}).toFile(new URL('tiles-'+s+'.webp',dir).pathname)
 console.log('Sheet',s,items.length,misses)
}
