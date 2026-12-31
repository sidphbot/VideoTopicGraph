import fs from 'node:fs'
import {level,fits} from './levels.mjs'
import {visual,extra} from './gallery.mjs'
import {choose,defaults} from './engine.mjs'
const load=name=>JSON.parse(fs.readFileSync(new URL(name,import.meta.url)))
const data=[...load('atlas.json'),...load('edition.json').packs.flatMap(p=>load(p.file))]
const counts={},gaps={},issues=[],detailed=[0,0,0,0],stats=[0,0,0,0]
let graphics=0,bodies=0,math=0
for(const n of data){
 const l=level(n)
 stats[l]++
 if(n.discovery)detailed[l]++
 try{
 const view=visual(n),note=extra(n),key=n.id.match(/^[a-z]{1,4}/)[0]
 if(view){counts[key]=(counts[key]||0)+1;graphics++}
 else gaps[key]=(gaps[key]||0)+1
 if(note)bodies++
 if(note?.formula)math++
 if(/NaN|undefined|=[\x22]Infinity/.test(view+JSON.stringify(note||null))||/<script\b|onerror=/.test(view))issues.push(n.id)
 if(process.env.DUMP&&view?.startsWith('<svg'))fs.appendFileSync(process.env.DUMP,JSON.stringify([n.id,view])+'\n')
 }catch(e){if(issues.length<2)console.error(n.id,e);issues.push(n.id)}
}
console.log({graphics,bodies,math,stats,detailed,issues:issues.length,first:issues.slice(0,8)})
for(let i=1;i<=3;i++)for(let j=0;j<20;j++){
 let n=choose(data,{...defaults(),difficulty:i},[],'s0',j)
 if(!n||!fits(data.find(v=>v.id===n.id),i))throw Error('Incorrect selection')
}
if(graphics!==data.length||bodies!==data.length||issues.length||stats[0])throw Error('Check rendered values')
