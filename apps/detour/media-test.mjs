import {license,subject,resolve} from './open-media.mjs'
import {birds} from './bird-index.mjs'
import {photos,miniature} from './portraits.mjs'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
const load=name=>JSON.parse(fs.readFileSync(new URL(name,import.meta.url)))
const manifest=load('edition.json')
const data=[...load('atlas.json'),...manifest.packs.flatMap(p=>load(p.file))]
const info={thumburl:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Bird.jpg/500px-Bird.jpg',extmetadata:{LicenseShortName:{value:'CC BY-SA 4.0'},Artist:{value:'<b>Anne Example</b>'},LicenseUrl:{value:'https://creativecommons.org/licenses/by-sa/4.0/'}}}
assert.equal(license(info).author,'Anne Example')
for(let name of ['CC BY-NC 4.0','CC BY-ND 3.0','Fair use','GFDL',''])assert(!license({...info,extmetadata:{...info.extmetadata,LicenseShortName:{value:name}}}))
assert(!license({...info,thumburl:'https://example.org/a.jpg'}))
assert(!license({...info,extmetadata:{LicenseShortName:{value:'CC BY 4.0'}}}))
const example=data.find(n=>n.id==='nlav1')
assert.equal(subject(example),'Struthio camelus')
assert(!subject({...example,local:true}))
let calls=[]
globalThis.fetch=async (url,opts)=>{
 calls.push(url)
 assert.equal(opts.credentials,'omit')
 if(url.includes('en.wikipedia.org'))return Response.json({query:{pages:[{ns:0,title:'Common ostrich',pageimage:'Bird.jpg'}]}})
 if(url.includes('commons.wikimedia.org'))return Response.json({query:{pages:[{ns:6,title:'File:Bird.jpg',imageinfo:[info]}]}})
 return new Response('test',{headers:{'Content-type':'image/jpeg'}})
}
assert(!(await resolve({...example,local:true})))
assert(!calls.length)
assert.equal((await resolve(example)).author,'Anne Example')
assert.equal(calls.length,3)
for(let [id,v] of Object.entries(photos))assert(fs.existsSync(new URL(v.file,import.meta.url)),id)
for(let [k,v] of Object.entries(birds)){
 const n=data.find(x=>x.id===k)
 assert.equal(subject(n).replaceAll(' ','_')+'.webp',v[0].split('/').at(-1))
}
let order=[...data.slice(0,120),...load(manifest.index.file).map(row=>({id:row[0]}))]
assert.equal(order.length,12000)
for(let n of order)assert(miniature(n,order).includes('data-preview'))
for(let i=0;i<40;i++)assert(fs.statSync(new URL('tiles-'+i+'.webp',import.meta.url)).size>5000)
console.log({bundled:Object.keys(photos).length,eligible:data.filter(n=>!!subject(n)).length,illustrations:Object.keys(birds).length,thumbnails:order.length})

