// Append a reviewed JSON Lines batch to a *copy* of this static site.
// Run audit.mjs before publishing the new edition.
import {readFileSync as read, writeFileSync as write,renameSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {subjects} from './engine.mjs'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('.',import.meta.url)),json=file=>JSON.parse(read(join(root,file)))
const meta=json('edition.json'), index=json(meta.index.file), seed=json('atlas.json')
const data=seed.concat(...meta.packs.map(p=>json(p.file)))
const [command,batch]=process.argv.slice(2)
function writeHashed(prefix,items){
 const buf=Buffer.from(JSON.stringify(items)),sha=createHash('sha256').update(buf).digest('hex')
 const file=prefix+'-'+sha.slice(0,16)+'.json'
 write(join(root,file),buf)
 return {file,bytes:buf.length,sha}
}
if(command==='export'&&batch){
 write(batch,data.map(n=>JSON.stringify({...n,lang:'en',edition:meta.edition})).join('\n')+'\n',{flag:'wx'})
 console.log('Exported',data.length)
}else if(command==='append'&&batch){
 const more=read(batch,'utf8').trim().split(/\r?\n/).map(line=>JSON.parse(line))
 const ids=new Set(data.map(n=>n.id)), groups=new Map()
 for(const n of more){
  assert(/^[a-z][a-z0-9-]{2,90}$/.test(n.id)&&subjects[n.id[0]]&&!ids.has(n.id),'New permanent ID required')
  assert(!/^\wu[a-f0-9]{32}$/.test(n.id),'Private ID')
  assert(['id','q','title','a','detail','url','source','why','group'].every(k=>typeof n[k]==='string'&&n[k].trim()))
  assert.equal(new URL(n.url).protocol,'https:')
  assert(Array.isArray(n.tags)&&n.tags.every(t=>typeof t==='string'))
  assert(!n.local&&!n.media&&!n.owner&&!n.pack&&typeof n.discovery==='boolean')
  assert(Array.isArray(n.links)&&n.links.length===3&&new Set(n.links).size===3&&n.bridge===n.links[2])
  ids.add(n.id)
  const k=n.id[0]
  if(!groups.has(k))groups.set(k,[])
  groups.get(k).push(n)
 }
 const all=data.concat(more)
 for(let field of ['title','q','a'])assert.equal(new Set(all.map(n=>n[field].trim())).size,ids.size,'Repeated '+field)
 const connected=new Set(data.map(n=>n.id))
 for(let i=0;i<more.length;i++){
  const before=connected.size
  for(const n of more){
   assert(n.links.every(k=>k!==n.id&&ids.has(k)))
   if(n.links.some(k=>connected.has(k))||connected.has(n.id)){connected.add(n.id);for(let t of n.links)connected.add(t)}
  }
  if(connected.size===before)break
 }
 assert.equal(connected.size,ids.size,'Every component must meet the existing graph')
 for(const [subject,chunk] of groups){
  while(chunk.length){
   const rows=chunk.splice(0,180), p=writeHashed('pack',rows)
   meta.packs.push({...p,subject,count:rows.length,group:rows[0].group})
   for(const n of rows)index.push([n.id,n.title,n.q,n.group,n.links,+n.discovery,meta.packs.length-1,n.tags.slice(0,4)])
   meta.bytes+=p.bytes;meta.subjects[subject]+=rows.length
  }
 }
 meta.index=writeHashed('catalog',index)
 meta.count=all.length;meta.openers=all.filter(n=>n.discovery).length;meta.groups=new Set(index.map(r=>r[3])).size
 meta.number++;meta.edition='1.'+meta.number;meta.date=new Date().toISOString().slice(0,10)
 const temp=join(root,'edition-next.json')
 write(temp,JSON.stringify(meta))
 renameSync(temp,join(root,'edition.json'))
 console.log('Edition',meta.edition,'ideas',meta.count,'openers',meta.openers)
}else{
 console.error('Use node edition-tool.mjs export fresh.jsonl or node edition-tool.mjs append checked.jsonl')
 process.exitCode=2
}
