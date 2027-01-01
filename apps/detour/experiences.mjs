export const layouts={
 casual:{name:'Casual',hint:'A visual question, quick answers and surprise detours.',palette:['#0d4c47','#c1eb9f','#edaa7a'],tabs:['Discover','Map','Play','Library'],next:'Where next?',s:'Surprise me'},
 learner:{name:'Learners',hint:'Think first, uncover the answer and check your understanding.',palette:['#4636a3','#e5dbff','#ffbf5b'],tabs:['Learn','Map','Practice','Progress'],next:'Keep learning',s:'New question'},
 research:{name:'Researchers',hint:'Inspect evidence, figures, references and connected ideas.',palette:['#182c49','#94ceea','#eef4fd'],tabs:['Explore','Graph','Methods','Library'],next:'Explore related work',s:'Discover'},
 work:{name:'Professionals',hint:'Scan a brief, capture a takeaway and organize it by project.',palette:['#153d53','#75dfc5','#f7976d'],tabs:['Brief','Map','Tools','Projects'],next:'Other perspectives',s:'Next brief'},
 senior:{name:'Seniors & retired',hint:'Roomier reading, named controls and a listen button up front.',palette:['#354d32','#f3e8c5','#bd6e47'],tabs:['Read','Map','Activities','Saved'],next:'Read another story',s:'Next story'}
}
const profile={open:'casual',kid:'learner',teen:'learner',learn:'learner',research:'research',work:'work',older:'senior',calm:'senior'}
export const layoutOf=p=>Object.hasOwn(layouts,p.layout)?p.layout:profile[p.preset]||'casual'
export const junior=p=>['kid','teen'].includes(p.preset)
export function startingPoint(p,k,v){
 const minor=junior({preset:k})
 return {...p,preset:k,layout:profile[k]||'casual',fav:[...v[1]].filter(x=>!p.exclude.includes(x)).join(''),depth:v[2],history:minor?false:p.history,autoPics:minor?false:!!p.autoPics,learn:minor?false:!!p.learn}
}
const hash=s=>{let v=7;for(let i=0;i<s.length;i++)v=(Math.imul(v,31)+s.charCodeAt(i))>>>0;return v}
const family=n=>n.group||n.id[0]
const shuffled=arr=>arr.sort((a,b)=>a.h-b.h||a.id.localeCompare(b.id))
// Every public idea gets a place in a cycle interleaving all subjects.
// This route is labelled as a jump. It is never stored as an evidence edge.
export function makeWalk(lib){
 const subjects=new Map(),index=new Map(),buckets=new Map(),tagged=new Map()
 for(const n of lib){
 if(n.local)continue
 index.set(n.id,n)
 const key=n.id[0]
 if(!subjects.has(key))subjects.set(key,[])
 subjects.get(key).push({id:n.id,h:hash(n.title+'::'+n.id)})
 for(const [k,map] of [[family(n),buckets],...(n.tags||[]).map(t=>[t,tagged])]){
 if(!map.has(k))map.set(k,[])
 map.get(k).push(n.id)
 }
 }
 let line=[]
 for(const [k,arr] of subjects){
 shuffled(arr)
 const off=hash(k)/256
 arr.forEach((v,i)=>line.push([v.id,(i+off)/arr.length]))
 }
 line.sort((a,b)=>a[1]-b[1])
 const ids=line.map(v=>v[0]),pos=new Map(ids.map((id,i)=>[id,i]))
 return {ids,pos,buckets,tagged,index}
}
const subkey=n=>n.id[0],opening=n=>n.q.toLowerCase().split(/\s+/).slice(0,3).join(' ')
export function suggestions(n,walk,backlinks,options={}){
 const {recent=[],allowed=()=>true,prefs={},known=[],level=()=>0}=options
 if(!n||n.local||!walk.pos.has(n.id))return []
 const {ids,pos,index,buckets,tagged}=walk,here=pos.get(n.id)
 const used=new Set([n.id,...recent.slice(-9)]),badge=layoutOf(prefs)
 const fits=k=>index.has(k)&&!used.has(k)&&allowed(index.get(k))
 let jump
 for(let i=1;i<ids.length;i++){let k=ids[(here+i)%ids.length];if(fits(k)){jump=k;break}}
 if(!jump)return []
 const pool=new Map()
 const weight=(k,points,role)=>{
 if(!fits(k)||k===jump)return
 const x=index.get(k),same=subkey(x)===subkey(n),fam=family(x)===family(n)
 if(opening(x)===opening(n))points-=22
 if(fam&&badge==='research')points+=12
 if(!same&&badge==='work')points+=12
 if(level(x)===prefs.difficulty)points+=5
 if(badge==='learner')points+=known.includes(k)?-15:level(x)===1?6:1
 if(n.id.length===2&&k.length>2)points+=20
 if(prefs.fav?.includes(k[0]))points+=2
 if(prefs.exclude?.includes(k[0]))points-=20
 points+=(hash(n.id+'/'+k)%97)/10
 if(!pool.has(k)||pool.get(k).points<points)pool.set(k,{id:k,points,role})
 }
 for(const k of n.links){
 const incoming=backlinks.get(k)?.length||0
 weight(k,incoming>120?26:incoming>25?46:68,'link')
 }
 function sample(items,size,score,kind){
 if(!items?.length)return
 let start=hash(n.id)%items.length
 for(let i=0;i<Math.min(items.length,size);i++)weight(items[(start+i)%items.length],score,kind)
 }
 sample(backlinks.get(n.id),16,56,'reverse')
 for(const t of n.tags||[]){
 const span=tagged.get(t)
 if(span?.length<600)sample(span,6,span.length<50?52:39,'tag')
 }
 sample(buckets.get(family(n)),9,35,'group')
 const order=[...pool.values()].sort((a,b)=>b.points-a.points)
 const out=[]
 if(order.length)out.push(order.shift())
 if(order.length){
 const j=order.findIndex(v=>family(index.get(v.id))!==family(index.get(out[0].id))&&opening(index.get(v.id))!==opening(index.get(out[0].id)))
 out.push(order[j>=0?j:0])
 }
 for(let step=2;out.length<2&&step<ids.length;step++){
 const k=ids[(here+step)%ids.length]
 if(k!==jump&&fits(k)&&!out.some(v=>v.id===k))out.push({id:k,role:'jump'})
 }
 return [...out,{id:jump,role:'jump'}]
}
