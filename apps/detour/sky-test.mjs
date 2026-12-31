import fs from 'node:fs'
import assert from 'node:assert/strict'
import {sky,skyNote} from './sky.mjs'
let data
if(process.argv[2])data=fs.readFileSync(process.argv[2],'utf8').trim().split('\n').map(l=>JSON.parse(l))
else {
 const load=name=>JSON.parse(fs.readFileSync(new URL(name,import.meta.url)))
 data=load('edition.json').packs.flatMap(p=>load(p.file))
}
const science=data.filter(n=>/^[esp]x/.test(n.id)),variants=new Set(),counts={}
for(const n of science){
 const svg=sky(n,(t,c,a,d)=>{
  assert(t.length<=39&&c.length<=53&&d.length>=50,n.id)
  return [t,c,a].join(' ')
 })
 const body=skyNote(n)
 assert(svg&&body&&body.text&&body.title&&body.formula,n.id)
 assert(!/NaN|undefined|Infinity|<script|onerror/.test(svg+JSON.stringify(body)),n.id)
 for(const m of svg.matchAll(/stroke-dasharray="([.\d]+) 100"/g))assert(+m[1]<=100.000001,n.id)
 if(n.id==='pxm-artinite')assert(body.text.includes('total of 19'),body.text)
 if(n.id==='sxpl-16-cyg-b-b')assert(body.formula.includes('5.25'),body.formula)
 if(n.id==='exh-alberto-1982')assert(body.formula.includes('2.08'),body.formula)
 variants.add(svg)
 counts[n.id.slice(0,3)]=(counts[n.id.slice(0,3)]||0)+1
}
assert.equal(sky({id:'s0'},()=>''),'')
assert.equal(skyNote({id:'exv000',a:'Missing',detail:'No elevation'}),null)
assert(science.length>=2864)
console.log({diagrams:science.length,distinct:variants.size,counts})
