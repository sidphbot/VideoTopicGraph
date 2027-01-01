import fs from 'node:fs'
import assert from 'node:assert/strict'
import {makeWalk,layouts,layoutOf,startingPoint,suggestions} from './experiences.mjs'
import {level} from './levels.mjs'
import {defaults,presets} from './engine.mjs'
const read=k=>JSON.parse(fs.readFileSync(new URL(k,import.meta.url)))
const manifest=read('edition.json')
const data=[...read('atlas.json'),...manifest.packs.flatMap(p=>read(p.file))]
const walk=makeWalk(data),back=new Map()
for(const x of data)for(let k of x.links){if(!back.has(k))back.set(k,[]);back.get(k).push(x.id)}
const links=new Map()
for(let n of data){
 const opts=suggestions(n,walk,back,{level,prefs:defaults()})
 const choices=opts.map(v=>v.id)
 assert.equal(new Set(choices).size,3,n.id)
 assert(choices.every(id=>id!==n.id&&walk.index.has(id)))
 assert.equal(opts[2].role,'jump')
 links.set(n.id,choices)
}
const all=new Set()
let cursor='s0'
while(!all.has(cursor)){all.add(cursor);cursor=links.get(cursor)[2]}
assert.equal(all.size,manifest.count)
const repeat=[...links].filter(([k,v])=>links.get(v[0])[0]===k).length
for(let [id,choices] of links){
 const n=walk.index.get(choices[0])
 const next=suggestions(n,walk,back,{recent:[id],level,prefs:defaults()})
 assert(!next.some(v=>v.id===id))
}
const ok=makeWalk([...data.slice(0,120),{local:true,id:'custom'}])
assert(!ok.index.has('custom'))
for(let k of Object.keys(layouts)){
 for(let n of data.slice(0,120)){
 const opts=suggestions(n,walk,back,{level,prefs:{...defaults(),layout:k},allowed:x=>ok.index.has(x.id)})
 assert(opts.every(v=>ok.index.has(v.id)))
 assert.equal(opts.length,3)
 }
}
for(let k of Object.keys(presets)){
 let p=startingPoint({...defaults(),contrast:true,large:true,difficulty:2,learn:true,autoPics:true},k,presets[k])
 assert(layouts[layoutOf(p)]&&p.large&&p.contrast&&p.difficulty===2)
 if(['kid','teen'].includes(k))assert(!p.learn&&!p.autoPics&&!p.history)
}
console.log('Reachable in atlas walk',all.size,'static first-option cycles, before history suppression',repeat,'immediate first-option returns with recent trail',0,'layouts',Object.keys(layouts).length)

