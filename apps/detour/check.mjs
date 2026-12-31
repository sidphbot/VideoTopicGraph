import {readFileSync as file} from 'node:fs'
import assert from 'node:assert/strict'
import {subjects,defaults,choose,experiments,hidden,missing,syllabus,mixes} from './engine.mjs'
let data=JSON.parse(file(new URL('./atlas.json',import.meta.url)))
const index=Object.fromEntries(data.map(v=>[v.id,v]))
assert.equal(data.length,120)
assert.equal(Object.keys(index).length,120)
assert.equal(new Set(data.map(n=>n.q)).size,120)
for(let k in subjects){
 const set=data.filter(n=>n.id[0]===k)
 assert.equal(set.length,10)
 assert.equal(set.filter(n=>n.discovery).length,3)
}
for(const v of data){
 assert(v.a&&v.q&&v.detail&&v.why&&v.source&&new URL(v.url).protocol==='https:',v.id)
 assert.equal(v.links.length,3)
 assert(!v.links.includes(v.id))
 assert.equal(new Set(v.links).size,3)
 let visited=new Set()
 function walk(id){assert(index[id]);if(visited.has(id))return;visited.add(id);index[id].links.forEach(walk)}
 walk(v.id)
 assert.equal(visited.size,120,'from '+v.id)
}
for(let mix in mixes){
 let prefs={...defaults(),mix,fav:'sce',exclude:'hm',learn:true,weights:{r:2}}
 let seen=[]
 while(seen.length<30){
 const n=choose(data,prefs,seen,seen.at(-1)||'x0',seen.length)
 assert(index[n.id].discovery&&!seen.includes(n.id)&&!prefs.exclude.includes(n.id[0]))
 seen.push(n.id)
 }}
for(let [id,list] of Object.entries(syllabus))assert([id,...list].every(n=>index[n]))
assert.equal(missing(['e0','s2'],['s3']).unlock[0][1].length,2)
assert.equal(missing(['e0','s2'],[]).unlock[0][1].length,1)
for(let h of hidden)assert([h[7],...h[3].split(' ')].every(n=>index[n]))
for(let d of experiments){assert(index[d[8]]);for(let n=d[4];n<=d[5];n+=d[6])assert(!/NaN|undefined|Infinity/.test(d[10](n).join('')))}
assert.equal(experiments[0][10](90)[0],'0.0 m/s')
assert.equal(experiments[1][10](23)[0],'50.7%')
assert.equal(experiments[2][10](23)[0],'253 pairs')
console.log('PASS · 120 reachable from every start · 36 discoveries · 360 directed choices · 3 modes · '+new Set(data.map(n=>n.url)).size+' evidence URLs')
