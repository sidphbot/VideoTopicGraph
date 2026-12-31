import assert from 'node:assert/strict'
import {readFileSync as file} from 'node:fs'
import {life,lifeNote} from './life.mjs'
const load=k=>JSON.parse(file(new URL(k,import.meta.url)))
const data=process.argv[2]?file(process.argv[2],'utf8').trim().split('\n').map(JSON.parse):load('edition.json').packs.flatMap(p=>load(p.file))
const subjects=['nla','nlp','blp','flf','blg','bll','fll']
const rows=data.filter(n=>subjects.includes(n.id.slice(0,3)))
const pantry=new Set(rows.filter(n=>n.id.startsWith('flf')).map(n=>n.title.toLowerCase()))
const rendered=new Map()
let notes=0,math=0
for(const n of rows){
 const scene=life(n,(...x)=>x)
 const note=lifeNote(n)
 assert(scene&&note,n.id)
 const [title,subtitle,art,alt]=scene
 assert(title.length<=39&&subtitle.length<=53,n.id)
 assert(note.title&&note.text&&typeof note.formula==='string'&&alt,n.id)
 assert(!/NaN|undefined|Infinity|null|<script|\bonload\s*=|…/.test(JSON.stringify([scene,note])),n.id)
 assert(!rendered.has(scene.join('\n')),n.id)
 rendered.set(scene.join('\n'),n.id)
 if(note.formula)math++
 notes++
 for (const m of art.matchAll(/\s(?:x|cx|y|cy|height|width|r|rx)="([^"]+)"/g))assert(Number.isFinite(+m[1])&&+m[1]>=0,n.id)
 if(n.id.startsWith('flf')){
  const labels=[...art.matchAll(/<text[^>]+>(.*?)<\/text>/g)].map(t=>t[1])
  assert.equal(labels[0],n.title)
  assert(pantry.has(labels[2].toLowerCase()),n.id)
  assert(n.a.toLowerCase().includes(labels[2].toLowerCase()),n.id)
  assert(n.a.includes(labels[1])&&n.a.includes(labels[3]))
 }
 if(n.id.startsWith('nla')){
  const ratio=Number(note.formula.split('≈ ')[1].replaceAll(',',''))
  const recorded=n.a.match(/([\d.,]+) times/)
  if(recorded)assert(Math.abs(Number(recorded[1].replaceAll(',',''))-ratio)/ratio<.12,n.id)
 }
 if(n.id.startsWith('blg'))for(const k of n.source.match(/GB\d+/g))assert(art.includes(k),n.id)
}
assert.equal(life({id:'s0'},()=>''),'')
assert.equal(life({id:'nlav1',local:true},()=>''),'')
assert.equal(rows.length,2982)
console.log({unique:rendered.size,notes,math})
