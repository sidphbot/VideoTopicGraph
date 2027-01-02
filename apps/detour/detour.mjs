import {createToday} from './today.mjs'
import {layouts,layoutOf,startingPoint,junior,makeWalk,suggestions} from './experiences.mjs'
import {mountImage,updateMinis} from './open-media.mjs'
import {miniature,sample,tone,photos} from './portraits.mjs'
import {levels, level, fits, levelMeaning} from './levels.mjs'
import {visual,extra,version,visualCount} from './gallery.mjs'
import {subjects as sub,presets,mixes,taught,defaults,choose,experiments,hidden,missing,syllabus} from './engine.mjs'
const $=q=>document.querySelector(q), root=$('#root'),dlg=$('dialog')
import {lib,nodes,reverse,loaded,manifest,network,durable,switchNetwork,ensure,ready,pack,refresh,download,remove,rebuild,store} from './packs.mjs'
const keys=Object.keys(sub)
const glyph={
 today:'M4 5H20V21H4ZM4 10H20M8 3V7M16 3V7M9 15H15M12 12V18',
 trend:'M3 17L10 10L14 14L21 6M14 6H21V13',
 stars:'M4 16L10 6L20 11L16 20L4 16M2 16A2 2 0 1 0 6 16A2 2 0 1 0 2 16M8 6A2 2 0 1 0 12 6A2 2 0 1 0 8 6M18 11A2 2 0 1 0 22 11A2 2 0 1 0 18 11',
 flask:'M8 3H16M10 3V9L4 19Q3 21 6 21H18Q21 21 20 19L14 9V3M8 14H16',
 bookmark:'M6 4Q6 3 8 3H16Q18 3 18 5V21L12 17L6 21Z',
 search:'M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5M16 16L21 21',
 tune:'M3 7H8M12 7H21M3 17H13M17 17H21M12 7A2 2 0 1 1 8 7A2 2 0 1 1 12 7M17 17A2 2 0 1 1 13 17A2 2 0 1 1 17 17',
 spark:'M11 3L13.5 10.5L21 13L13.5 15.5L11 23L8.5 15.5L1 13L8.5 10.5ZM19 2V7M16.5 4.5H21.5',
 close:'M6 6L18 18M6 18L18 6',back:'M15 5L8 12L15 19',plus:'M4 12H20M12 4V20',minus:'M4 12H20',
 discover:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M16 8L10 10L8 16L14 14Z',
 map:'M14 5A3 3 0 1 1 8 5A3 3 0 1 1 14 5M8 17A3 3 0 1 1 2 17A3 3 0 1 1 8 17M22 17A3 3 0 1 1 16 17A3 3 0 1 1 22 17M10 8L6 14M13 8L18 14M8 17H16',
 modes:'M4 6H14V16H4ZM9 6V3H21V15H18M8 19V21H18V10H14',
 library:'M4 4V20M9 4V20M14 6L20 20',
 book:'M12 6Q6 3 2 5V19Q6 17 12 20Q18 17 22 19V5Q18 3 12 6V20',
 tick:'M4 12L9 17L20 6',more:'M5 12h.2M12 12h.2M19 12h.2',note:'M5 3H19V15L13 21H5ZM13 21V15H19M8 8H16M8 11H13',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12'
}
const icon=(name,fill=false)=>`<svg viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="${name==='more'?4:1.75}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyph[name]}"/></svg>`
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(act,body,cls='',attrs='')=>`<button data-do="${act}" class="${cls}" ${attrs}>${body}</button>`
const round=(act,ico,label,on=false)=>btn(act,icon(ico,on),'round'+(on?' on':''),`aria-label="${label}" title="${label}"`)
const small=(act,txt,ico)=>btn(act,(ico?icon(ico):'')+txt,'smallBtn')
const pill=(act,t,yes)=>btn(act,t,'filter',`aria-pressed="${!!yes}"`)
const action=(act,t,sec=false)=>btn(act,t,'btn'+(sec?' light':''))
const img=k=>miniature(nodes[k],lib)||`<img src="${k[0]}.webp" alt="">`
const unique=a=>[...new Set(a)]
const change=(arr,k)=>arr.includes(k)?arr.filter(i=>i!==k):[...arr,k]
const one=()=>({prefs:defaults(),trail:[],saved:[],known:[],seen:[],notes:{},goals:[],history:[],current:'s0',step:0})
const uid=()=>crypto.randomUUID().replaceAll('-','')
const newProject=(name='My atlas')=>({...one(),uid:uid(),name,custom:{},edges:[],changes:{},routes:[],presets:[],clips:[],pinned:{},queue:[],archived:false})
let previous,book,volatile=false,why='First stop',timer,openDetail=false
function restoreBook(){
 let initial=newProject()
 try{
  const prior=JSON.parse(localStorage.getItem('detour.v0')||'null')
  if(prior)Object.assign(initial,prior)
  let data=JSON.parse(localStorage.getItem('detour.v1')||'null')
  if(data?.projects?.length)return data
 }catch{volatile=true}
 return {projects:[initial],active:initial.uid}
}
book=restoreBook()
let state=book.projects.find(p=>p.uid===book.active)||book.projects[0]
function save(){
 try{
  localStorage.setItem('detour.v1',JSON.stringify({...book,projects:book.projects.map(s=>s.prefs.history?s:{...s,current:'s0',step:0,seen:[],history:[],trail:[],stars:[],cases:{}})}))
  volatile=false
 }catch{volatile=true;toast('Storage full. Export before closing this page.')}
}
function syncCustom(){
 for(let i=lib.length-1;i>=0;i--)if(lib[i].local){delete nodes[lib[i].id];lib.splice(i,1)}
 for(let p of book.projects)for(const item of Object.values(p.custom)){
 let s={...item,local:true,links:[],tags:[p.name],group:p.name,owner:p.uid,discovery:false}
 lib.push(s)
 }
 rebuild()
}
syncCustom()
function checkpoint(){previous=JSON.stringify(book)}
function chooseProject(id){
 revealed='';researchPane='evidence';filters=filterDefaults();lastRoutes={};following=[];returnStack=[]
 state=book.projects.find(p=>p.uid===id)||book.projects[0];book.active=state.uid
 syncCustom()
 current=nodes[state.current]?state.current:'s0';focus=current;zoom=2;panel='saved';save();go('library')
}
function owned(id){return !nodes[id]?.local||nodes[id].owner===state.uid}
function relevant(id){
 let out=[]
 for(const p of book.projects)for(let [i,e] of p.edges.entries()){
  if(e.a!==id&&e.b!==id)continue
  if(p!==state&&e.to!==state.uid)continue
  let other=e.a===id?e.b:e.a
  if(nodes[other])out.push({...e,i,other,p,outgoing:e.a===id})
 }
 return out
}
function neighbors(id){
 let n=nodes[id]
 if(!n)return []
 const privateIds=relevant(id).map(e=>e.other)
 return unique([...privateIds,...n.links,...(syllabus[id]||[]),...Object.keys(syllabus).filter(k=>syllabus[k].includes(id)),...(reverse.get(id)||[])]).filter(k=>nodes[k]&&k!==id)
}
function projectHead(){
 return `<div class="spread projectBar">${btn('workspace',icon('library')+'<span>'+esc(state.name)+'</span> ▾','light btn')+small('newnote','New idea','plus')}</div>`
}
function counted(n,w){return n+' '+w+(n===1?'':'s')}
function workspace(){
 modal('Private projects',`<p>Each project has its own graph, notes, routes and preferences. Public ideas are shared.</p><div class="wrap">${action('createProject','New project')+btn('backups','Backup & restore','btn light')+(previous?small('undo','Undo last edit'):'')}</div>
 ${book.projects.map(p=>`<div class="box gap"><div><h3>${esc(p.name)}${p===state?' · Active':p.archived?' · Archived':''}</h3><small>${counted(Object.keys(p.custom).length,'private idea')} · ${counted(p.edges.length,'link')} · ${p.saved.length} saved</small></div>
 <div class="wrap">${p!==state&&!p.archived?small('switch:'+p.uid,'Open'):''}${small('rename:'+p.uid,'Rename')+small('duplicate:'+p.uid,'Duplicate')+small('archive:'+p.uid,p.archived?'Unarchive':'Archive')+small('deleteProject:'+p.uid,'Delete')}</div></div>`).join('')}`)
}
const safeURL=x=>{try{let u=new URL(x);return u.protocol==='https:'?u.href:''}catch{return ''}}
const field=(id,label,value='',multiline=false,len=240)=>`<label><span>${esc(label)}</span>${multiline?`<textarea id="${id}" maxlength="${len}">${esc(value||'')}</textarea>`:`<input type="text" id="${id}" maxlength="${len}" value="${esc(value||'')}">`}</label>`
const val=id=>$('#'+id)?.value.trim()||''
function editIdea(id='',clip=null){
 let n=nodes[id]||{}, v=state.changes[id]||n
 modal(!id?'New private idea':n.local?'Edit private idea':'My version',`<small>${esc(state.name)} · Private on this device</small>
 ${field('mytitle','Title',v.title||clip?.title||'',false,85)+field('myq','Question',v.q||'')+field('mya','Your explanation',v.a||clip?.quote||'',true,4800)}
 <label>Subject<select id="mytopic" ${id?'disabled':''}>${keys.map(k=>`<option value="${k}" ${(id||current)[0]===k?'selected':''}>${sub[k]}</option>`).join('')}</select></label>
 ${field('mydetail','Further detail',v.detail,true,4800)+field('mymath','Formula or example',v.formula)+field('myref','Reference URL · HTTPS',v.url||clip?.url||'',false,1400)}
 ${!id?`<label class="check"><input id="useConnection" type="checkbox" checked>Link to ${esc(nodes[current].title)}</label>`:''}
 <div class="wrap">${action('commitIdea:'+id,'Save idea')+(id&&n.local?small('deleteIdea:'+id,'Delete idea'):state.changes[id]?small('revert:'+id,'Restore public version'):'')}</div>`)
}
const relationTypes=['Related to','Broader than','Narrower than','Requires','Supports','Example of','Contrasts with','Similar to']
function linkEditor(){
 modal('Connect ideas',`<small>Owned by ${esc(state.name)}</small><h3>${esc(nodes[current].title)}</h3>
 <label>Relationship<select id="kind">${relationTypes.map(v=>`<option>${v}</option>`).join('')}</select></label>
 <label>Destination project<select id="other">${book.projects.filter(p=>!p.archived).map(p=>`<option value="${p.uid}" ${p===state?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label>
 ${field('cross','Find a destination')}<label>To<select id="dest"></select></label>
 ${field('because','Why are they connected?','',true,700)}
 <div class="muted" id="linknote"></div>${action('verifyEdge','Preview link')}`)
 destinations()
}
function destinations(){
 let other=book.projects.find(p=>p.uid===val('other')), term=val('cross').toLowerCase()
 let list=unique([...Object.keys(other.custom),...other.saved,...lib.filter(n=>!n.local).map(n=>n.id)])
 $('#dest').innerHTML=list.filter(k=>nodes[k]&&k!==current&&(nodes[k].title+' '+nodes[k].q).toLowerCase().includes(term)).slice(0,100).map(k=>`<option value="${k}">${esc(nodes[k].title)}</option>`).join('')
}
let editEdge
function linksHTML(id){
 const list=relevant(id)
 return list.length?`<section class="section">${row('Private connections')+list.map(e=>`<div class="box privateLink"><small>${esc(e.p.name)} · ${e.outgoing?'→':'←'} ${esc(e.kind)}</small>${branch(e.other,e.why,'read',false)}${e.p===state?small('unlink:'+e.i,'Remove link'):''}</div>`).join('')}</section>`:''
}
function privatePanel(){
 return `<div class="wrap">${action('workspace','Manage projects',true)+small('backups','Backup')+small('video','Link video or file')+small('pinproject','Pin for offline')+(previous?small('undo','Undo edit'):'')}</div>
 <div>${Object.keys(state.custom).map(k=>branch(k,'','read',false)).join('')||'<p class="muted">Add a private idea or open My idea on any card to connect it here.</p>'}</div>
 <div>${row('Project links')+state.edges.map((e,i)=>`<div class="box"><small>${esc(nodes[e.a]?.title)} → ${esc(e.kind)}</small>${branch(e.b,e.why,'read',false)+small('unlink:'+i,'Remove link')}</div>`).join('')}</div>
 <div>${row('Linked files and videos')+state.clips.map((m,i)=>btn('clip:'+i,esc(m.title),'branch')).join('')}</div>`
}
function saveRoute(){
 const ids=state.trail.slice(-100)
 if(ids.length===0)ids.push(current)
 routeDraft=[...ids]
 modal('Save this trail',field('routeName','Trail name',nodes[ids[0]].title+' → '+nodes[ids.at(-1)].title)+`<small>${ids.length} steps · All branches stay available</small>`+action('savePath','Save trail'))
}
let routeDraft=[],following=[],stepAt=0
function pathsHTML(){
 return `<div class="wrap">${action('saveRoute','Save current trail',true)+small('lead','Lead me to…')}</div>${state.routes.map((r,i)=>`<div class="box gap"><h3>${esc(r.name)}</h3><small>Edition ${esc(r.edition)} · ${r.ids.length} steps</small><div class="path">${r.ids.map(k=>btn('read:'+k,esc(nodes[k]?.title||'Missing'))).join('')}</div><div class="wrap">${action('resume:'+i,'Replay',true)+small('continue:'+i,'Resume')+small('removeRoute:'+i,'Remove')}</div></div>`).join('')}`
}
function pathNext(){
 if(!following.length||following[stepAt]!==current)return ''
 const next=following[stepAt+1]
 return `<div class="box routeBar"><div class="spread"><small>Trail · ${stepAt+1} of ${following.length}</small>${small('endPath','Exit')}</div>${next?small('step',esc('Next · '+nodes[next].title)):'<b>Destination reached</b>'}</div>`
}
function projectAction(act,k){
 const p=book.projects.find(p=>p.uid===k)
 switch(act){
 case 'workspace':workspace();break
 case 'switch':chooseProject(k);break
 case 'createProject':case 'rename':modal(p?'Rename project':'New project',field('projectName','Project name',p?.name||'',false,55)+action('commitProject:'+k,'Save project'));break
 case 'commitProject':{
 let name=val('projectName');if(!name){$('#projectName').focus();return true}
 checkpoint()
 if(p){p.name=name;save();syncCustom();render(false);workspace()}else{let project=newProject(name);book.projects.push(project);chooseProject(project.uid)}
 break}
 case 'duplicate':checkpoint();book.projects.push(copyProject(p));save();syncCustom();workspace();break
 case 'archive':case 'deleteProject':
 if(!p.archived&&book.projects.filter(x=>!x.archived).length===1){toast('Keep one active project');break}
 if(act==='deleteProject')modal('Delete this project?',`<p>Remove ${esc(p.name)}, its private ideas and all links to them from this browser. You can undo this until the next edit or reload.</p>`+action('drop:'+k,'Delete project'))
 else{checkpoint();p.archived=!p.archived;chooseProject(p===state?book.projects.find(x=>!x.archived).uid:state.uid);workspace()}
 break
 case 'drop':checkpoint();book.projects=book.projects.filter(x=>x!==p)
 for(const v of Object.keys(p.custom))detach(v)
 for(const v of book.projects)v.edges=v.edges.filter(e=>e.to!==p.uid)
 chooseProject(book.projects.find(x=>!x.archived).uid);workspace();break
 case 'undo':if(previous){book=JSON.parse(previous);previous=null;chooseProject(book.active);toast('Edit undone')}break
 case 'newnote':editIdea();break
 case 'editnode':editIdea(current);break
 case 'commitIdea':{
 if(!val('mytitle')||!val('mya')){toast('A title and explanation are required');break}
 if(val('myref')&&!safeURL(val('myref'))){toast('Use an HTTPS reference');break}
 const id=k||val('mytopic')+'u'+uid()
 let entry={id,title:val('mytitle'),q:val('myq')||val('mytitle'),a:val('mya'),detail:val('mydetail'),formula:val('mymath'),url:safeURL(val('myref')),source:'Personal reference'}
 checkpoint()
 if(k&&!nodes[k].local)state.changes[id]=entry
 else state.custom[id]=entry
 if($('#useConnection')?.checked)state.edges.push({a:current,b:id,kind:'Related to',why:'Added from this idea',to:state.uid})
 state.saved=unique([...state.saved,id]);syncCustom();visit(id,'Your project');break}
 case 'deleteIdea':modal('Delete private idea?',`<p>This removes ${esc(nodes[k].title)} and its project links. You can undo this edit.</p>`+action('erase:'+k,'Delete idea'));break
 case 'erase':checkpoint();delete state.custom[k];detach(k);syncCustom();visit('s0','Idea removed');break
 case 'revert':checkpoint();delete state.changes[k];save();render();break
 case 'connect':linkEditor();break
 case 'verifyEdge':{
 const b=val('dest');if(!b||!val('because')){toast('Choose an idea and add a reason');break}
 editEdge={a:current,b,to:val('other'),kind:val('kind'),why:val('because')}
 modal('Confirm connection',`<small>Owned by ${esc(state.name)} · Leads to ${esc(book.projects.find(x=>x.uid===editEdge.to).name)}</small><h3>${esc(nodes[current].title)}</h3><b>${editEdge.kind} → ${esc(nodes[b].title)}</b><p>${esc(editEdge.why)}</p>`+action('makeEdge','Add connection'))
 break}
 case 'makeEdge':checkpoint();state.edges.push(editEdge);save();render(false);toast('Private connection added');break
 case 'unlink':modal('Remove this link?',`<p>${esc(state.name)} owns this link. Both ideas will remain.</p>`+action('dropEdge:'+k,'Remove connection'));break
 case 'dropEdge':checkpoint();state.edges.splice(+k,1);save();render(false);break
 case 'pinproject':pinBatch(unique([current,...state.saved,...state.known,...Object.keys(state.changes),...state.clips.flatMap(c=>c.ids),...state.routes.flatMap(r=>r.ids),...Object.keys(state.notes),...state.edges.flatMap(e=>[e.a,e.b])].map(k=>nodes[k]?.pack).filter(Boolean)));break
 case 'saveRoute':saveRoute();break
 case 'savePath':checkpoint();state.routes.unshift({name:val('routeName')||'My trail',edition:manifest?.edition||'starter',ids:[...routeDraft]});save();panel='routes';go('library');break
 case 'removeRoute':checkpoint();state.routes.splice(+k,1);save();render(false);break
 case 'resume':case 'continue':following=[...state.routes[k].ids];stepAt=act==='resume'?0:following.length-1;visit(following[stepAt],'Saved trail');break
 case 'step':visit(following[++stepAt],'Guided trail');break
 case 'endPath':following=[];render(false);break
 default:return false
 }
 return true
}
function detach(id){
 for(const p of book.projects){
 p.stars=p.stars?.filter(k=>k!==id)
 p.edges=p.edges.filter(e=>e.a!==id&&e.b!==id)
 for(let field of ['saved','trail','known','goals'])p[field]=p[field].filter(x=>x!==id)
 delete p.notes[id];if(p.current===id)p.current='s0'
 for(const c of p.clips)c.ids=c.ids.filter(k=>k!==id)
 for(const r of p.routes)r.ids=r.ids.filter(k=>k!==id)
 p.routes=p.routes.filter(r=>r.ids.length)
 }
 following=[];returnStack=returnStack.filter(k=>k!==id)
}
document.addEventListener('input',e=>{if(e.target.id==='cross')destinations()})
document.addEventListener('change',e=>{if(e.target.id==='other')destinations()})


let restoreDraft=null, chosenClip=null,restoreMedia=[]
const bytesTo64=bytes=>{let s='';for(let i=0;i<bytes.length;i+=32000)s+=String.fromCharCode(...bytes.slice(i,i+32000));return btoa(s)}
const asBytes=v=>Uint8Array.from(atob(v),s=>s.charCodeAt(0))
const utf=new TextEncoder()
async function secret(password,salt){
 const key=await crypto.subtle.importKey('raw',utf.encode(password),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},key,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
function backups(){
 modal('Backup & restore',`<p>Save your projects, connections, settings, notes and public edition references. Keep the file somewhere private. Large media files remain on this device.</p>
 <label class="check"><input type="checkbox" id="includeClips">Include my permitted attachments up to 5 MB total</label>
 <label>Optional password<input type="password" id="pass" autocomplete="new-password" placeholder="Leave blank for plain JSON"></label>
 <small>Keep your password safe. There is no password recovery.</small>
 ${action('exportV1','Export all projects')}
 <label>Import a Detour backup<input type="file" id="restoreFile" accept=".json,.detour,application/json"></label>
 <small>Enter the password above for an encrypted file. Importing shows a preview first.</small>${action('previewRestore','Review backup',true)}`)
}
function copyProject(p){
 let many=cloneProjects([p]);return {...many[0],name:p.name+' · Copy',archived:false}
}
function cloneProjects(arr){
 let map={}
 for(let p of arr){
 map[p.uid]=uid()
 for(let id of Object.keys(p.custom))map[id]=id[0]+'u'+uid()
 }
 function cp(o){
 if(Array.isArray(o))return o.map(cp)
 if(o&&typeof o==='object')return Object.fromEntries(Object.entries(o).map(([k,v])=>[Object.hasOwn(map,k)?map[k]:k,cp(v)]))
 return typeof o==='string'&&Object.hasOwn(map,o)?map[o]:o
 }
 return cp(arr)
}
function validateImport(data){
 if(data.edition==='detour-v0')data={type:'Detour-1',projects:[{...newProject('V0 import'),...data}]}
 if(data.type!=='Detour-1'||!Array.isArray(data.projects)||!data.projects.length||data.projects.length>250)throw Error('Invalid format')
 const ids=new Set(lib.filter(x=>!x.local).map(n=>n.id)), projects=new Set()
 const checked=s=>{if(typeof s!=='string'||s.length>20000)throw Error('Text expected');return s}
 for(let p of data.projects){
 if(!/^[a-f0-9]{32}$/.test(p.uid)||projects.has(p.uid))throw Error('Invalid project')
 projects.add(p.uid);checked(p.name)
 for(let [k,n] of Object.entries(p.custom)){
 if(!/^[spbnfhgarcme]u[a-f0-9]{32}$/.test(k)||n.id!==k||ids.has(k))throw Error('Invalid idea')
 ids.add(k)
 }}
 const missing=new Set()
 function exists(id){if(!ids.has(id)){missing.add(id);return false}return true}
 const projectsOut=[]
 for(let p of data.projects){
 const clean={...newProject(checked(p.name)),uid:p.uid}
 for(const slot of ['saved','trail','known','goals','seen','queue'])clean[slot]=(p[slot]||[]).filter(exists)
 for(const name of ['changes','custom'])for(let [id,v] of Object.entries(p[name]||{})){
 if(!exists(id))continue
 clean[name][id]={id,title:checked(v.title),q:checked(v.q),a:checked(v.a),detail:checked(v.detail||''),formula:checked(v.formula||''),source:'Personal reference',url:safeURL(v.url)}
 }
 for(const [id,note] of Object.entries(p.notes||{}))if(exists(id))clean.notes[id]=checked(note)
 clean.current=exists(p.current)?p.current:'s0'
 clean.routes=(p.routes||[]).map(r=>({name:checked(r.name),edition:checked(r.edition),ids:r.ids.filter(exists)})).filter(r=>r.ids.length)
 clean.edges=(p.edges||[]).filter(e=>exists(e.a)&&exists(e.b)&&projects.has(e.to)&&relationTypes.includes(e.kind)).map(e=>({a:e.a,b:e.b,kind:e.kind,why:checked(e.why),to:e.to}))
 clean.clips=(p.clips||[]).map(m=>({url:safeURL(m.url),title:checked(m.title),quote:checked(m.quote||''),time:Math.max(0,Number(m.time)||0),ids:m.ids.filter(exists)}))
 clean.archived=!!p.archived
 const f=p.prefs
 if(!Object.hasOwn(presets,f.preset)||!Object.hasOwn(mixes,f.mix)||!['Quick','Guided','In depth'].includes(f.depth))throw Error('Settings')
 for(let key of ['large','learn','history','contrast','still','autoPics'])clean.prefs[key]=!!f[key]
 for(let key of ['preset','mix','depth','fav','exclude'])clean.prefs[key]=checked(f[key])
 clean.prefs.layout=layoutOf(f)
 clean.prefs.difficulty=[1,2,3].includes(f.difficulty)?f.difficulty:0
 if(['teen','kid'].includes(f.preset))clean.prefs.learn=false
 if([...f.fav+f.exclude].some(t=>!keys.includes(t))||keys.every(t=>f.exclude.includes(t)))throw Error('Settings')
 clean.goals=clean.goals.filter(k=>Object.hasOwn(syllabus,k))
 if(!clean.prefs.history){clean.trail=[];clean.seen=[]}
 if(clean.prefs.history){
  clean.stars=unique((p.stars||clean.trail).filter(exists))
  clean.cases={}
  for(const [key,c] of Object.entries(p.cases||{})){
   if(!/^\d{1,4}$/.test(key)||Number(key)>1011||!Array.isArray(c?.answers)||!c.answers.every(i=>i===0||i===1)||![0,1,2].includes(c.step)||c.answers.length<c.step||c.answers.length>c.step+1)continue
   clean.cases[key]={updated:Number.isSafeInteger(c.updated)?c.updated:0,answers:c.answers,step:c.step,done:c.step===2&&c.answers.length===3&&!!c.done}
  }
 }
 clean.history=(clean.prefs.history?p.history||[]:[]).filter(v=>exists(v.id)).map(v=>({id:v.id,kind:checked(v.kind||'')}))
 clean.step=Math.max(0,Number(p.step)||0)
 for(let k of keys)clean.prefs.weights[k]=Math.min(10,Math.max(0,Number(f.weights?.[k])||0))
 clean.presets=(p.presets||[]).filter(z=>['','s','p','b','n','f','h','g','a','r','c','m','e'].includes(z.topic)&&[1,5,15].includes(z.minutes)).map(z=>({name:checked(z.name),topic:z.topic,minutes:z.minutes,offline:!!z.offline,fresh:!!z.fresh,radius:[2,3,4,5].includes(z.radius)?z.radius:3}))
 projectsOut.push(clean)
 }
 if(projectsOut.every(p=>p.archived))projectsOut[0].archived=false;return {projects:projectsOut,missing:missing.size}
}
async function backupTask(act){
 try{
 const password=$('#pass').value
 if(act==='exportV1'){
 let data={type:'Detour-1',edition:manifest?.edition,projects:book.projects.map(s=>s.prefs.history?s:{...s,current:'s0',step:0,seen:[],history:[],trail:[],stars:[],cases:{}})}
 if($('#includeClips')?.checked){
 let size=0;data.files=[]
 for(const key of unique(book.projects.flatMap(p=>p.clips.map(c=>c.file).filter(Boolean)))){
 const file=await store('clip:'+key);if(!file)continue
 size+=file.size
 if(size>5000000){toast('Media exceeds 5 MB. Export without videos.');return}
 data.files.push({key,type:file.type,bytes:bytesTo64(new Uint8Array(await file.arrayBuffer()))})
 }
 }
 let plain=JSON.stringify(data)
 if(password){
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},await secret(password,salt),utf.encode(plain))
 plain=JSON.stringify({type:'Detour-locked-1',salt:bytesTo64(salt),iv:bytesTo64(iv),cipher:bytesTo64(new Uint8Array(cipher))})
 }
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([plain],{type:'application/json'}));a.download=password?'my-atlas.detour':'my-atlas.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3500);dlg.close();return
 }
 let file=$('#restoreFile').files[0]
 if(!file||file.size>15000000){toast('Choose a backup under 15 MB');return}
 let data=JSON.parse(await file.text())
 if(data.type==='Detour-locked-1'){
 const out=await crypto.subtle.decrypt({name:'AES-GCM',iv:asBytes(data.iv)},await secret(password,asBytes(data.salt)),asBytes(data.cipher))
 data=JSON.parse(new TextDecoder().decode(out))
 }
 restoreDraft=validateImport(data)
 restoreMedia=[]
 for(const item of data.files||[]){
 if(!/^[a-f0-9]{32}$/.test(item.key)||typeof item.type!=='string'||!permittedFile(item.type))throw Error()
 let blob=new Blob([asBytes(item.bytes)],{type:item.type})
 if(blob.size>5000000)throw Error()
 const key=uid()
 for(let [i,p] of data.projects.entries())for(let [j,m] of (p.clips||[]).entries())if(m.file===item.key)restoreDraft.projects[i].clips[j].file=key
 restoreMedia.push([key,blob])
 }
 const duplicates=restoreDraft.projects.filter(p=>book.projects.some(x=>x.name===p.name)).length
 modal('Review backup',`<p>${restoreDraft.projects.length} projects · ${duplicates} matching names · ${restoreDraft.missing} unavailable references · ${counted(restoreMedia.length,'attachment')}</p><p>${restoreDraft.projects.map(p=>esc(p.name)).join(' · ')}</p><small>Unavailable references will be skipped. Merge keeps existing notes and adds missing entries to same-name projects. Private ideas are imported as copies. Cancel by closing this panel.</small><div class="wrap">${action('restoreCopy','Keep both')+action('restoreMerge','Merge by name',true)}</div>`)
 }catch{toast('Could not read the file. Check its format or password.')}
}
async function installBackup(merge){
 try{for(let [key,blob] of restoreMedia)await store('clip:'+key,blob)}catch{toast('Unable to store media. Restore canceled.');return}
 checkpoint()
 let incoming=cloneProjects(restoreDraft.projects),mapped={}
 for(let item of incoming){
 let same=merge&&book.projects.find(p=>p.name===item.name)
 if(same)mapped[item.uid]=same.uid
 }
 for(let item of incoming){
 for(let e of item.edges)e.to=mapped[e.to]||e.to
 let same=book.projects.find(p=>p.uid===mapped[item.uid])
 if(same){
 for(let key of ['notes','changes','custom'])same[key]={...item[key],...same[key]}
 for(let key of ['saved','known','goals','edges','routes','presets','clips'])same[key]=unique([...same[key],...item[key]])
 }else{
 if(book.projects.some(p=>p.name===item.name))item.name+=' · Restored'
 book.projects.push(item)
 }}
 save()
 if(volatile){book=JSON.parse(previous);chooseProject(book.active);toast('Restore canceled. Insufficient storage.');return}
 restoreDraft=null;restoreMedia=[];chooseProject(book.active);workspace()
}
let videoDraft=[]
function videoForm(){
 modal('Link a video',`<p>Attach your own video, image, PDF or a video URL. Paste an authorized excerpt to look for related ideas on this device.</p>
 ${field('cliptitle','Reference title')+field('clipURL','Video or YouTube URL', '',false,1400)}
 <label>Or choose a video, image or PDF<input type="file" accept="video/*,image/jpeg,image/webp,image/png,image/gif,application/pdf" id="clipfile"></label>
 ${field('when','Start time in seconds','0')+field('quote','Caption or transcript excerpt','',true,4500)}
 <label>Or use your own subtitle file<input type="file" accept=".srt,.vtt,.txt" id="subfile"></label>
 ${action('analyze','Suggest connections')}<div id="suggestions"></div>`)
}
async function analyze(){
 const f=$('#clipfile').files[0],url=safeURL(val('clipURL')),srt=$('#subfile').files[0]
 if(!f&&!url){toast('Choose a file or enter an HTTPS link');return}
 if(srt&&srt.size<2000000)$('#quote').value=(await srt.text()).replace(/^.*-->.*$|^\d+$|WEBVTT/gm,' ').replace(/\s+/g,' ').slice(0,4500)
 let kw=[...new Set((val('quote')+' '+val('cliptitle')).toLowerCase().match(/[\p{L}]{4,}/gu))].filter(t=>!['this','that','they','from','with','what','there','their','about','into','which','when','these','them','through','would'].includes(t))
 let ranks=lib.filter(n=>!n.local||owned(n.id)).map(n=>{
 const title=n.title.toLowerCase(),body=(n.q+' '+(n.tags||[]).join(' ')).toLowerCase()
 return [n.id,kw.reduce((s,t)=>s+(title.includes(t)?3:body.includes(t)?1:0),0)]
 }).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,6)
 videoDraft=unique([current,...ranks.map(r=>r[0])])
 $('#suggestions').innerHTML=`<h3>Choose connections</h3><small>Suggestions use local keyword matches. Confirm the excerpt supports each idea.</small>${videoDraft.map((k,i)=>`<label class="check"><input type="checkbox" class="clipChoice" value="${k}" ${i===0?'checked':''}>${esc(nodes[k].title)}</label>`).join('')}${action('storeClip','Save selected links')}`
}
async function storeClip(){
 const f=$('#clipfile').files[0],url=safeURL(val('clipURL')),ids=[...document.querySelectorAll('.clipChoice:checked')].map(e=>e.value)
 if(!ids.length||(!f&&!url)){toast('Select an idea and an attachment');return}
 let clip={title:val('cliptitle')||f?.name||'Video link',url,ids,time:Math.max(0,parseInt(val('when'))||0),quote:val('quote')}
 if(f){if(!permittedFile(f.type)){toast('Choose an image, PDF or video file');return}clip.file=uid();try{await store('clip:'+clip.file,f)}catch{toast('File exceeds available storage');return}}
 checkpoint();state.clips.push(clip);save();panel='project';go('library')
}
async function clipView(i){
 let c=state.clips[i],link=c.url
 if(link){
 let u=new URL(link)
 if(/(^|\.)(youtube\.com|youtu\.be)$/.test(u.hostname)&&c.time)u.searchParams.set('t',c.time+'s')
 link=u.href
 }
 let blob=c.file?await store('clip:'+c.file):null
 chosenClip=c
 let object=blob?URL.createObjectURL(blob):''
 if(object)dlg.addEventListener('close',()=>URL.revokeObjectURL(object),{once:true})
 modal('Reference',`<h3>${esc(c.title)}</h3><small>At ${fmt(c.time)} seconds · Personal reference</small>${blob?blob.type.startsWith('image/')?`<figure><img alt="${esc(c.title)}" src="${object}"></figure>`:blob.type==='application/pdf'?`<a href="${object}" download="reference.pdf">Save PDF</a>`:`<video controls playsinline src="${object}#t=${c.time}"></video>`:!link?'<small>Original file is unavailable on this device.</small>':''}${link?`<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">Open original video</a>`:''}<p>${esc(c.quote)}</p>${c.ids.map(k=>branch(k,'','read',false)).join('')}${action('ideaClip','Make a private idea',true)+small('unlinkClip:'+i,'Remove reference')}`)
}
const permittedFile=t=>t==='application/pdf'||['image/jpeg','image/webp','image/png','image/gif'].includes(t)||/^video\/[a-z0-9.+-]+$/i.test(t)
function filesAction(act,k){
 switch(act){
 case 'video':videoForm();break
 case 'clip':clipView(k);break
 case 'analyze':analyze();break
 case 'storeClip':storeClip();break
 case 'ideaClip':editIdea('',chosenClip);break
 case 'unlinkClip':modal('Remove reference?',`<p>This removes the connection and local copy from this project. The original file is unaffected.</p>`+action('deleteClip:'+k,'Remove reference'));break
 case 'deleteClip':{const [m]=state.clips.splice(+k,1);if(m.file&&!book.projects.some(p=>p.clips.some(t=>t.file===m.file)))store('clip:'+m.file,null);save();render();break}
 case 'backups':case 'export':backups();break
 case 'exportV1':case 'previewRestore':backupTask(act);break
 case 'restoreMerge':case 'restoreCopy':installBackup(act==='restoreMerge');break
 default:return false
 }
 return true
}


let leadPath=[],depthPage=0,holdTimer,holdBlock,zoomStart
const canOpen=n=>n&&(network&&!wifiBlocked()||ready(n))
const shownName=n=>state.changes[n.id]?.title||n.title
const groupOf=n=>n.group||'First discoveries'
function relation(a,b){
 let edge=relevant(a).find(e=>e.other===b)
 if(edge)return edge.kind+' · '+edge.why
 let left=nodes[a],right=nodes[b]
 if(!left||!right)return ''
 if(syllabus[a]?.includes(b))return 'Background for '+left.title
 if(syllabus[b]?.includes(a))return 'Application of '+left.title
 if(left.bridge===b&&left.why)return left.why
 if(right.bridge===a&&right.why)return 'Reverse link · '+right.why
 let term=left.tags?.find(v=>right.tags?.includes(v))
 if(term)return 'Related through '+term
 if(left.group&&left.group===right.group)return 'Compare within '+left.group
 if(left.id[0]===right.id[0])return 'Another view of '+sub[a[0]].toLowerCase()
 return sub[a[0]]+' → '+sub[b[0]]
}
function listNear(id){
 const list=neighbors(id)
 modal('Connected ideas',`<p>From ${esc(nodes[id].title)} · ${list.length} links</p><input type="search" id="nearQuery" placeholder="Filter connections" aria-label="Filter connections"><div id="nearList" data-id="${id}"></div>`)
 updateNear()
}
function updateNear(){
 const id=$('#nearList').dataset.id
 const q=val('nearQuery').toLowerCase()
 let list=neighbors(id).filter(k=>(nodes[k].q+' '+nodes[k].title).toLowerCase().includes(q))
 $('#nearList').innerHTML=`<small>${list.length} matches</small>`+list.slice(0,60).map(k=>`<div>${branch(k,relation(id,k),'focus',false)}${small('flip:'+k,'Preview')}</div>`).join('')
}
function graphSet(id){
 const field=lib.filter(n=>n.id[0]===id[0]&&(!n.local||owned(n.id)))
 const close=new Set(neighbors(id))
 const order=unique([id,...field.filter(n=>close.has(n.id)).map(n=>n.id),...field.filter(n=>n.group===nodes[id].group).map(n=>n.id),...field.map(n=>n.id)])
 return order.slice(depthPage*10,depthPage*10+10)
}
const routeBudget=()=>({1:3,5:7,15:15})[filters.minutes]||7
function pathfind(from,to){
 if(!nodes[from]||!nodes[to])return []
 let queue=[from],seen=new Map([[from,null]]),head=0
 while(head<queue.length){
 let k=queue[head++];if(k===to)break
 const edges=neighbors(k).filter(x=>!seen.has(x)&&!P().exclude.includes(x[0])&&canOpen(nodes[x])&&(!filters.offline||ready(nodes[x])))
 edges.sort((a,b)=>routeCost(a)-routeCost(b))
 for(let i of edges)if(!seen.has(i)){queue.push(i);seen.set(i,k)}
 }
 if(!seen.has(to))return []
 let route=[to]
 while(route.at(-1)!==from)route.push(seen.get(route.at(-1)))
 return route.reverse()
}
function routeCost(k){
 return (ready(nodes[k])?0:3)+(state.trail.includes(k)?(filters.fresh?4:1):0)+(P().depth==='Quick'&&nodes[k].formula?1:0)+(syllabus[k]||[]).filter(id=>!state.known.includes(id)).length
}
function lead(){
 modal('Lead me to…',`<small>From ${esc(nodes[current].title)}</small><div class="wrap">${[1,5,15].map(m=>pill('leadTime:'+m,m+' min',filters.minutes===m)).join('')}</div>${field('leadQuery','Search for your destination')}<div id="destList"></div>`)
 leadList();$('#leadQuery').focus()
}
function leadList(){
 const q=val('leadQuery').toLowerCase()
 let terms=q.split(/\s+/)
 const list=lib.filter(n=>n.id!==current&&(!n.local||owned(n.id))&&(q?terms.every(t=>(n.title+' '+n.q+' '+(n.tags||[]).join(' ')).toLowerCase().includes(t)):n.discovery)).slice(0,18)
 $('#destList').innerHTML=list.map(n=>branch(n.id,'','routeTo',false)).join('')||'<p>No matching idea. Try a shorter name.</p>'
}
function routeView(ids,title){
 leadPath=ids
 if(ids.length===0){modal('No available path',`<p>Try a different endpoint, add a private connection or download more neighborhoods.</p>${action('packs','Available packs')}`);return}
 let files=unique(ids.filter(id=>!ready(nodes[id])).map(k=>nodes[k].pack))
 modal(title,`<p>${ids.length} steps · ${files.length} download${files.length===1?'':'s'} · ${filters.minutes} min budget</p>${ids.length>routeBudget()?'<small>This path is longer than your session target. Save it for later or choose a closer destination.</small>':''}
 <div>${ids.map((k,i)=>`<div class="step"><b>${i+1}</b><div>${esc(nodes[k].title)}<small>${i?esc(relation(ids[i-1],k)):'Starting idea'}</small></div></div>`).join('')}</div>
 <div class="wrap">${action('follow','Start trail')+action('keepPath','Save trail',true)}</div>`)
}
function preview(id){
 const n=nodes[id]
 modal('Preview',`<small>${sub[id[0]]} · ${esc(groupOf(n))}</small><h2>${esc(n.q)}</h2><p>${esc(n.a||'Open this idea to download '+kb(pack(id)?.bytes||0))}</p><div class="wrap">${action('read:'+id,'Read idea')+action('focus:'+id,'On the map',true)}</div>`)
}
function chess(d,after=false){
 if(!d)return ''
 const glyphs={k:'♚',q:'♛',p:'♟',r:'♜',b:'♝',n:'♞',K:'♔',Q:'♕',P:'♙',R:'♖',B:'♗',N:'♘'}
 return `<div class="board" aria-label="Position ${after?'after':'before'} the move">${Array.from({length:64},(_,i)=>{
 const f=i%8,r=7-Math.floor(i/8),sq='abcdefgh'[f]+(r+1),piece=d[after?1:0][8*r+f]
 return `<div class="${(f+r)%2?'pale':'darkSq'} ${sq===d[after?3:2]?'spot':''}" title="${sq}">${glyphs[piece]||''}</div>`
 }).join('')}</div>${small('board:'+(after?'0':'1'),after?'Show starting position':'Play the move')}`
}
function navAction(act,k){
 switch(act){
 case 'leadTime':{let q=val('leadQuery');filters.minutes=+k;lead();$('#leadQuery').value=q;leadList();break}
 case 'lead':lead();break
 case 'routeTo':{const ids=pathfind(current,k);if(ids.length)routeView(ids,'Your route');else noPath(k);break}
 case 'follow':following=leadPath;stepAt=0;visit(following[0],'Guided route');break
 case 'keepPath':routeDraft=leadPath;modal('Save trail',field('routeName','Name',nodes[routeDraft[0]].title+' → '+nodes[routeDraft.at(-1)].title)+action('savePath','Save trail'));break
 case 'near':listNear(k);break
 case 'nextGroup':depthPage+=1;if(!graphSet(focus).length)depthPage=0;render(false);break
 case 'previousGroup':depthPage=Math.max(0,depthPage-1);render(false);break
 case 'flip':preview(k);break
 case 'last':if(returnStack.length)visit(returnStack.pop(),'Back to the fork');else if(state.trail.length>1){returnStack=state.trail.slice(0,-2);visit(state.trail.at(-2),'Back to the fork')}else history.back();break
 case 'speak':{
 if(!window.speechSynthesis){toast('Read aloud is unavailable on this device.');break}
 if(speechSynthesis.speaking){speechSynthesis.cancel();break}
 const n=state.changes[current]||nodes[current],s=new SpeechSynthesisUtterance([n.q,n.a,openDetail?n.detail:''].join(' '))
 const voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith('en'))
 if(!voice){toast('An English voice installed on this device is required.');break}
 s.voice=voice;s.rate=experience()==='senior'?.85:1;speechSynthesis.speak(s);break}
 case 'board':$('#position').innerHTML=chess(nodes[current].board,k==='1');break
 default:return false
 }
 return true
}
function pinch(e){return Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)}
root.addEventListener('touchstart',e=>{if(e.touches.length===2&&page==='map'&&e.target.closest('.plot')){zoomStart=pinch(e);clearTimeout(holdTimer)}},{passive:true})
root.addEventListener('touchmove',e=>{
 clearTimeout(holdTimer)
 if(zoomStart&&e.touches.length===2){e.preventDefault();let factor=pinch(e)/zoomStart;if(factor>1.3||factor<.75){zoom=Math.min(2,Math.max(0,zoom+(factor>1?1:-1)));depthPage=0;zoomStart=null;render(false)}}
},{passive:false})
root.addEventListener('touchend',()=>{zoomStart=null},{passive:true})
root.addEventListener('pointerdown',e=>{
 const item=e.target.closest('[data-do^="focus:"],[data-do^="read:"]')
 clearTimeout(holdTimer)
 if(item)holdTimer=setTimeout(()=>{holdBlock=item;preview(item.dataset.do.split(':')[1])},600)
})
for(let name of ['pointerup','pointercancel','pointerleave'])root.addEventListener(name,()=>clearTimeout(holdTimer))
root.addEventListener('click',e=>{if(holdBlock&&holdBlock.contains(e.target))e.stopPropagation();holdBlock=null},true)
document.addEventListener('input',e=>{if(e.target.id==='leadQuery')leadList();if(e.target.id==='nearQuery')updateNear()})
window.speechSynthesis?.getVoices()


const filterDefaults=()=>({minutes:5,topic:'',fresh:false,offline:false,radius:3})
let filters=filterDefaults(), optionsNow=[],pickAt=0,prediction='',lastRoutes={},returnStack=[]
const homeTasks=[
 ['r7','Draw every handshake','Paper and pen · 1 min','Draw four dots. Connect each pair once. Add a fifth dot. Predict the number of new lines before drawing them.','The first four dots need six lines. The fifth needs four more, one to each old dot. Crossings in your drawing do not count as extra pairs.'],
 ['a2','One gray, two backgrounds','Your screen · 1 min','Compare the two inner squares below. Cover both backgrounds with your hands, leaving just the centers visible. Do the centers look more alike?','Both squares use exactly the same digital gray. Surrounding contrast can alter their appearance. Lighting and your display also affect the result.'],
 ['c3','Find the cheaper path','Paper and pen · 1 min','Draw a triangle with stops A, B and C. Label A to C 9 minutes, A to B 4 and B to C 3. Which path uses fewer edges? Which takes less time?','A to C uses one edge. The two-edge path through B takes seven minutes, two fewer than the direct path. This assumes fixed times and no waiting.'],
 ['b5','Recall or recognize?','Paper and pen · 5 min','Read these words once. River, bell, ribbon, dust, cup, garden. Look away and write what you remember. Then check which of these appeared. Bell, road, cup, tree.','Bell and cup appeared. The second test supplies cues. One short trial can illustrate the two tasks, but it cannot measure memory ability.'],
 ['p8','Pack more waves in','Paper and pen · 1 min','Draw two horizontal lines of equal length. Fit two complete waves above one and four above the other. Compare the space from crest to crest.','With twice as many complete cycles over the same length, each cycle spans half the distance. The drawing shows wavelength and says nothing about speed.'],
 ['m3','Spend the same minute twice','Paper and pen · 1 min','Write three things you could do in the next minute. Pick one and circle the best alternative you gave up.','The value of that next-best alternative is your opportunity cost. A list of possibilities alone cannot tell someone else which option you value most.'],
 ['s7','Light a tiny Moon','Ball and ordinary room lamp · 5 min','With a fixed lamp across the room, move a ball around you at arm’s length. Look at the ball as you turn. How much of its lit side can you see?','The lit fraction you see changes with the angle. A nearby lamp gives less parallel rays than the distant Sun, and your own shadow may block it.'],
 ['g3','Where parallel roads meet','Paper and pen · 1 min','Sketch two lines of longitude on a ball-shaped Earth. Follow them north. Now draw them as parallel lines on a rectangular map. Where did the pole go?','On the sphere the lines meet. A cylindrical projection may stretch that point into an entire edge or put the pole out of reach, depending on the projection.']
]
const cutoffs=[
 ['2010-07-07','The Netherlands beat Uruguay 3–2. Spain beat Germany 1–0.','Netherlands','Spain','Spain won 1–0 after extra time on 11 July.',1],
 ['2014-07-09','Germany beat Brazil 7–1. Argentina advanced on penalties after a goalless match with the Netherlands.','Germany','Argentina','Germany won 1–0 after extra time on 13 July.',0],
 ['2018-07-11','France beat Belgium 1–0. Croatia beat England 2–1 after extra time.','France','Croatia','France won 4–2 on 15 July.',0],
 ['2022-12-14','Argentina beat Croatia 3–0. France beat Morocco 2–0.','France','Argentina','On 18 December the game finished 3–3 after extra time. Argentina won the shootout 4–2.',1]
]
const legal=k=>nodes[k]&&!P().exclude.includes(k[0])&&(!filters.offline&&canOpen(nodes[k])||ready(nodes[k]))
function eligible(ids){
 return ids.every(legal)&&(!filters.topic||ids.some(k=>k[0]===filters.topic))&&(!filters.fresh||ids.some(k=>!state.trail.includes(k)&&!state.known.includes(k)&&!state.seen.includes(k)))
}
function casesFor(key){
 const match=ids=>eligible(ids)
 if(key==='hidden')return hidden.map((h,i)=>match([...h[3].split(' '),h[7]])?i:-1).filter(i=>i>=0)
 if(key==='change')return experiments.map((h,i)=>match([h[8]])?i:-1).filter(i=>i>=0)
 if(key==='missing')return Object.keys(syllabus).filter(k=>eligible([k,...syllabus[k]]))
 if(key==='home')return homeTasks.map((h,i)=>eligible([h[0]])&&parseInt(h[2].split(' · ')[1])<=filters.minutes?i:-1).filter(i=>i>=0)
 if(key==='past')return eligible(['r0'])?cutoffs.map((_,i)=>i):[]
 const trip=key==='loop',limit=trip?Math.min(routeBudget(),6):Math.min(routeBudget(),filters.radius)
 const starts=lib.slice(0,120).filter(n=>legal(n.id)&&(!filters.topic||filters.topic===n.id[0]))
 let paths=[]
 for(let n of starts){
 let start=n.id, best=null,bestScore=-1,queue=[[start]],dist=new Map([[start,0]])
 for(let path of queue){
 const steps=path.length-1,tail=path.at(-1)
 if(steps>=limit)continue
 for(let k of nodes[tail].links){
 if(!legal(k))continue
 const next=[...path,k],subjects=new Set(next.map(v=>v[0]))
 if(trip&&k===start&&steps>=2&&subjects.size>1&&eligible(next)){
 let score=subjects.size*10-steps
 if(score>bestScore){bestScore=score;best=next}
 }
 if(path.includes(k)||!trip&&dist.has(k))continue
 dist.set(k,steps+1)
 if(!trip&&start[0]!==k[0]&&eligible(next)){
 let score=10*steps+subjects.size
 if(score>bestScore){bestScore=score;best=next}
 }
 queue.push(next)
 }
 }
 if(best)paths.push(best)
 }
 return paths.sort((a,b)=>Number(b[0]===current)-Number(a[0]===current)||new Set(b.map(k=>k[0])).size-new Set(a.map(k=>k[0])).size)
}
function filterUI(){
 return `<details id="constraints" ${filters.open?'open':''}><summary>Route settings · ${filters.minutes} min · ${sub[filters.topic]||'All subjects'}</summary><div class="gap lower">
 <label>Subject<select id="routeTopic"><option value="">All subjects</option>${keys.filter(k=>!P().exclude.includes(k)).map(k=>`<option value="${k}" ${filters.topic===k?'selected':''}>${sub[k]}</option>`).join('')}</select></label>
 <div class="wrap">${[1,5,15].map(m=>pill('minutes:'+m,m+' min',filters.minutes===m)).join('')}</div>
 <div class="wrap">${pill('fresh','Include a new idea',filters.fresh)+pill('offline','Downloaded only',filters.offline)}</div>
 <div>Surprise radius · up to <b>${filters.radius} links</b></div><div class="wrap">${[2,3,4,5].map(m=>pill('radius:'+m,m+' hops',filters.radius===m)).join('')}</div>
 <small>Time is a reading target. Muted subjects are excluded. Round trips and radius use the 120 starter ideas. Free navigation covers the whole atlas.</small>
 <div class="wrap">${small('saveFilter','Save preset')+small('resetFilter','Clear filters')}</div>
 </div></details>${state.presets.map((f,i)=>`<div class="spread">${small('repeat:'+i,'Run · '+esc(f.name))+small('removeFilter:'+i,'Remove')}</div>`).join('')}`
}
const routeCount=key=>{let amount=casesFor(key).length;return amount+' '+(key==='missing'?'goals':amount===1?'match':'matches')}
const picks=()=>optionsNow[pickAt]
function advancedMode(){
 if(!['home','past','loop','radius'].includes(mode))return ''
 const top=`<div class="spread"><small>${pickAt+1} of ${optionsNow.length}</small>${optionsNow.length>1?small('another','Try another','spark'):''}</div>`
 if(mode==='home'){
 const [k,t,m,steps,end]=homeTasks[caseNo]
 return top+`<div class="box gap"><small>${m}</small><h2>${t}</h2><p>${steps}</p>${k==='a2'?'<div class="grays" aria-label="Two squares on contrasting backgrounds"><i></i><i></i></div>':''}${reveal?`<p>${end}</p>${branch(k)}`:action('reveal','Check your observation')}</div>`
 }
 if(mode==='past'){
 const [date,clues,one,two,end,result]=cutoffs[caseNo]
 return `<label>Evidence through<select id="asof">${cutoffs.map(([d],i)=>`<option value="${i}" ${i===caseNo?'selected':''}>${d}</option>`).join('')}</select></label><div class="box gap"><small>Men’s World Cup · semifinals</small><p>${clues}</p><h2>Who will win the final?</h2>${prediction?`<small>Your pick · ${prediction}</small><p>${end}</p><p>${prediction===[one,two][result]?'You called it.':'A surprise result for your pick.'} Two semifinal scores give limited evidence.</p><a target="_blank" rel="noopener noreferrer" href="https://github.com/openfootball/worldcup.json/blob/master/${date.slice(0,4)}/worldcup.json">Check the match record</a>${small('another','Another final')}`:`<div class="wrap">${action('pickTeam:2',one)+action('pickTeam:3',two,true)}</div><small>Choose before seeing the outcome. Results from OpenFootball.</small>`}</div>`
 }
 const list=picks()
 return top+`<div class="box gap"><span class="eyebrow">${list.length-1} links · ${new Set(list.map(k=>k[0])).size} subjects</span><h2>${esc(nodes[list[0]].title)} → ${mode==='loop'?esc(nodes[list[1]].title)+' → back':esc(nodes[list.at(-1)].title)}</h2><p>${mode==='loop'?'Leave '+sub[list[0][0]]+' and return by a different connection.':'A short path to a distant idea in another subject, within your radius.'}</p>${list.map((k,i)=>`<div class="step"><b>${i+1}</b><div>${esc(nodes[k].title)}<small>${i?esc(relation(list[i-1],k)):sub[k[0]]}</small></div></div>`).join('')}<div class="wrap">${action('launch','Start route')+small('keepRoute','Save trail')}</div></div>`
}
function resetCase(){caseNo=typeof picks()==='number'?picks():0;clue=reveal=false;prediction=''}
function routeAction(act,k){
 switch(act){
 case 'mode':{
 optionsNow=casesFor(k)
 if(!optionsNow.length){modal('No matches',`<p>${filters.topic?'Try all subjects.':filters.fresh?'Turn off the new idea filter.':filters.minutes===1?'Allow five minutes for this route.':'Check your muted subjects in Preferences.'}</p>${small('close','Keep settings')+small('resetFilter','Clear filters')}</div>`);break}
 mode=k;pickAt=(lastRoutes[k]??-1)+1;pickAt%=optionsNow.length;lastRoutes[k]=pickAt;resetCase();render();break}
 case 'another':pickAt=(pickAt+1)%optionsNow.length;lastRoutes[mode]=pickAt;resetCase();render(false);break
 case 'launch':leadPath=picks();navAction('follow');break
 case 'keepRoute':leadPath=picks();navAction('keepPath');break
 case 'pickTeam':if(!prediction)prediction=cutoffs[caseNo][k];render(false);break
 case 'guess':prediction=k;render(false);break
 case 'saveFilter':modal('Save preset',field('presetName','Name',sub[filters.topic]||'My route',false,45)+action('commitFilter','Save preset'));break
 case 'commitFilter':if(!val('presetName'))return true;checkpoint();state.presets.push({...filters,name:val('presetName')});save();render(false);break
 case 'repeat':filters={...filterDefaults(),...state.presets[k],open:true};render(false);toast('Preset applied. Select a mode to rotate its examples.');break
 case 'removeFilter':checkpoint();state.presets.splice(+k,1);save();render(false);break
 case 'minutes':case 'radius':filters[act]=+k;filters.open=true;render(false);break
 case 'fresh':case 'offline':filters[act]=!filters[act];filters.open=true;render(false);break
 case 'resetFilter':filters=filterDefaults();render(false);break
 default:return false
 }
 return true
}
document.addEventListener('change',e=>{
 if(e.target.id==='routeTopic'){filters.topic=e.target.value;filters.open=true;render(false)}
 if(e.target.id==='asof'){pickAt=+e.target.value;resetCase();render(false)}
})
function guessPanel(d){
 const expected=['Down','Up','Up','Down','Hidden','Down'][caseNo]
 const choices=caseNo===4?['Visible','Hidden']:['Up','Down']
 const ask=['speed along the beam','chance of a match','number of pairs','wavelength','detection','probability of all sixes'][caseNo]
 return `<p>${d[2]} goes from ${d[7]}${d[3]} to ${d[5]}${d[3]}. What happens to the ${ask}?</p>${prediction?`<p><b>${prediction===expected?'Correct.':'Your pick was '+prediction+'.'}</b> ${expected} · ${d[10](d[7])[0]} → ${d[10](d[5])[0]}</p><small>Now explore the full range.</small>`:`<div class="wrap">${choices.map(v=>action('guess:'+v,v,true)).join('')}</div>`}`
}

let wifiOnly=false,watchedGroup=''
try{wifiOnly=localStorage.getItem('detour.wifi')==='yes'}catch{}
const wifiBlocked=()=>wifiOnly&&!['wifi','ethernet'].includes(navigator.connection?.type)
function connectivity(){
 
 const blocked=wifiBlocked()
 return `<div class="wrap">${pill('wifi','Wi-Fi only',wifiOnly)}${small('changes','Release notes')+small('groups','Browse collections')}</div>${blocked?'<small>Could not confirm Wi-Fi. Downloads paused. Turn off Wi-Fi only to allow them.</small>':''}<small id="freeSpace"></small>`
}
function storageReport(){
 navigator.storage?.estimate?.().then(r=>{
 const target=$('#freeSpace')
 if(target&&r.quota)target.textContent=kb(r.usage)+' used · approximately '+kb(Math.max(0,r.quota-r.usage))+' browser space available'
 }).catch(()=>{})
}
function collectionPicker(area=''){
 const groups=new Map()
 for(const n of lib){
 if(n.local||area&&area!==n.id[0])continue
 const key=groupOf(n)
 if(!groups.has(key))groups.set(key,{n:0,id:n.id})
 groups.get(key).n++
 }
 modal(area?sub[area]+' collections':'Browse collections',`<input type="search" id="groupFind" placeholder="Find a collection" aria-label="Find a collection"><small>${groups.size} collections · choose one to see its questions</small><div id="glist">${[...groups.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([g,v])=>btn('openGroup:'+v.id,img(v.id)+`<span>${esc(g)}<small>${v.n} ideas</small></span>`,'branch')).join('')}</div>`)
}
document.addEventListener('input',e=>{if(e.target.id==='groupFind')for(let t of $('#glist').children)t.style.display=t.textContent.toLowerCase().includes(e.target.value.toLowerCase())?'':'none'})
function revisions(){
 modal('Release notes',`<div class="box gap"><h3>1.11 · Five ways to explore</h3><p>Choose your layout from the bar above the card. Play The blind spot in Activities. New discovery choices help you leave loops and visit the whole atlas.</p></div><div class="box gap"><h3>1.5 · Personal atlas</h3><p>Private projects, seven route modes, guided navigation and portable backups. Added a more direct route from machine learning to visual detection.</p><h3>1.4 · 12,000 ideas</h3><p>3,600 discovery cards. New chemistry, astronaut biographies, World Cup comparisons and machine-learning examples. Clarified an artwork that shares its name with a food.</p><h3>Previous editions</h3><p>1.3 · 11,000 ideas<br>1.2 · 6,864 ideas<br>1.1 · 1,974 ideas<br>Starter · 120 ideas</p></div><p>Public records have automated source and consistency checks. The expanded atlas still needs editorial review. A connection can suggest a comparison without implying cause.</p><a href="./credits.txt" target="_blank" rel="noopener">Data credits &amp; licenses</a><a href="./media-credits.txt" target="_blank" rel="noopener">Image credits &amp; usage</a><a href="./geo-credits.txt" target="_blank" rel="noopener">Map &amp; flag credits</a>`)
}
function noPath(k){
 const backup=filters.offline||!network
 if(!backup){routeView([],'Your route');return}
 let permitted=[current],seen=new Set(permitted),gap
 for(let a of permitted){
  for(let b of neighbors(a)){
   if(seen.has(b)||P().exclude.includes(b[0]))continue
   if(ready(nodes[b])){seen.add(b);permitted.push(b)}
   else if(!gap||b===k)gap=[a,b]
  }
 }
 if(!gap){routeView([],'Your route');return}
 const [at,need]=gap
 modal('A pack is missing',`<p>You can reach ${esc(nodes[at].title)}. The next missing idea is ${esc(nodes[need].title)} · ${kb(pack(need)?.bytes||0)}.</p><div class="wrap">${small('read:'+at,'Read the last available idea')+action('queuePack:'+need,'Queue the pack')}</div>`)
}
function additionalAction(act,k){
 switch(act){
 case 'queuePack':state.queue=unique([...state.queue,k]);save();dlg.close();toast('Queued for the next download');break
 case 'changes':revisions();break
 case 'groups':collectionPicker(k);break
 case 'openGroup':topic='';onlyOpen=false;query='';watchedGroup=groupOf(nodes[k]);search();break
 case 'clearGroup':watchedGroup='';query='';search();break
 case 'wifi':wifiOnly=!wifiOnly;try{localStorage.setItem('detour.wifi',wifiOnly?'yes':'no')}catch{}catalogue(true);if(!wifiBlocked())drainQueue();break
 case 'historyReset':return false
 default:return false
 }
 return true
}
function groupHeader(){
 return watchedGroup?`<div class="spread"><b>${esc(watchedGroup)}</b>${small('clearGroup','All collections')}</div>`:`<div class="wrap">${small('groups','Browse collections')}</div>`
}
function definition(id){
 if(!['kid','teen','learn','older','calm'].includes(P().preset))return ''
 const category=nodes[id].group||sub[id[0]]
 const terms=[
 [/physics|waves/i,'Wavelength','The distance between matching points on successive waves.'],
 [/energy from stars|stellar|astronomy|galaxies|clusters|planet/i,'Orbit','A curved path one body follows around another under gravity.'],
 [/learning machines|computing/i,'Model','A set of rules or calculations that turns an input into a result.'],
 [/volcan|earth|crust/i,'Plate','One of the moving pieces of Earth’s hard outer layer.'],
 [/chess/i,'Square names','A letter gives the column, then a number gives the row from White’s side.'],
 [/population|economic|work and/i,'Percent','A share out of a hundred. A change from 10 to 11 is a ten percent increase.'],
 [/bird|animal|life cycle/i,'Species','A group of living things scientists classify together based on shared biological traits and history.'],
 [/language/i,'Word order','The sequence in which parts of a sentence appear, such as a subject followed by a verb.'],
 [/mineral|crystal/i,'Chemical formula','Letters stand for elements. Numbers tell you how many of each atom to count.']
 ]
 const match=terms.find(([pattern])=>pattern.test(category))
 if(!match)return ''
 return `<details><summary>Word guide · ${match[1]}</summary><p>${match[2]}</p></details>`
}
function storyPrompt(n){
 const example=nodes[adjacent(n.id).find(k=>!returnStack.slice(-5).includes(k)&&!nodes[k]?.local)]
 if(!example)return ''
 let lead=P().preset==='kid'?'Look for one thing that changes.':P().preset==='teen'?'Can you explain the link in your own words?':'Make a prediction before the next turn.'
 return `<div class="muted">${lead} ${esc(example.q)}</div>`
}

function toast(t){clearTimeout(timer);if(dlg?.open){let line=dlg.querySelector('.notice');if(!line){line=document.createElement('div');line.className='notice';dlg.prepend(line)}line.textContent=t;timer=setTimeout(()=>line.remove(),3000);return}$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',2400)}
let current=nodes[state.current]?state.current:'s0',focus=current,zoom=2,page='discover',panel='saved',mode='',caseNo=0,reveal=false,clue=false,selectedGoals=[],sourceId=current
const P=()=>state.prefs
function fmt(n){return n.toLocaleString('en-US')}
const kb=n=>n<1000000?Math.ceil(n/1000)+' KB':(n/1000000).toFixed(1)+' MB'
const statusLine=()=>btn('packs',`<i></i><b>Atlas · ${fmt(manifest?.count||120)} ideas</b><span>${fmt(manifest?.openers||36)} discoveries</span>${icon('more')}`,'atlasline')

let packTopic='',moreCount=30
function catalogue(keep=false){
 storageReport()
 const total=manifest?.count||120,readyN=120+(manifest?.packs||[]).reduce((a,p)=>a+(loaded.has(p.file)?p.count:0),0)
 const sel=(manifest?.packs||[]).filter(p=>!packTopic||p.subject===packTopic)
 modal('Your atlas',`<div class="box dark gap"><div class="eyebrow">Edition ${manifest?.edition||'starter'} · ${fmt(manifest?.openers||36)} discoveries</div><h2>${fmt(total)} ideas available</h2>
 <div class="meter"><div style="width:${100*readyN/total}%"></div></div>
 <div>${fmt(readyN)} on this device · ${counted(loaded.size,'extra pack')}</div>
 <small class="muted">${durable?'Text packs are stored in this browser. Your private notes stay separate.':'Temporary session. Persistent storage unavailable.'}</small></div>
 <div class="wrap">${btn('off',network?'Network on':'Offline only','btn light')+btn('update','Check for updates')}</div>
 <div><b>Visuals · 1.${version}</b><br>${fmt(visualCount)} illustrated ideas in the full atlas. Diagrams work offline with downloaded text. ${availableArt>version?'<b>Refresh to load new visuals.</b>':''}</div>
 <small>${network?'New editions appear automatically. An opened idea loads its text pack. '+(P().autoPics?'Automatic Wikimedia lookups are on.':'Extra media requires a tap.'):'Pack downloads and update checks are paused. Source links open external websites.'}</small>
 <div class="wrap">${pill('packtopic:','All',!packTopic)+keys.map(k=>pill('packtopic:'+k,sub[k]+' '+(manifest?.subjects[k]||10),packTopic===k)).join('')}</div>
 <div class="wrap">${action('downall','Download '+(packTopic?sub[packTopic]:'all')+' · '+kb(sel.reduce((n,p)=>n+(loaded.has(p.file)?0:p.bytes),0)),true)}${small('browsepack','Explore','search')}</div>
 ${connectivity()}<div id="progress" role="status"></div>
 <div>${sel.map((p,i)=>`<div class="packrow"><div><b>${esc(p.group)} · ${i+1}</b><small>${sub[p.subject]} · ${p.count} ideas · ${kb(p.bytes)}</small></div>${loaded.has(p.file)?small('unpin:'+p.file,'Remove'):small('pin:'+p.file,'Get')}</div>`).join('')}</div>`,keep)
}
let availableArt=0
async function checkArt(){
 try{
 const r=await fetch('./visual-release.json',{cache:'no-store'})
 if(!r.ok)return
 const v=await r.json()
 if(Number.isInteger(v.version)&&v.version>version&&v.version>availableArt){
 availableArt=v.version
 toast('New visuals available. Refresh to see them.')
 }
 }catch{}
}
async function checkUpdates(manual=false){
 if(wifiBlocked()){if(manual)toast('Wi-Fi could not be confirmed');return}
 if(!network){if(manual)toast('Turn on the network to update');return}
 checkArt();if(manual)toast('Checking for a new edition…')
 try{
 let before=manifest?.count||120
 if(await refresh()){
 document.querySelectorAll('.atlasline').forEach(t=>t.outerHTML=statusLine())
 toast(before===manifest.count?'Updated to edition '+manifest.edition:fmt(manifest.count-before)+' new ideas available')
 if(!dlg.open&&!$('#variable')&&(page==='discover'||page==='map'))render(false)
 }else if(manual)toast('You have the latest edition')
 if(manual){catalogue(true);drainQueue()}
 }catch{if(manual)toast('Could not update. Your previous edition is safe.')}
}
async function pinBatch(list){
 if(!network||wifiBlocked()){toast('Check network settings to download');return}
 let total=0
 try{for(let file of unique(list.filter(Boolean))){
 if(!network||wifiBlocked())break
 const p=$('#progress');if(p)p.textContent='Saving pack '+(total+1)+' of '+list.length+'…'
 await download(file);total++
 }
 if($('#progress'))catalogue(true)
 toast(counted(total,'pack')+' saved on this device')
 }catch{toast('Incomplete download. Completed packs kept.')}
}
function graphSeries(d){
 if(!d)return ''
 let vals=d.values,lo=Math.min(...vals),hi=Math.max(...vals)
 let coord=vals.map((v,i)=>[10+312*(d.years[i]-d.years[0])/(d.years.at(-1)-d.years[0]),80-66*(v-lo)/(hi-lo||1)].join(',')).join(' ')
 return `<div class="chart"><b>${esc(d.label)}</b><svg viewBox="0 0 332 94" role="img" aria-label="Time series from ${d.years[0]} to ${d.years.at(-1)}"><polyline stroke="#138371" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" fill="none" points="${coord}"/></svg><div class="spread"><small>${d.years[0]} · ${fmt(vals[0])}</small><small>${d.years.at(-1)} · ${fmt(vals.at(-1))}</small></div></div>`
}
const loadMessage=n=>`<div class="box gap"><div class="eyebrow">${esc(n.group)} · ${kb(pack(n.id)?.bytes||0)}</div><h2>${esc(n.title)}</h2><p>${network&&!wifiBlocked()?'Opening this neighborhood…':'This idea is outside your saved packs.'}</p>${action('fetch:'+n.id,network&&!wifiBlocked()?'Retry download':'Queue for later',true)+small('packs','Manage downloads')}</div>`
let inFlight=new Set()
function warm(id){
 if(!id||nodes[id]?.a||!nodes[id]?.pack||inFlight.has(id)||((!network||wifiBlocked())&&!ready(nodes[id])))return
 inFlight.add(id)
 ensure(id).then(()=>{
 if((page==='map'&&focus===id||page==='discover'&&current===id)&&!dlg.open)render(false)
 }).catch(()=>toast('Pack unavailable. Retry when connected.')).finally(()=>inFlight.delete(id))
}
function dataAction(act,k){
 switch(act){
 case 'pin':pinBatch([k]);break
 case 'off':switchNetwork(!network);catalogue(true);if(network)drainQueue();break
 case 'unpin':modal('Remove download?',`<p>You can download this pack again. Notes and saved ideas will stay on this phone.</p>${action('rmPack:'+k,'Remove this pack')}`);break
 case 'rmPack':remove(k).then(()=>catalogue());break
 case 'downall':pinBatch(manifest?.packs.filter(p=>(!packTopic||packTopic===p.subject)&&!loaded.has(p.file)).map(p=>p.file)||[]);break
 case 'packtopic':packTopic=k;catalogue(true);break
 case 'update':checkUpdates(true);break
 case 'packs':catalogue();break
 case 'browsepack':watchedGroup='';topic=packTopic;query='';onlyOpen=false;search();break
 case 'moreResults':moreCount+=30;results(false);break
 case 'fetch':if(network&&!wifiBlocked())warm(k);else{state.queue=unique([...(state.queue||[]),k]);save();toast('Queued for when the network is on')};break
 default:return false
 }
 return true
}
async function drainQueue(){
 if(!network||wifiBlocked())return
 for(let k of state.queue||[]){
 try{await ensure(k);state.queue=state.queue.filter(t=>t!==k);save()}catch{break}
 }
}
setInterval(()=>{if(!document.hidden)checkUpdates()},120000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdates()})
addEventListener('online',drainQueue)


function record(id,kind){
 state.current=id
 if(P().history){
  state.stars=unique([...(state.stars||state.trail),id])
  state.trail=[...state.trail,id].slice(-150)
  if(nodes[id].discovery)state.seen=unique([...state.seen,id])
  if(kind)state.history=[...state.history,{id,kind}].slice(-150)
 }
 save()
}
function visit(id,kind='Followed a link',push=true){
 if(kind!=='Back to the fork'&&current!==id&&nodes[id])returnStack=[...returnStack.slice(-80),current]
 depthPage=0;window.speechSynthesis?.cancel();
 if(!nodes[id])return
 if(current!==id){revealed='';researchPane='evidence'}
 current=id;focus=id;zoom=2;page='discover';openDetail=P().depth==='In depth';why=kind
 if(push)history.pushState({page,id,why},'','#'+id)
 record(id,kind);render()
}
function go(name,push=true){
 page=name
 if(page==='map'){focus=current;zoom=2}
 if(page==='modes'){mode='';caseNo=0}
 if(push)history.pushState({page,id:current,why},'','#'+name+'/'+current)
 render()
}
function surprise(){
 const next=choose(lib.filter(n=>!n.local&&canOpen(n)),{...P(),recent:state.trail.slice(-5).map(k=>nodes[k]?.group)},state.seen,current,state.step++)
 if(!next){toast('Try a different difficulty, subject or offline pack.');return}
 if(!lib.some(n=>fits(n,P().difficulty)&&n.discovery&&!P().exclude.includes(n.id[0])&&!state.seen.includes(n.id)))state.seen=nodes[current].discovery?[current]:[]
 visit(next.id,next.reason)
}
function branch(id,extra='',act='read',showQ=true){
 let n=nodes[id]
 if(!n)return '';n=state.changes[id]?{...n,...state.changes[id]}:n;return btn(act+':'+id,`${img(id)}<span>${showQ?esc(n.q):esc(n.title)}${extra?`<small class="hint">${esc(extra)}</small>`:''}</span>`+icon(state.saved.includes(id)?'bookmark':extra?'map':'book',state.saved.includes(id)),'branch'+(extra?' bridge':''))
}
function row(title,fn){return `<div class="summary"><span class="eyebrow">${title}</span>${fn||''}</div>`}
function collectionVisual(n){
 if(!n.group||n.local)return ''
 const example=lib.find(m=>m.id!==n.id&&m.group===n.group&&m.a&&!m.local&&m.id[0]===n.id[0])
 const view=example&&visual(example)
 return view?view+'<small>Collection example · '+esc(example.title)+'</small>':''
}
let walkCache,walkCount=0,walkStart,walkManifest
const experience=()=>layoutOf(P()),layoutInfo=()=>layouts[experience()]
let revealed='',researchPane='evidence'
const memoKey=()=>state.uid+'_'+current
function layoutOptions(p,quick=false){
 return `<div class="layoutChoices">${Object.entries(layouts).map(([id,v])=>{
 const active=layoutOf(p)===id
 return btn((quick?'wear:':'look:')+id,`<i class="swatch" aria-hidden="true">${v.palette.map(c=>`<i style="background:${c}"></i>`).join('')}</i><span><b>${v.name}</b><small>${v.hint}</small></span>${active?icon('tick'):''}`,'layoutChoice',`aria-pressed="${active}"`)
 }).join('')}</div>`
}
function layoutsDialog(){
 modal('Choose a layout',layoutOptions(P(),true)+`<p class="muted">For this project. Switching layouts keeps your interests, difficulty and privacy settings.</p>${small('prefs','Starting point and accessibility','tune')}`)
}
function decorate(){
 const key=experience(),v=layoutInfo()
 document.documentElement.dataset.layout=key
 const d=$('#layoutStrip')
 let other=key==='work'?small('workspace',esc(state.name),'library'):key==='research'?small('near:'+current,neighbors(current).length+' connections','map'):key==='senior'?small('fontToggle',P().large?'Standard text':'Larger text'):key==='learner'?small('panel:known',state.known.length+' understood','tick'):small('td:trending','Trending','trend')
 d.innerHTML=btn('layouts',`<i class="dotmark" aria-hidden="true"></i>${v.name} <i aria-hidden="true">⌄</i>`,'layoutTrigger','aria-label="Choose layout · '+v.name+'"')+other
 document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()
}
function routeChoices(n){
 if(n.local)return ''
 if(!walkCache||walkCount!==lib.length||walkStart!==lib[120]||walkManifest!==manifest){
 walkCache=makeWalk(lib);walkCount=lib.length;walkStart=lib[120];walkManifest=manifest
 }
 const ids=suggestions(nodes[n.id],walkCache,reverse,{prefs:P(),recent:[...state.trail.slice(-6),...returnStack.slice(-4)],allowed:canOpen,known:state.known,level})
 const rows=ids.map(({id,role})=>{
 const t=nodes[id]
 let why=role==='jump'?'Change subject · '+sub[id[0]]:role==='reverse'?'Linked back from '+groupOf(t):role==='tag'||role==='group'?relation(n.id,id):n.bridge===id&&n.why?n.why:relation(n.id,id)
 if(role==='jump'&&n.id[0]===id[0])why='Elsewhere in '+sub[id[0]]
 if(experience()==='research')why=levels[level(t)]+' · '+why
 return branch(id,why,role==='jump'?'jump':'read',!['work','research'].includes(experience()))
 })
 return rows.join('')||'<p class="muted">More ideas are available when you reconnect or download another pack.</p>'
}
function lab(){
 const d=$('#dialog')
 modal('The blind spot',`<iframe class="interactiveLab" src="./blindspot.html" title="The blind spot · interactive trail"></iframe>`)
 d.classList.add('labOpen')
 d.addEventListener('close',()=>{d.classList.remove('labOpen');d.querySelector('iframe.interactiveLab')?.remove()},{once:true})
}
window.addEventListener('message',e=>{
 let f=$('#dialog iframe.interactiveLab')
 if(!f||e.source!==f.contentWindow||e.origin!==location.origin||!['e0','p1','s2','p4'].includes(e.data))return
 visit(e.data,'The blind spot')
})
function readingActions(act,k){
 const n=nodes[current]
 switch(act){
 case 'layouts':layoutsDialog();break
 case 'wear':
 if(!Object.hasOwn(layouts,k))return true
 P().layout=k;revealed='';researchPane='evidence';window.speechSynthesis?.cancel();save();render(true);break
 case 'look':
 if(!Object.hasOwn(layouts,k))return true
 draft.layout=k;prefs(true);break
 case 'lab':lab();break
 case 'jump':visit(k,'Atlas detour');break
 case 'fontToggle':P().large=!P().large;save();render(false);break
 case 'checkIdea':revealed=memoKey();render(false);break
 case 'tryAgain':revealed='';if(state.known.includes(current))state.known=change(state.known,current);save();render(false);break
 case 'gotIt':if(!state.known.includes(current))state.known=change(state.known,current);save();render(false);toast('Marked as understood');break
 case 'pane':if(['evidence','figure','reference'].includes(k)){researchPane=k;render(false)}break
 case 'cite':{
 const ref=n.title+' — '+n.source+'\n'+n.url
 modal('Reference',`<label>Record and source<textarea readonly id="reference" rows="5">${esc(ref)}</textarea></label>${action('copyRef','Copy reference')}`);break}
 case 'copyRef':{
 const el=$('#reference');el.select()
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(el.value).then(()=>toast('Reference copied')).catch(()=>toast('Copy the selected reference'))
 else toast('Copy the selected reference')
 break}
 case 'memo':
 modal('Project takeaway',`<h3>${esc(state.name)} · ${esc(n.title)}</h3><label>What can you use from this idea?<textarea id="takeaway" rows="5" maxlength="4000" placeholder="A possible application, a question or a decision">${esc(state.notes[current]||'')}</textarea></label><small>Saved with your private notes in this project.</small>${action('keepMemo','Save note and bookmark')}`);break
 case 'keepMemo':{
 const text=$('#takeaway').value.trim();if(!text){toast('Add a takeaway first.');return true}
 checkpoint();state.notes[current]=text;state.saved=unique([...state.saved,current]);save();render(false);toast('Saved to '+state.name);break}
 case 'quickListen':{
 if(window.speechSynthesis?.speaking){speechSynthesis.cancel();return true}
 navAction('speak');break}
 default:return false
 }
 return true
}
function experienceCard(n,plate,note,saved,detail){
 const key=experience(),original=nodes[current],title=esc(n.title),q=esc(n.q),sourceName=esc(original.source||'Personal record')
 const top=`<div class="spread topinfo"><span class="eyebrow">${sub[current[0]]}${n.local?' · Private':' · '+levels[level(original)]}</span>${round('save','bookmark',saved?'Remove bookmark':'Save idea',saved)}</div>`
 const visual=`${plate?`<div class="visual">${plate}</div>`:`<div class="art"><img alt="" src="${n.id[0]}.webp"></div>`}<div id="imageSlot"></div>`
 const intro=`${pathNext()}${state.changes[current]?'<small>Personal version · original evidence and diagram</small>':n.local?`<small>Private · ${esc(groupOf(n))}</small>`:''}`
 const position=n.board?`<details><summary>Try the position</summary><div id="position">${chess(n.board)}</div></details>`:''
 const a=`<p class="answer">${esc(n.a)}</p>`
 const detailText=`<div class="more">${n.detail?`<p class="answer">${esc(n.detail)}</p>`:''}${n.formula?`<div class="formula">${esc(n.formula)}</div>`:''}
 ${note?`<div class="explain"><h3>${esc(note.title)}</h3><p>${esc(note.text)}</p>${note.formula?`<div class="formula">${esc(note.formula)}</div>`:''}</div>`:''}</div>`
 const clips=state.clips.map((m,i)=>m.ids.includes(current)?small('clip:'+i,esc(m.title)):'').join('')
 const toggle=small('detail',detail?'Less':(n.formula||note?.formula)?'Example & math':'Go deeper',detail?'minus':'plus')
 const source=small('source:'+current,'Source','book'),edit=small('options','My idea','more')
 const tools=`<div class="tools">${toggle+source+edit}</div>`
 const story=P().depth==='Guided'||junior(P())?storyPrompt(n):''
 const question=`<h1>${q}</h1>`
 const summary=detail?a+detailText:a
 const noteBox=state.notes[current]?`<div class="annotation"><strong>My note</strong><p>${esc(state.notes[current])}</p></div>`:''
 let body=''
 if(key==='casual'){
 body=top+intro+visual+question+position+a+definition(current)+clips+(detail?detailText:'')+tools+story
 }else if(key==='learner'){
 const known=state.known.includes(current),open=revealed===memoKey()||known
 const lead=known?'Review what you know':junior(P())?'What’s your guess?':'Make a prediction'
 body=top+intro+`<div class="lessoncue">${icon('spark')}${lead}</div>`+question+
 (open?visual+position+a+definition(current)+(detail?detailText:'')+tools+`<div class="lessonResult">${known?`<strong>${icon('tick')} Understood</strong>`:action('gotIt','I understand')}${small('tryAgain','Try again')}</div>`+clips+noteBox:`<p class="think">Take a moment to guess. Then see how your idea compares.</p>${action('checkIdea','Reveal the answer')}<div class="wrap">${source+edit}</div>`)
 }else if(key==='research'){
 const tabs=[['evidence','Evidence'],['figure','Figure'],['reference','Reference']]
 const pane=researchPane
 const actions=`<div class="wrap">${small('options','Annotate','note')+small('near:'+current,'All links','map')+(n.local?'':small('cite','Cite','book'))}</div>`
 const ref=`<div class="citation"><strong>${sourceName}</strong><p>${n.local?'Private project entry.':original.pack?'Derived from a public record. Automated checks only.':'Starter record. No expert sign-off.'}</p>${source}</div>`
 const content=pane==='evidence'?`<h3>${q}</h3>${a}${original.formula&&!detail?`<div class="formula">${esc(original.formula)}</div>`:''}${detail?detailText:''}<div class="wrap">${toggle+small('pane:figure','View figure')}</div><small>${sourceName}</small>`:pane==='figure'?visual+position+(note?`<p class="answer">${esc(note.text)}</p>${note.formula?`<div class="formula">${esc(note.formula)}</div>`:''}`:'')+source:ref
 body=top+intro+`<h1>${title}</h1><div class="recordID">${esc(groupOf(n))} · ${esc(n.id)}</div><div class="tabrow">${tabs.map(([k,t])=>btn('pane:'+k,t,'',`aria-pressed="${k===pane}"`)).join('')}</div><div class="paper">${content}</div>`+actions+noteBox+clips
 }else if(key==='work'){
 body=top+intro+`<div class="briefTitle"><h1>${title}</h1>${img(current)}</div><p class="briefQuestion">${q}</p>`+a+`<div class="briefActions">${action('memo',state.notes[current]?'Edit takeaway':'Capture takeaway')+small('connect','Connect','map')}</div>`+noteBox+`<details class="fold"><summary>Figure &amp; supporting data</summary>${visual}${position}${detail?'':detailText}</details>`+(detail?detailText:'')+tools+clips
 }else{
 body=top+intro+question+`<div class="listenRow">${btn('quickListen','Listen / stop','btn')+btn('save',saved?'Saved ✓':'Save','btn light')}</div>`+summary+`<details class="fold"><summary>View illustration</summary>${visual}${position}</details><div class="wrap seniorTools">${btn('detail',detail?'Shorter version':'Read more','btn light')+small('source:'+current,'Source')+small('options','My notes')}</div>`+clips
 }
 return `<section class="activePanel" data-base="${tone(n.id)}" style="--tone:${tone(n.id)}">${body}</section>`
}

function article(){
 let n=state.changes[current]?{...nodes[current],...state.changes[current]}:nodes[current],saved=state.saved.includes(current),detail=openDetail||P().depth==='In depth'&&openDetail!==false
 if(!n.a)return `<article class="reading">${statusLine()}${loadMessage(n)}<div class="wrap lower">${small('last','Back','back')+small('lead','Lead me to…')}</div></article>`
 const hidden=experience()==='learner'&&revealed!==memoKey()&&!state.known.includes(current)
 const plate=hidden?'':visual(nodes[current])||collectionVisual(nodes[current]),note=hidden?null:extra(nodes[current])
 return `<article class="reading">${experienceCard(n,plate,note,saved,detail)}
 ${n.local?'':row(layoutInfo().next,small('map','View map','map'))}
 <div class="nextList">${routeChoices(n)}</div>
 ${syllabus[n.id]?`<details><summary>Background ideas</summary>${syllabus[n.id].map(k=>branch(k,'Prerequisite','read',false)).join('')}</details>`:''}
 ${linksHTML(n.id)}
 <div class="wrap lower">${(state.trail.length>1||returnStack.length)?small('last','Back','back'):''}${small('lead','Lead me to…','map')+small('speak','Listen')+small('saveRoute','Save trail')+small('connect','Connect')}</div>
 ${statusLine()}<div class="line under"><span>${esc(why)} · ${n.discovery?'Discovery':'Concept'}</span>${small('why','Why this?')}</div>
 </article>`
}
const adjacent=neighbors
function graph(id,level){
 let near=adjacent(id).slice(0,5),focusKey=id[0],items,xy
 if(level===0){items=keys;xy=items.map((_,i)=>[17+(i%3)*33,11+Math.floor(i/3)*26])}
 if(level===1){items=graphSet(id)
;xy=items.map((_,i)=>[25+(i%2)*50,10+Math.floor(i/2)*20])}
 if(level===2){items=[id,...near];xy=[[50,50],[21,17],[79,17],[50,84],[18,66],[82,66]]}
 let lines='';if(level===2)for(let i=1;i<items.length;i++)if(relevant(id).some(e=>e.other===items[i])){let a=xy[0],b=xy[i];lines+=`<line stroke-width="2.5" stroke="#d5f09f" x1="${a[0]}%" y1="${a[1]}%" x2="${b[0]}%" y2="${b[1]}%"/>`}
 const connect=(i,j,cross=false)=>{const a=xy[i],b=xy[j];if(!a||!b)return;lines+=`<line x1="${a[0]}%" y1="${a[1]}%" x2="${b[0]}%" y2="${b[1]}%" stroke="${cross?'#f9b690':'#81b5a7'}" opacity="${level===2?.86:.36}" stroke-width="1.5" ${cross?'stroke-dasharray="4 4"':''}/>`}
 if(level===0){
 const pairs=new Set()
 lib.forEach(n=>n.links.forEach(t=>{if(n.id[0]===t[0])return;let pair=[n.id[0],t[0]].sort().join('');if(!pairs.has(pair)){pairs.add(pair);connect(keys.indexOf(pair[0]),keys.indexOf(pair[1]))}}))
 }else items.forEach((v,i)=>nodes[v].links.forEach(k=>{if(items.includes(k)&&(level!==2||i===0||k===id||i<items.indexOf(k)))connect(i,items.indexOf(k),level===2&&k===nodes[id].bridge)}))
 return `<div class="plot level${level}" aria-label="Interactive map of related ideas"><svg class="network" aria-hidden="true">${lines}</svg>${items.map((v,i)=>{
 const center=level===0?v===focusKey:v===id,cross=level===2&&nodes[id].bridge===v
 let label=level===0?sub[v]:shownName(nodes[v])
 return btn(level===0?'subject:'+v:level===2&&center?'read:'+v:'focus:'+v,(level===2&&center?img(v):'')+esc(label.length>32?label.slice(0,30)+'…':label),'vertex '+(center?'center ':cross?'cross ':'')+(state.trail.includes(v)?'visited':''),`style="left:${xy[i][0]}%;top:${xy[i][1]}%" aria-label="${center&&level===2?'Read ':'Explore '}${esc(label)}"`)
 }).join('')}</div>`
}
function mapView(side=false){
 let id=side?current:focus,n=nodes[id],z=side?2:zoom
 let title=['All subjects',sub[id[0]],'Nearby ideas'][z]
 return `<div><div class="zone"><h2>${title}</h2>${side?small('map','Full map','map'):`<div class="zoom">${btn('out',icon('minus'),'round',`aria-label="Zoom out" ${z===0?'disabled':''}`)}${btn('in',icon('plus'),'round',`aria-label="Zoom in" ${z===2?'disabled':''}`)}</div>`}</div>
 ${graph(id,z)}
 ${!side?`<div class="spread">${z===1?small('previousGroup','Previous')+small('groups:'+id[0],'Collections')+small('nextGroup','Next ten'):small('near:'+id,'List links','book')}${small('lead','Lead me to…','map')}</div>`:''}
 <div class="plotLegend">${z===2?'<i class="flag"></i>Cross-link · Tap a neighbor to recenter':z===1?'Selected ideas · Tap to focus':'12 subjects · Tap to zoom in'}</div></div>
 ${side?`<div class="box gap section"><div class="spread"><h3>Your trail</h3>${small('trail','History')}</div>${trailHTML()}<div class="wrap">${action('modes','Try Pro modes',true)}${small('prefs','Discovery mix','tune')}</div></div>`:
 `<div><div class="box gap mapPanel" style="--tone:${tone(n.id)}"><div class="spread">${img(n.id)}<span class="eyebrow">${sub[id[0]]}</span>${id!==current?small('here','Recenter'):''}</div><h2>${esc(n.q)}</h2>${n.a?`<p>${esc(n.a)}</p>`:loadMessage(n)}<div class="wrap">${action('read:'+id,'Read idea')+small('source:'+id,'Source','book')}</div></div>
 <div class="section">${row('Connections · '+adjacent(id).length)}${adjacent(id).slice(0,14).map(t=>branch(t,relation(id,t),'focus',false)).join('')}</div></div>`}`
}
function trailHTML(){return state.trail.length>1?`<div class="path">${state.trail.slice(-6).reverse().map(v=>btn('read:'+v,esc(nodes[v].title))).join('')}</div>`:`<p class="muted">${P().history?'Follow a question to start a trail.':'History is paused.'}</p>`}
function library(){
 const ids=panel==='saved'?state.saved.slice().reverse():panel==='trail'?state.trail.slice().reverse():panel==='notes'?Object.keys(state.notes):state.known
 return `<div class="one gap">${projectHead()}<div class="spread"><h1>${({work:'Project library',research:'Research library',learner:'My progress',senior:'Saved stories'})[experience()]||'My library'}</h1>${round('search','search','Search atlas')}</div>
 <div class="wrap">${small('td:sky','Your constellation','stars')+small('td:trending','Trending','trend')}</div><div class="wrap">${['saved','project','routes','trail','notes','known'].map((v,i)=>pill('panel:'+v,['Saved','Graph','Routes','Trail','Notes','Familiar'][i],v===panel)).join('')}</div>
 <div class="muted">${volatile?'Temporary session · storage unavailable':P().history?'Stored in this browser on this device.':'History paused. Explicit saves still work.'}</div>
 <div>${panel==='project'?privatePanel():panel==='routes'?pathsHTML():ids.map(id=>branch(id,panel==='notes'?state.notes[id]:'')).join('')||`<div class="box gap"><h2>${['Keep an idea','Find your way back','Your own words','What do you already know?'][['saved','trail','notes','known'].indexOf(panel)]}</h2><p>${['Use the bookmark on an idea to find it here.','Follow a detour to see your route here.','Open My idea on a card to add a private note.','Choose My idea on a card and mark it familiar.'][['saved','trail','notes','known'].indexOf(panel)]}</p>${action('discover','Discover')}</div>`}</div>
 <div class="wrap">${action('backups','Backup & restore',true)}${small('prefs','Preferences','tune')}</div>${statusLine()}</div>`
}
const modeData=[['hidden','Hidden connection','Can you find the idea behind three clues?','s'],['change','Change one thing','Make a prediction. Move a slider. Check the result.','p'],['missing','Missing piece','Find the idea shared by your next questions.','c']]
modeData.push(['loop','Round trip','Leave a subject and find a different way home.','g'],['past','No hindsight','Pick a year and predict the final with only the scores available then.','h'],['home','Prove it at home','Test an idea with everyday objects.','a'],['radius','Surprise radius','Find a distant idea within your chosen number of links.','n'])
const goals=Object.keys(syllabus)
function modes(){
 if(!mode)return `<div class="one gap"><div class="wrap">${small('td:mysteries','Mysteries','spark')+small('td:labs','Experiments','flask')+small('td:bridge','Connect ideas','map')}</div>${btn('lab',icon('spark')+'<span><b>The blind spot</b><small>Steer rain, follow sound or light and find a planet.</small></span>','labCard')}<span class="eyebrow">${['kid','teen'].includes(P().preset)?'Activities':'Pro preview · All modes unlocked'}</span><h1>Choose a detour</h1>${filterUI()}${modeData.map(([key,t,d,k])=>btn('mode:'+key,`<div><span>${t}</span><small>${d}</small><small class="matches">${routeCount(key)}</small></div>${img(k)}`,'mode')).join('')}
 <p class="muted">Seven ways to explore. All unlocked for testing. No payment or signup.</p></div>`
 const name=modeData.find(x=>x[0]===mode)[1]
 let content=advancedMode()
 if(mode==='hidden'){
 let h=hidden[caseNo]
 content=`<div class="spread"><span class="eyebrow">Set ${pickAt+1} of ${optionsNow.length}</span>${small('another','Another set','spark')}</div>
 <div class="dark box gap"><h2>What links these three?</h2>
 <div class="split">${h[3].split(' ').map((v,i)=>`<div>${img(v)}${h[i]}</div>`).join('')}</div>
 ${reveal?`<span class="eyebrow">The connection</span><h2>${h[5]}</h2><p>${h[6]}</p>`:`${clue?`<p>${h[4]}</p>`:''}<div class="wrap">${action('reveal','Reveal the link',true)}${!clue?btn('hint','Give me a clue'):''}</div>`}</div>
 ${reveal?`<section>${row('Explore the evidence')}${unique([h[7],...h[3].split(' ')]).map(t=>branch(t)).join('')}</section>`:''}`
 }
 if(mode==='change'){
 let d=experiments[caseNo]
 content=`<label><span>Experiment</span><select id="experiment">${experiments.map((a,i)=>!optionsNow.includes(i)?'':`<option value="${i}" ${i===caseNo?'selected':''}>${a[0]}</option>`).join('')}</select></label>
 <div class="box gap"><p>${d[1]}</p>${guessPanel(d)}${prediction?`<label><span id="amount">${d[2]} · ${d[7]}${d[3]}</span><input id="variable" type="range" min="${d[4]}" max="${d[5]}" step="${d[6]}" value="${d[7]}"></label>
 <div class="dark box gap" aria-live="polite" id="reading"></div>
 <p>${d[9]}</p>`:''}
 <div class="wrap">${action('another','Next experiment',true)+small('source:'+d[8],'Source','book')}</div></div>
 <section>${row('Underlying idea')+branch(d[8])}</section>`
 }
 if(mode==='missing'){
 let sample=!state.goals.some(g=>optionsNow.includes(g))
 selectedGoals=sample?(optionsNow.includes('s2')&&optionsNow.includes('e0')?['s2','e0']:optionsNow.slice(0,2)):state.goals.filter(k=>optionsNow.includes(k))
 let known=state.known,base=sample&&selectedGoals.includes('s2')?unique([...known,...(state.sampleSpectra!==false?['s3']:[])]):known
 const {unlock,paths}=missing(selectedGoals,base)
 let gap=unlock[0]?.[0]||paths[0]?.gaps[0],follow=unlock[0]?.[1]||paths.map(p=>p.goal)
 let allNeeded=new Set()
 function expand(g){for(let x of syllabus[g]||[])if(!allNeeded.has(x)){allNeeded.add(x);expand(x)}}
 selectedGoals.forEach(expand)
 content=`<div class="spread"><span class="eyebrow">${sample?'Example pair':'Your questions'}</span>${small('goals','Edit goals','tune')}</div>
 <div>${selectedGoals.map(k=>branch(k)).join('')}</div>
 <div class="field"><h3>Already familiar</h3><div class="wrap">${[...allNeeded].map(k=>pill('familiar:'+k,esc(nodes[k].title),base.includes(k))).join('')}</div><small>${sample?'Edit goals to choose your own questions.':'Mark any ideas you know. These choices stay local.'}</small></div>
 ${gap?`<div class="box dark gap"><span class="eyebrow">${unlock.length?'One step from '+follow.length+' goal'+(follow.length===1?'':'s'):'First step in the shortest path'}</span><h2>${esc(nodes[gap].title)}</h2><p>${esc(nodes[gap].a)}</p><p class="muted">Leads to ${follow.map(k=>esc(nodes[k].title)).join(' and ')}</p><div class="wrap">${action('read:'+gap,'Read idea',true)+btn('familiar:'+gap,'I know this')}</div></div>`:`<div class="box">You’ve marked the background ideas for this path. Try a new pair of questions.</div>`}`
 }
 return `<div class="one gap"><div>${small('modes','All modes','back')}</div><h1>${name}</h1>${content}</div>`
}
function compute(){
 let d=experiments[caseNo],v=Number($('#variable').value),[out,note]=d[10](v)
 $('#amount').textContent=d[2]+' · '+v+d[3]
 $('#reading').innerHTML=`<div class="metric">${out}</div><div class="meter"><div style="width:${100*(v-d[4])/(d[5]-d[4])}%"></div></div><div>${note}</div>`
}
const today=createToday({modal,refreshImages:()=>updateMinis(lib,store),btn,esc,action,small,img,icon,branch,pill,show:r=>{page='today';render(r)},save,current:()=>current,project:()=>state,relation,neighbors,online:()=>!wifiBlocked(),canOpen,visit,follow:ids=>{following=ids;stepAt=0;visit(ids[0],'Unexpected connection')},toast})
function render(reset=true){
 if(dlg.open)dlg.close()
 for(let name of ['large','still','contrast'])document.documentElement.classList.toggle(name,!!P()[name])
 decorate()
 document.title=(page==='discover'?nodes[current].local?'Private idea':nodes[current].title:page[0].toUpperCase()+page.slice(1))+' · Detour'
 $('#tools').innerHTML=action('surprise',icon('spark')+'<span>'+layoutInfo().s+'</span>').replace('data-do','aria-label="'+layoutInfo().s+'" data-do')+round('search','search','Search')+round('prefs','tune','Preferences')
 $('#tabs').innerHTML=['discover','today','map','modes','library'].map((k,i)=>btn(k,icon(k)+(i===1?'Today':layoutInfo().tabs[i>1?i-1:i]),k===page?'active':'',k===page?'aria-current="page"':'')).join('')
 root.innerHTML=page==='today'?today.html():page==='discover'?`<div class="flow">${article()}<aside class="aside">${mapView(true)}</aside></div>`:page==='map'?`<div class="spread">${small('td:sky','Your constellation','stars')+small('td:bridge','Connect ideas','map')}</div><div class="map-layout">${mapView()}</div>`:page==='modes'?modes():library()
 const first=$('.activePanel img.pic,.activePanel .art img')
 if(first)sample(first,$('.activePanel'))
 if(page==='map'&&photos[focus]&&$('.mapPanel')){
 const pic=new Image();pic.src=photos[focus].file;sample(pic,$('.mapPanel'))
 }
 const slot=$('#imageSlot')
 if(slot){
 const run=()=>mountImage(nodes[current],lib,store,()=>network&&!wifiBlocked()&&navigator.onLine,!!P().autoPics&&!state.changes[current],junior(P())).catch(()=>{})
 const fold=slot.closest('details')
 if(fold)fold.addEventListener('toggle',()=>{if(fold.open&&!slot.children.length)run()});else run()
 }
 updateMinis(lib,store)
 if($('#variable'))compute()
 if(reset)window.scrollTo(0,0)
 if(page==='discover'||page==='map')warm(page==='map'?focus:current)
}
function modal(title,body,stay=false){
 let top=stay?dlg.scrollTop:0
 dlg.innerHTML=`<div class="dialogHead spread"><h2 id="modalName">${title}</h2>${round('close','close','Close dialog')}</div><div class="gap">${body}</div>`
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=top;updateMinis(lib,store)
}
const aliases = {s:'space astronomy planet',p:'physics waves',b:'brain biology neuroscience behavior behaviour',n:'biology nature',a:'art perception',e:'weather earth',c:'computer science computing',m:'economics psychology',r:'math probability sport',f:'biology perception',g:'geography maps',h:'history archaeology'}
function tags(id){
 return aliases[id[0]]+(('p2 p6 p7 p9'.split(' ').includes(id))?' quantum mechanics':'')+(['c0','c2','c6','c7','c8','c9'].includes(id)?' machine learning artificial intelligence deep learning AI':'')
}
let searchDifficulty=0,query='',topic='',onlyOpen=false,editing=[]
function results(reset=true){
 if(reset)moreCount=30
 let results=lib.filter(n=>(n.local||fits(n,searchDifficulty))&&(!n.local||owned(n.id))&&(!watchedGroup||groupOf(n)===watchedGroup)&&(!onlyOpen||n.discovery)&&(!topic||n.id[0]===topic)&&query.toLowerCase().trim().split(/\s+/).every(t=>(n.title+' '+n.q+' '+(n.a||'')+' '+(n.detail||'')+' '+(state.notes[n.id]||'')+' '+(state.changes[n.id]?.title||'')+' '+(n.tags||[]).join(' ')+' '+(n.group||'')+' '+sub[n.id[0]]+' '+tags(n.id)).toLowerCase().includes(t)))
 $('#matches').innerHTML=`<div class="eyebrow">${results.length} results</div>`+results.slice(0,moreCount).map(n=>branch(n.id,n.local?'Private':levels[level(n)],'read')).join('')+(results.length>moreCount?btn('moreResults','Show more','btn full'):'')+(results.length?'':'<p>Try a shorter search or another subject.</p>');updateMinis(lib,store)
}
function search(){
 searchDifficulty=P().difficulty||0
 modal('Find an idea',`${groupHeader()}<input type="search" id="query" aria-label="Search ideas" placeholder="Search ${fmt(lib.length)} ideas" value="${esc(query)}"><select id="topic" aria-label="Subject"><option value="">All subjects</option>${keys.map(k=>`<option value="${k}" ${topic===k?'selected':''}>${sub[k]}</option>`).join('')}</select><label><span>Difficulty</span><select id="searchDifficulty" aria-label="Difficulty filter">${levels.map((t,i)=>`<option value="${i}" ${i===searchDifficulty?'selected':''}>${t}</option>`).join('')}</select></label><label class="check"><input type="checkbox" id="only"  ${onlyOpen?'checked':''}>Only the ${fmt(manifest?.openers||36)} discoveries</label><div id="matches"></div>`)
 results();$('#query').focus()
}
function proof(id){
 const n=nodes[id]
 if(n.local){modal('Private idea',`<p>You added this idea to ${esc(n.group)}.</p>${safeURL(n.url)?`<a href="${esc(safeURL(n.url))}" target="_blank" rel="noopener noreferrer">Personal reference</a>`:'<p>No source attached.</p>'}`);return}
 if(!n.a){if(canOpen(n))ensure(id).then(()=>proof(id)).catch(()=>toast('Source pack unavailable'));else catalogue();return}
 modal('Source',`<h3>${esc(n.title)}</h3>${state.changes[id]?`<p>${esc(n.a)}</p>`:''}<p>${esc(n.source)}</p><a href="${esc(n.url)}" rel="noopener noreferrer" target="_blank">Open original source</a>${n.extraUrl?`<a href="${esc(n.extraUrl)}" rel="noopener noreferrer" target="_blank">Population series</a>`:''}<p class="muted">${n.pack?'Expanded atlas · derived from a public source record. Automated checks only.':'AI source check · 31 December 2026.'} No human expert sign-off. Source sites require a connection.</p><a href="./credits.txt" target="_blank" rel="noopener">Data credits &amp; licenses</a>${n.formula?`<p class="formula">${esc(n.formula)}</p>`:''}`)
}
function options(){
 let n=nodes[current],known=state.known.includes(current)
 modal('My idea',`<div class="wrap">${small('connect','Connect')+small('newnote','New idea')+small('video','Link video or file')+(owned(current)?small('editnode',n.local?'Edit private idea':'My version'):'')}</div><h3>${esc(n.title)}</h3><label><span>Private note</span><textarea id="note" maxlength="4000" placeholder="What did you notice?">${esc(state.notes[current]||'')}</textarea></label>
 <label class="check"><input id="familiar" type="checkbox" ${known?'checked':''}>I’m familiar with this idea</label>
 <p class="muted">Familiarity helps Missing piece find what you could learn next.</p>
 ${action('storeNote','Save changes')}`)
}
let draft
function prefs(stay=false){
 const p=draft
 const topics=keys.map(k=>pill('fav:'+k,sub[k],p.fav.includes(k))).join('')
 const muted=keys.map(k=>pill('mute:'+k,sub[k],p.exclude.includes(k))).join('')
 const mix=mixes[p.mix],noFav=!taught(p).length,child=['kid','teen'].includes(p.preset)
 modal('Preferences',`${small('tour','Replay quick tour','spark')}<label><span>Starting point</span><select id="preset">${Object.entries(presets).map(([v,d])=>`<option value="${v}" ${v===p.preset?'selected':''}>${d[0]}</option>`).join('')}</select></label>
 <details><summary>Layout · ${layouts[layoutOf(p)].name}</summary><p class="muted">A starting point suggests a layout, reading depth and interests. You can adjust each separately. Child and teen privacy settings stay with the starting point.</p>${layoutOptions(p)}</details>
 <div><div class="label">Interests</div><div class="wrap">${topics}</div></div>
 <div><div class="label">Difficulty</div><div class="wrap">${levels.map((t,i)=>pill('level:'+i,t,(p.difficulty||0)===i)).join('')}</div><small>${levelMeaning[p.difficulty||0]} Estimated by topic and question. Applies to Surprise and starts each search. Follow links and explore private ideas at any level.</small></div>
 <div><div class="label">Reading depth</div><div class="wrap">${['Quick','Guided','In depth'].map(k=>pill('depth:'+k,k,k===p.depth)).join('')}</div></div>
 <div class="field"><div class="label">Discovery mix</div><div class="wrap">${Object.keys(mixes).map(k=>pill('mix:'+k,k,k===p.mix)).join('')}</div>
 ${noFav||p.mix==='Random'?`<small>${p.mix==='Random'?'Shuffle unseen discoveries across unmuted subjects.':'Choose an interest for a personalized mix. Until then, explore broadly.'}</small>`:`<div class="dots">${mix.map((n,i)=>`<span style="flex:${n};background:${['#197462','#c47c4c','#7866a5'][i]}"></span>`).join('')}</div><small>Target per ten · ${mix[0]} favorites, ${mix[1]} related, ${mix[2]} wild cards. Fresh questions come first.</small>`}</div>
 <div><label class="check"><input type="checkbox" id="large" ${p.large?'checked':''}>Larger text</label><label class="check"><input type="checkbox" id="learn" ${child?'disabled':''} ${p.learn?'checked':''}>Learn from saves on this device</label><small>${child?'Off for child and teen starting points.':'Two saves can add a topic to your interests. Repeated skips do not block a topic.'}</small>${child?'':`<label class="check"><input type="checkbox" id="autoPics" ${p.autoPics?'checked':''}>Look up open images as I read</label><small>On supported public ideas, send the public topic name to Wikimedia and save a matching open image on this device. Off by default. Offline and Wi-Fi settings apply. Private cards and notes stay on your device.</small>`}<label class="check"><input type="checkbox" id="history"  ${p.history?'checked':''}>Remember reading history</label></div>
 <div class="wrap">${pill('contrast','High contrast',p.contrast)+pill('still','Reduce motion',p.still)+small('speak','Read aloud')}</div><details><summary>Mute subjects in Surprise</summary><div class="wrap section">${muted}</div></details>
 <div class="wrap">${small('forget','Forget learned interests')+small('clear','Clear trail')+small('reset','Reset settings')}</div>
 <div style="position:sticky;bottom:0;background:var(--paper);padding:8px 0;box-shadow:0 40px var(--paper)">${btn('apply','Save preferences','btn full')}</div>`,stay)
}
function goalPicker(stay=false){
 const list=unique([...state.saved.filter(i=>goals.includes(i)),...goals]).filter(k=>optionsNow.includes(k))
 modal('Choose goals',`<p>Pick up to six questions with mapped background concepts. Saved questions appear first when supported.</p>
 <div class="wrap">${action('usegoals','Use '+editing.length+' goals')+small('empty','Clear choices')}</div><div>${list.map(k=>btn('goal:'+k,(editing.includes(k)?icon('tick'):icon('plus'))+esc(nodes[k].q),'branch',`aria-pressed="${editing.includes(k)}"`)).join('')}</div>`,stay)
}
document.addEventListener('click',e=>{
 let button=e.target.closest('button[data-do]')
 if(!button)return
 const [act,k]=button.dataset.do.split(':'),p=P()
 if(today.act(act,k)||readingActions(act,k)||additionalAction(act,k)||projectAction(act,k)||filesAction(act,k)||navAction(act,k)||routeAction(act,k)||dataAction(act,k))return
 switch(act){
 case 'close':dlg.close();break
 case 'discover':case 'map':case 'library':case 'modes':if(act==='library')panel='saved';go(act);break
 case 'read':visit(k);break
 case 'trail':panel='trail';go('library');break
 case 'panel':panel=k;render();break
 case 'surprise':surprise();break
 case 'detail':openDetail=!openDetail;render(false);break
 case 'why':modal('Why this idea?',`<h3>${esc(why)}</h3><p>Surprise favors fresh questions. Saved interests and your discovery mix help choose a subject. Suggestions combine direct, incoming and topic links. An atlas detour visits another part of the catalog. Recently visited questions are skipped when exploring. The map keeps the original connections.</p><p class="muted">Current interests · ${[...taught(p)].map(t=>sub[t]).join(', ')||'Broad mix'}</p>${action('prefs','Edit preferences')}`);break
 case 'save':{
 state.saved=change(state.saved,current)
 const on=state.saved.includes(current)
 if(p.learn)p.weights[current[0]]=Math.max(0,Math.min(10,(p.weights[current[0]]||0)+(on?1:-1)))
 save();render(false);toast(on?'Saved to your library':'Bookmark removed');break}
 case 'options':options();break
 case 'storeNote':{checkpoint();
 const t=$('#note').value.trim()
 if(t)state.notes[current]=t;else delete state.notes[current]
 if($('#familiar').checked!==state.known.includes(current))state.known=change(state.known,current)
 save();render(false);toast('Changes saved on this device');break}
 case 'source':proof(k);break
 case 'search':watchedGroup='';query='';topic='';onlyOpen=false;search();break
 case 'prefs':draft=JSON.parse(JSON.stringify(p));prefs();break
 case 'level':draft.difficulty=+k;prefs(true);break
 case 'depth':case 'mix':draft[act]=k;prefs(true);break
 case 'mute':case 'fav':{
 const f=act==='mute'?'exclude':'fav',other=act==='mute'?'fav':'exclude'
 if(f==='exclude'&&draft.exclude.length===keys.length-1&&!draft.exclude.includes(k)){button.textContent='Keep one subject';return}
 draft[f]=change([...draft[f]],k).join('')
 if(draft[f].includes(k))draft[other]=draft[other].replace(k,'')
 prefs(true);break}
 case 'contrast':case 'still':draft[act]=!draft[act];prefs(true);break
 case 'forget':draft.weights={};draft.learn=false;prefs(true);break
 case 'reset':draft=defaults();prefs();break
 case 'clear':draft.clear=true;button.textContent='Clears when saved';break
 case 'apply':
 if(!draft.history||draft.clear){state.seen=[];state.history=[];state.trail=[];state.stars=[];state.cases={};today.reset();returnStack=[];state.step=0}
 delete draft.clear;revealed='';researchPane='evidence';state.prefs=draft;openDetail=draft.depth==='In depth';save();render(false);toast('Preferences updated');break
 case 'subject':depthPage=0;focus=k+'0';zoom=1;render();break
 case 'focus':depthPage=0;if(page!=='map')go('map');focus=k;zoom=2;render();break
 case 'in':case 'out':depthPage=0;zoom=Math.max(0,Math.min(2,zoom+(act==='in'?1:-1)));render(false);break
 case 'here':zoom=2;focus=current;render();break
 
 
 case 'hint':clue=true;render(false);break
 case 'reveal':reveal=true;render(false);break
 case 'goals':editing=[...selectedGoals];goalPicker();break
 case 'goal':if(editing.length<6||editing.includes(k)){editing=change(editing,k);goalPicker(true)}else button.textContent='Six selected. Deselect one first.';break
 case 'empty':editing=[];goalPicker();break
 case 'usegoals':state.goals=editing;save();render();break
 case 'familiar':if(k==='s3'&&!state.goals.length){state.sampleSpectra=state.sampleSpectra===false&&!state.known.includes(k);state.known=state.known.filter(v=>v!==k)}else state.known=change(state.known,k)
 save();render(false);break
 case 'export':{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({edition:'detour-v0',...state},null,2)],{type:'application/json'}));a.download='my-detour.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);break}
 }
})
document.addEventListener('input',e=>{
 if(e.target.id==='query'){query=e.target.value;results()}
 if(e.target.id==='variable')compute()
})
document.addEventListener('change',e=>{
 const name=e.target.id
 if(name==='preset'){
 let k=e.target.value,v=presets[k]
 draft=startingPoint(draft,k,v)
 prefs()
 }
 if(['large','learn','history','autoPics'].includes(name)){draft[name]=e.target.checked;if(name==='learn')prefs(true)}
 if(name==='searchDifficulty'){searchDifficulty=+e.target.value;results()}
 if(name==='topic'){topic=e.target.value;results()}
 if(name==='only'){onlyOpen=e.target.checked;results()}
 if(name==='experiment'){pickAt=optionsNow.indexOf(Number(e.target.value));resetCase();render(false)}
})
let start
root.addEventListener('touchstart',e=>{start=e.touches.length===1&&e.target.closest('article')?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true})
root.addEventListener('touchend',e=>{
 if(!start||e.touches.length)return
 const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1]
 if(start[0]>28&&Math.abs(dx)>95&&Math.abs(dy)<50){if(dx<0)surprise();else if(state.trail.length>1)visit(state.trail.at(-2),'Back to the fork')}
 start=null
},{passive:true})
function restore(){
 revealed='';researchPane='evidence'
 const [first,second]=location.hash.slice(1).split('/')
 page=['map','library','modes','today'].includes(first)?first:'discover'
 current=nodes[second]?second:nodes[first]?first:state.current
 if(!nodes[current])current='s0'
 if(page==='today')today.parse()
 focus=current;zoom=2;mode='';why=history.state?.why||'Opened from trail';openDetail=P().depth==='In depth';render()
}
window.onpopstate=restore
if(cachedVersion())checkUpdates()
function cachedVersion(){return !!manifest}
drainQueue()
if(location.hash)restore()
else{openDetail=P().depth==='In depth';if(state.trail.length>1)why='Welcome back'}
history.replaceState({page,id:current,why},'',page==='today'?location.hash:'#'+(page==='discover'?current:page+'/'+current))
if(state.trail.at(-1)!==current)record(current,why)
render()
today.firstRun()
if('serviceWorker' in navigator&&window.top===window){
 const hadSW=!!navigator.serviceWorker.controller
 if(hadSW)navigator.serviceWorker.addEventListener('controllerchange',()=>toast('New app ready. Reload to apply.'))
 navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offline cache unavailable'))
}

