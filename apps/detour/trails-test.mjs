import fs from 'node:fs'
import assert from 'node:assert/strict'
import {mysteries,labs,scene,localDay,daily,routeBetween,recentTopics,archive,fetchRanking,matchWiki} from './trails.mjs'
import {defaults,subjects} from './engine.mjs'
const read=file=>JSON.parse(fs.readFileSync(new URL(file,import.meta.url)))
const base=read('atlas.json'),nodes=new Map(base.map(n=>[n.id,n]))
const catalog=read(read('edition.json').index.file).map(([id,title,q,group,links,discovery,,tags])=>({id,title,q,group,links,discovery,tags}))
const lib=[...base,...catalog]
const files=fs.readFileSync(new URL('./sw.js',import.meta.url),'utf8')
for(let file of ['today.mjs','trails.mjs','today.css','casebook.mjs'])assert(files.includes("'"+file+"'"))
const expanded=read('edition.json').packs.flatMap(p=>read(p.file))
for(let n of expanded)nodes.set(n.id,n)
import {evidence} from './casebook.mjs'
assert.equal(mysteries.length,1012)
assert.equal(new Set(mysteries.map(x=>x.title)).size,1012)
assert.equal(new Set(mysteries.map(x=>x.steps.map(s=>s.id).sort().join(','))).size,1012)
for(let [id,[title,credit,url]] of Object.entries(evidence)){
 const n=nodes.get(id)
 assert(n&&title===n.title&&credit===n.source&&url===n.url&&url.startsWith('https://'))
}
for(let t of mysteries.slice(12)){
 assert(t.hook.length>20&&t.finish.length>35&&t.collection&&t.level)
 assert.equal(new Set(t.steps.map(s=>s.id)).size,3)
 for(let s of t.steps){
 assert(evidence[s.id]&&s.why?.length>10&&s.q.length>10)
 if(s.visual?.[0]==='line')assert.deepEqual(s.visual[3],nodes.get(s.id).chart.values)
 if(s.more)for(let k of s.more)assert(evidence[k])
 if(s.visual?.[0]==='board')assert.deepEqual(s.visual.slice(1),[nodes.get(s.id).board[0],...nodes.get(s.id).board.slice(2)])
 if(s.visual?.[0]==='bars')assert(s.visual.slice(3,5).every(n=>Number.isFinite(n)&&n>=0))
 }
}
for(const t of mysteries.filter(t=>t.collection==='Planet shadows')){
 const [planet,star,dip]=t.steps.map(s=>s.visual)
 for(const i of [3,4])assert(Math.abs(100*(planet[i]/star[i])**2-dip[i])<=.0000501)
 for(const [j,v] of [planet,star,dip].entries()){
 const s=t.steps[j]
 assert.equal(s.answers[s.correct],v[(j===1?v[3]<v[4]:v[3]>v[4])?1:2])
 }
}
console.log(mysteries.length,'distinct cases',mysteries.length*3,'clues',Object.keys(evidence).length,'linked atlas sources')
for(let t of mysteries){
 assert.equal(t.steps.length,3)
 for(let s of t.steps){
 assert(nodes.get(s.id)?.a&&nodes.get(s.id)?.url)
 assert.equal(new Set(s.answers).size,2)
 assert(s.answers[s.correct])
 }
}
assert.equal(localDay(new Date(2027,0,2,23,59))+1,localDay(new Date(2027,0,3,0,0)))
const p=defaults()
const run=d=>daily(d,p,'',lib,'xyz')
assert.equal(new Set(Array.from({length:12},(_,i)=>run(100+i).pick.i)).size,12)
for(let d=0;d<366;d++){
 assert.equal(run(d).chosen.id,run(d).chosen.id)
 assert.notEqual(run(d).chosen.id,run(d+1).chosen.id)
 assert(!daily(d,{...p,exclude:'apbn'},'gh',lib,'y').pick.steps.some(s=>'apbn'.includes(s.id[0])))
}
for(let n of expanded)nodes.delete(n.id)
const adjacent=id=>[...nodes.get(id).links,...base.filter(n=>n.links.includes(id)).map(n=>n.id)]
let total=0
for(const x of Object.keys(subjects))for(const y of Object.keys(subjects))if(x!==y){
 for(let seed=0;seed<10;seed++){
 const a=x+seed,b=y+seed,path=routeBetween(a,b,adjacent,k=>nodes.has(k),seed)
 assert.equal(path[0],a);assert.equal(path.at(-1),b)
 assert(path.slice(1).every((k,j)=>adjacent(path[j]).includes(k)))
 total++
 }
}
assert.deepEqual(routeBetween('s0','b1',adjacent,k=>k==='s0'),[])
for(let i=0;i<labs.length;i++){
 const lab=labs[i]
 assert(nodes.get(lab.id))
 const x=lab.params[0],y=lab.params[1]||['','',0,0,1]
 let solved=0
 for(let a=x[2];a<=x[3];a+=x[4])for(let b=y[2];b<=y[3];b+=y[4]){
 const s=scene(i,[a,b]);assert(!/NaN|undefined|Infinity/.test(s.svg+s.out));if(s.hit)solved++
 }
 assert(solved>0)
}
assert.equal(scene(0,[20]).out,'4.00% blocked')
assert(scene(1,[180,100]).hit);assert(scene(2,[8,3]).hit);assert(scene(3,[0]).hit)
assert.equal(recentTopics(['s0','b5','s1'])[0].n,2)
assert.equal(recentTopics([...Array(20).fill('a0'),...Array(20).fill('s2')])[0].previous,0)
assert(archive.every(t=>nodes.has(t.id)))
const articles=[{rank:13,article:'Mars',views:1034},{rank:3,article:'Germany',views:2020},{rank:1,article:'Private_project',views:3800}]
const rows=matchWiki(articles,[...lib,{id:'fake',local:true,title:'Private project'}])
assert.deepEqual(rows.map(x=>x.id),['mdpdeu','s0'])
let calls=0
const result=await fetchRanking(lib,async(url,o)=>{
 assert(url.endsWith(++calls===1?'2027/01/01':'2026/12/31'))
 assert.equal(o.credentials,'omit');assert.equal(o.referrerPolicy,'no-referrer')
 if(calls===1)return {status:404}
 return {ok:true,json:async()=>({items:[{year:'2026',month:'12',day:'31',articles}]})}
},Date.UTC(2027,0,2))
assert.deepEqual(rows,result.rows)
await assert.rejects(fetchRanking(lib,async()=>({ok:false,status:503})))
console.log('PASS',total,'starter paths · 1,012 mysteries · 366 daily rolls · 4 lab sweeps · trends, privacy and fallback')

import {featuredRanking,bridgeText} from './trails.mjs'
const featured=await featuredRanking(lib,async(url,o)=>({ok:true,json:async()=>({mostread:{date:'2026-12-31Z',articles:[{title:'Mars',views:204}]}})}),Date.UTC(2027,0,2))
assert.equal(featured.rows[0].id,'s0')
assert.equal(featured.report,'2027/01/01')
assert.equal(bridgeText('p3','s2','Another view of light','Question'),'Question')
for(const lab of labs)for(const [,,min,max,step,v] of lab.params)assert(v>=min&&v<=max&&(v-min)%step===0)
console.log('PASS featured report, route copy and slider defaults')
