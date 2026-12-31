import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {syllabus} from './engine.mjs'
const read=file=>fs.readFileSync(new URL(file,import.meta.url))
const atlas=JSON.parse(read('atlas.json')), release=JSON.parse(read('edition.json'))
const verified=info=>{
 const b=read(info.file)
 assert.equal(b.length,info.bytes)
 assert.equal(createHash('sha256').update(b).digest('hex'),info.sha)
 return JSON.parse(b)
}
const index=verified(release.index)
let offset=0
for(const [i,p] of release.packs.entries()){
 const batch=verified(p)
 assert.equal(batch.length,p.count)
 for(const n of batch){
  assert.equal(p.subject,n.id[0])
  assert.deepEqual(index[offset++],[n.id,n.title,n.q,n.group,n.links,Number(n.discovery),i,n.tags.slice(0,4)])
  atlas.push(n)
 }
}
assert.equal(offset,index.length)
assert.equal(atlas.length,release.count)
assert.equal(atlas.filter(n=>n.discovery).length,release.openers)
for(let name of ['title','q','a','id'])assert.equal(new Set(atlas.map(n=>n[name].trim())).size,atlas.length,name)
const byID=new Map(atlas.map(n=>[n.id,n])),graph=new Map(atlas.map(n=>[n.id,new Set()]))
let subjects={},cross=0,charts=0,boards=0,math=0
for(let n of atlas){
 for(let f of ['title','q','a','source','detail'])assert(n[f].trim())
 assert.equal(new URL(n.url).protocol,'https:')
 assert(n.why&&n.bridge===n.links[2],n.id)
 assert.equal(new Set(n.links).size,3)
 subjects[n.id[0]]=(subjects[n.id[0]]||0)+1
 for(let k of n.links){
  assert(byID.has(k)&&k!==n.id,n.id)
  graph.get(n.id).add(k);graph.get(k).add(n.id)
  if(k[0]!==n.id[0])cross++
 }
 if(n.chart){charts++;assert(n.chart.values.every(Number.isFinite));assert.equal(n.chart.values.length,n.chart.years.length)}
 if(n.board){boards++;assert(n.board.slice(0,2).every(s=>s.length===64))}
 if(n.formula)math++
}
function pre(k,seen=[]){assert(!seen.includes(k)&&byID.has(k));for(let x of syllabus[k]||[])pre(x,[...seen,k])}
Object.keys(syllabus).forEach(id=>pre(id))
const reached=new Set(['s0'])
for(let key of reached)for(let k of graph.get(key))reached.add(k)
assert.equal(reached.size,atlas.length)
assert.deepEqual(subjects,release.subjects)
assert(Math.min(...Object.values(subjects))>=300)
console.log({edition:release.edition,ideas:reached.size,openers:release.openers,packs:release.packs.length,links:atlas.length*3,cross,charts,boards,math,bytes:release.bytes})
