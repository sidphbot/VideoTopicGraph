// Only the common catalog and explicitly requested packs are downloaded.
const memory=new Map(), getStore=()=>new Promise(resolve=>{
 try{let req=indexedDB.open('detour-content',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('files')
 req.onerror=()=>resolve(null); req.onsuccess=()=>resolve(req.result)
 }catch{resolve(null)}
})
const db=await getStore()
export const durable=!!db
export async function store(key,object){
 if(!db){if(object===undefined)return memory.get(key);object===null?memory.delete(key):memory.set(key,object);return}
 return new Promise((ok,no)=>{
 let tx=db.transaction('files',object===undefined?'readonly':'readwrite'),os=tx.objectStore('files')
 const r=object===undefined?os.get(key):object===null?os.delete(key):os.put(object,key)
 tx.oncomplete=()=>ok(r.result);tx.onabort=()=>no(tx.error)
 })
}
export const loaded=new Set(),pending=new Map()
export let manifest,network=true
try{network=localStorage.getItem('detour.offline')!=='yes'}catch{}
export function switchNetwork(x){network=x;try{localStorage.setItem('detour.offline',x?'no':'yes')}catch{}}
function allowed(){
 try{if(localStorage.getItem('detour.wifi')==='yes'&&!['wifi','ethernet'].includes(navigator.connection?.type))return false}catch{}
 return network
}
export async function checked(info){
 if(!allowed())throw Error('Network off')
 if(!/^(catalog|pack)-[0-9a-f]{16}\.json$/.test(info.file))throw Error('Unknown file')
 let r=await fetch('./'+info.file,{cache:'no-store',signal:AbortSignal.timeout(30000)})
 if(!r.ok)throw Error('Download failed')
 let bytes=await r.arrayBuffer()
 if(bytes.byteLength!==info.bytes)throw Error('Incomplete file')
 if(crypto.subtle){
 const actual=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join('')
 if(actual!==info.sha)throw Error('File verification failed')
 }else if(location.hostname!=='localhost')throw Error('Use HTTPS for verification')
 return JSON.parse(new TextDecoder().decode(bytes))
}
const seed=await fetch('./atlas.json').then(r=>r.json()).catch(()=>null)
if(!seed){document.getElementById('root').textContent='Open Detour online once to load the first atlas.';throw Error('No starter pack')}
export const lib=[...seed],nodes=Object.create(null),reverse=new Map()
function loadIndex(data,validateOnly=false){
 const {meta,index}=data
 const rows=index.map(([id,title,q,group,links,discovery,file,tags])=>({id,title,q,group,links,discovery:!!discovery,pack:meta.packs[file].file,tags,bridge:links[2]}))
 const ids=new Set([...seed,...rows].map(n=>n.id))
 if(meta.schema!==1||ids.size!==meta.count||rows.length+seed.length!==meta.count||rows.some(n=>n.links.length!==3||!n.links.every(k=>ids.has(k))))throw Error('Catalog mismatch')
 if(validateOnly)return
 const keep=lib.filter(n=>n.local)
 for(const n of rows)if(nodes[n.id]?.a&&nodes[n.id].pack===n.pack)Object.assign(n,nodes[n.id])
 lib.splice(0,lib.length,...seed,...rows,...keep)
 manifest=meta
 rebuild()
}
export function rebuild(){
 for(const k of Object.keys(nodes))delete nodes[k]
 reverse.clear()
 for(let n of lib){
 nodes[n.id]=n
 for(let k of n.links){
 if(!reverse.has(k))reverse.set(k,[])
 reverse.get(k).push(n.id)
 }}
}
rebuild()
let refreshing
export async function refresh(){
 if(!refreshing)refreshing=stage().finally(()=>{refreshing=null})
 return refreshing
}
async function stage(){
 if(!allowed())return false
 const r=await fetch('./edition.json',{cache:'no-store',signal:AbortSignal.timeout(15000)})
 if(!r.ok)throw Error('Check the connection')
 let meta=await r.json()
 if((manifest?.number||0)>=meta.number)return false
 let index=await checked(meta.index)
 loadIndex({meta,index},true)
 const changed=new Set(), before=new Set(loaded)
 const packsById=new Map(index.map(row=>[row[0],meta.packs[row[6]].file]))
 if(manifest)for(const n of lib){
  if(!n.pack)continue
  const next=packsById.get(n.id)
  if(!next)throw Error('A migration is required. Previous edition retained.')
  if(next!==n.pack&&before.has(n.pack))changed.add(next)
 }
 for(const file of changed){
  const info=meta.packs.find(p=>p.file===file), records=await checked(info)
  if(records.length!==info.count||records.some(n=>packsById.get(n.id)!==file||!n.a||!n.url.startsWith('https://')))throw Error('Invalid pack')
  await store(file,records)
 }
 if(!allowed())return false
 const installed=meta.packs.filter(p=>loaded.has(p.file)||changed.has(p.file)).map(p=>p.file)
 if(!db){await store('catalog',{meta,index});await store('installed',installed)}
 else await new Promise((ok,no)=>{
  const tx=db.transaction('files','readwrite'),os=tx.objectStore('files')
  os.get('catalog').onsuccess=e=>{if(e.target.result)os.put({data:e.target.result,files:[...before]},'prior')}
  os.put({meta,index},'catalog');os.put(installed,'installed')
  tx.oncomplete=ok;tx.onabort=()=>no(tx.error)
 })
 loadIndex({meta,index})
 loaded.clear();for(const k of installed)loaded.add(k)
 return true
}
let cached=await store('catalog').catch(()=>null)
if(cached)try{loadIndex(cached)}catch{
 let prior=await store('prior').catch(()=>null)
 if(prior)try{loadIndex(prior.data);for(let file of prior.files)loaded.add(file)}catch{}
}
if(!manifest)await refresh().catch(()=>{})
if(manifest)for(let k of await store('installed')||[])if(manifest.packs.some(p=>p.file===k))loaded.add(k)
export async function download(file){
 if(!file)return
 if(pending.has(file))return pending.get(file)
 const job=(async()=>{
 const p=manifest.packs.find(p=>p.file===file)
 if(!p)throw Error('Update the atlas')
 let records=await store(file)
 if(!records){
 records=await checked(p)
 if(records.length!==p.count||records.some(n=>nodes[n.id]?.pack!==file||!n.a||!n.url.startsWith('https://')))throw Error('Pack rejected')
 await store(file,records)
 }
 for(let n of records)if(nodes[n.id]?.pack===file)Object.assign(nodes[n.id],n)
 loaded.add(file)
 await store('installed',[...loaded])
 })()
 pending.set(file,job)
 try{await job}finally{pending.delete(file)}
}
export async function remove(file){
 await store(file,null);loaded.delete(file)
 for(let n of lib)if(n.pack===file)for(let k of ['a','detail','formula','media','chart','board','source','url','why'])delete n[k]
 await store('installed',[...loaded])
}
export const ready=n=>!n?.pack||loaded.has(n.pack)
export const ensure=id=>nodes[id]&&!nodes[id].a?download(nodes[id].pack):Promise.resolve()
export function pack(id){return manifest?.packs.find(p=>p.file===nodes[id]?.pack)}

