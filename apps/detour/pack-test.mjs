// Node-only test harness for the data layer. Simulate an interrupted update.
import assert from 'node:assert/strict'
import {readFileSync as file} from 'node:fs'
const read=name=>file(new URL(name,import.meta.url))
const meta=JSON.parse(read('./edition.json'))
let failure='',requests=0,edition=meta.number
globalThis.fetch=async url=>{
 requests++
 if(url==='./edition.json')return Response.json({...meta,number:edition})
 const b=read(url)
 return new Response(url==='./'+failure?b.subarray(0,b.length-3):b)
}
const packs=await import('./packs.mjs')
const row=packs.lib.find(n=>n.pack)
assert.equal(packs.lib.length,meta.count)
assert(!row.a)
failure=row.pack
await assert.rejects(packs.ensure(row.id),/Incomplete/)
assert.equal(packs.loaded.size,0)
failure=''
const before=requests
await Promise.all([packs.ensure(row.id),packs.ensure(row.id)])
assert.equal(requests-before,1)
assert(row.a)
edition++
failure=meta.index.file
await assert.rejects(packs.refresh(),/Incomplete/)
assert.equal(packs.manifest.number,edition-1)
assert.equal(packs.nodes[row.id].a,row.a)
failure=''
await packs.refresh()
assert.equal(packs.manifest.number,edition)
assert.equal(packs.nodes[row.id].a,row.a)
packs.switchNetwork(false)
const count=requests
await packs.ensure(row.id)
assert.equal(requests,count)
await packs.remove(row.pack)
await assert.rejects(packs.ensure(row.id),/Network off/)
assert(!packs.nodes[row.id].a)
assert.equal(requests,count)
console.log('PASS · partial downloads rejected · shared requests · update rollback · offline access and removal')
