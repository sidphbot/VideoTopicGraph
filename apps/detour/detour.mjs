import {subjects as sub,presets,mixes,taught,defaults,choose,experiments,hidden,missing,syllabus} from './engine.mjs'
const $=q=>document.querySelector(q), root=$('#root'),dlg=$('dialog')
const lib=await fetch('./atlas.json').then(r=>r.json()).catch(()=>null)
if(!lib){root.innerHTML='<h1>Reconnect to download the atlas.</h1><p>Reload once you are online.</p>';throw Error('Library unavailable')}
const nodes=Object.fromEntries(lib.map(n=>[n.id,n])),keys=Object.keys(sub)
const glyph={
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
const img=k=>`<img src="${k[0]}.webp" alt="">`
const unique=a=>[...new Set(a)]
const change=(arr,k)=>arr.includes(k)?arr.filter(i=>i!==k):[...arr,k]
const one=()=>({prefs:defaults(),trail:[],saved:[],known:[],seen:[],notes:{},goals:[],history:[],current:'s0',step:0})
let state=one(),volatile=false,why='First stop',timer,openDetail=false
try{Object.assign(state,JSON.parse(localStorage.getItem('detour.v0')||'{}'))}catch{volatile=true}
function save(){try{localStorage.setItem('detour.v0',JSON.stringify(state.prefs.history?state:{...state,current:'s0',step:0,seen:[],history:[],trail:[]}))}catch{volatile=true}}
function toast(t){clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',2400)}
let current=nodes[state.current]?state.current:'s0',focus=current,zoom=2,page='discover',panel='saved',mode='',caseNo=0,reveal=false,clue=false,selectedGoals=[],sourceId=current
const P=()=>state.prefs
function record(id,kind){
 state.current=id
 if(P().history){
  state.trail=[...state.trail,id].slice(-150)
  if(nodes[id].discovery)state.seen=unique([...state.seen,id])
  if(kind)state.history=[...state.history,{id,kind}].slice(-150)
 }
 save()
}
function visit(id,kind='Followed a link',push=true){
 if(!nodes[id])return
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
 const next=choose(lib,P(),state.seen,current,state.step++)
 if(!next){toast('Unmute another subject in preferences.');return}
 if(!lib.some(n=>n.discovery&&!P().exclude.includes(n.id[0])&&!state.seen.includes(n.id)))state.seen=nodes[current].discovery?[current]:[]
 visit(next.id,next.reason)
}
function branch(id,extra='',act='read',showQ=true){
 let n=nodes[id]
 return btn(act+':'+id,`${img(id)}<span>${showQ?esc(n.q):esc(n.title)}${extra?`<small class="hint">${esc(extra)}</small>`:''}</span>`+icon(state.saved.includes(id)?'bookmark':extra?'map':'book',state.saved.includes(id)),'branch'+(extra?' bridge':''))
}
function row(title,fn){return `<div class="summary"><span class="eyebrow">${title}</span>${fn||''}</div>`}
function article(){
 let n=nodes[current],saved=state.saved.includes(current),detail=openDetail||P().depth==='In depth'&&openDetail!==false
 return `<article class="reading">
 <div class="art">${img(n.id)}<span class="chip">${sub[current[0]]}</span>${round('save','bookmark',saved?'Remove bookmark':'Save idea',saved)}</div>
 <h1>${esc(n.q)}</h1>
 <p class="answer">${esc(n.a)}</p>
 ${detail?`<div class="more"><p class="answer">${esc(n.detail)}</p>${n.formula?`<div class="formula">${esc(n.formula)}</div>`:''}</div>`:''}
 <div class="tools">${small('detail',detail?'Less':n.formula?'Example & math':'Go deeper',detail?'minus':'plus')}${small('source:'+current,'Source','book')}${small('options','My idea','more')}</div>
 ${P().depth==='Guided'?`<div class="muted">${esc(n.why)}. Look for what changes as you move between ideas.</div>`:''}
 ${row('Where next?',small('map','View map','map'))}
 ${n.links.map((id,i)=>branch(id,i===2?n.why:'')).join('')}
 <div class="line under"><span>${esc(why)} · ${n.discovery?'Discovery':'Concept'}</span>${small('why','Why this?')}</div>
 </article>`
}
const adjacent=id=>unique([...nodes[id].links,...lib.filter(n=>n.links.includes(id)).map(n=>n.id)])
function graph(id,level){
 let near=adjacent(id).slice(0,5),focusKey=id[0],items,xy
 if(level===0){items=keys;xy=items.map((_,i)=>[17+(i%3)*33,11+Math.floor(i/3)*26])}
 if(level===1){items=lib.filter(n=>n.id[0]===focusKey).map(n=>n.id);xy=items.map((_,i)=>[25+(i%2)*50,10+Math.floor(i/2)*20])}
 if(level===2){items=[id,...near];xy=[[50,50],[21,17],[79,17],[50,84],[18,66],[82,66]]}
 let lines=''
 const connect=(i,j,cross=false)=>{const a=xy[i],b=xy[j];if(!a||!b)return;lines+=`<line x1="${a[0]}%" y1="${a[1]}%" x2="${b[0]}%" y2="${b[1]}%" stroke="${cross?'#f9b690':'#81b5a7'}" opacity="${level===2?.86:.36}" stroke-width="1.5" ${cross?'stroke-dasharray="4 4"':''}/>`}
 if(level===0){
 const pairs=new Set()
 lib.forEach(n=>n.links.forEach(t=>{if(n.id[0]===t[0])return;let pair=[n.id[0],t[0]].sort().join('');if(!pairs.has(pair)){pairs.add(pair);connect(keys.indexOf(pair[0]),keys.indexOf(pair[1]))}}))
 }else items.forEach((v,i)=>nodes[v].links.forEach(k=>{if(items.includes(k)&&(level!==2||i===0||k===id||i<items.indexOf(k)))connect(i,items.indexOf(k),level===2&&k===nodes[id].bridge)}))
 return `<div class="plot level${level}" aria-label="Interactive map of related ideas"><svg class="network" aria-hidden="true">${lines}</svg>${items.map((v,i)=>{
 const center=level===0?v===focusKey:v===id,cross=level===2&&i===3
 let label=level===0?sub[v]:nodes[v].title
 return btn(level===0?'subject:'+v:level===2&&center?'read:'+v:'focus:'+v,esc(label),'vertex '+(center?'center ':cross?'cross ':'')+(state.trail.includes(v)?'visited':''),`style="left:${xy[i][0]}%;top:${xy[i][1]}%" aria-label="${center&&level===2?'Read ':'Explore '}${esc(label)}"`)
 }).join('')}</div>`
}
function mapView(side=false){
 let id=side?current:focus,n=nodes[id],z=side?2:zoom
 let title=['All subjects',sub[id[0]],'Nearby ideas'][z]
 return `<div><div class="zone"><h2>${title}</h2>${side?small('map','Full map','map'):`<div class="zoom">${btn('out',icon('minus'),'round',`aria-label="Zoom out" ${z===0?'disabled':''}`)}${btn('in',icon('plus'),'round',`aria-label="Zoom in" ${z===2?'disabled':''}`)}</div>`}</div>
 ${graph(id,z)}
 <div class="plotLegend">${z===2?'<i class="flag"></i>Cross-link · Tap a neighbor to recenter':z===1?'10 connected concepts · Tap to focus':'12 subjects · Tap to zoom in'}</div></div>
 ${side?`<div class="box gap section"><div class="spread"><h3>Your trail</h3>${small('trail','History')}</div>${trailHTML()}<div class="wrap">${action('modes','Try Pro modes',true)}${small('prefs','Discovery mix','tune')}</div></div>`:
 `<div><div class="box gap"><div class="spread"><span class="eyebrow">${sub[id[0]]}</span>${id!==current?small('here','Recenter'):''}</div><h2>${esc(n.q)}</h2><p>${esc(n.a)}</p><div class="wrap">${action('read:'+id,'Read idea')+small('source:'+id,'Source','book')}</div></div>
 <div class="section">${row('Connections · '+adjacent(id).length)}${adjacent(id).map(t=>branch(t,n.bridge===t?n.why:'','focus',false)).join('')}</div></div>`}`
}
function trailHTML(){return state.trail.length>1?`<div class="path">${state.trail.slice(-6).reverse().map(v=>btn('read:'+v,esc(nodes[v].title))).join('')}</div>`:`<p class="muted">${P().history?'Follow a question to start a trail.':'History is paused.'}</p>`}
function library(){
 const ids=panel==='saved'?state.saved.slice().reverse():panel==='trail'?state.trail.slice().reverse():panel==='notes'?Object.keys(state.notes):state.known
 return `<div class="one gap"><div class="spread"><h1>My library</h1>${round('search','search','Search atlas')}</div>
 <div class="wrap">${['saved','trail','notes','known'].map((v,i)=>pill('panel:'+v,['Saved','Trail','Notes','Familiar'][i],v===panel)).join('')}</div>
 <div class="muted">${volatile?'Temporary session · storage unavailable':P().history?'Stored in this browser on this device.':'History paused. Explicit saves still work.'}</div>
 <div>${ids.map(id=>branch(id,panel==='notes'?state.notes[id]:'')).join('')||`<div class="box gap"><h2>${['Keep an idea','Find your way back','Your own words','What do you already know?'][['saved','trail','notes','known'].indexOf(panel)]}</h2><p>${['Use the bookmark on an idea to find it here.','Follow a detour to see your route here.','Open My idea on a card to add a private note.','Choose My idea on a card and mark it familiar.'][['saved','trail','notes','known'].indexOf(panel)]}</p>${action('discover','Discover')}</div>`}</div>
 <div class="wrap">${action('export','Export library',true)}${small('prefs','Preferences','tune')}</div></div>`
}
const modeData=[['hidden','Hidden connection','Can you find the idea behind three clues?','s'],['change','Change one thing','Make a prediction. Move a slider. Check the result.','p'],['missing','Missing piece','Find the idea shared by your next questions.','c']]
const goals=Object.keys(syllabus)
function modes(){
 if(!mode)return `<div class="one gap"><span class="eyebrow">Pro preview · All modes unlocked</span><h1>Choose a detour</h1>${modeData.map(([key,t,d,k])=>btn('mode:'+key,`<div><span>${t}</span><small>${d}</small></div>${img(k)}`,'mode')).join('')}
 <p class="muted">Try the three modes with the same source-checked atlas. No payment or signup.</p></div>`
 const name=modeData.find(x=>x[0]===mode)[1]
 let content=''
 if(mode==='hidden'){
 let h=hidden[caseNo]
 content=`<div class="spread"><span class="eyebrow">Set ${caseNo+1} of ${hidden.length}</span>${small('another','Another set','spark')}</div>
 <div class="dark box gap"><h2>What links these three?</h2>
 <div class="split">${h[3].split(' ').map((v,i)=>`<div>${img(v)}${h[i]}</div>`).join('')}</div>
 ${reveal?`<span class="eyebrow">The connection</span><h2>${h[5]}</h2><p>${h[6]}</p>`:`${clue?`<p>${h[4]}</p>`:''}<div class="wrap">${action('reveal','Reveal the link',true)}${!clue?btn('hint','Give me a clue'):''}</div>`}</div>
 ${reveal?`<section>${row('Explore the evidence')}${unique([h[7],...h[3].split(' ')]).map(t=>branch(t)).join('')}</section>`:''}`
 }
 if(mode==='change'){
 let d=experiments[caseNo]
 content=`<label><span>Experiment</span><select id="experiment">${experiments.map((a,i)=>`<option value="${i}" ${i===caseNo?'selected':''}>${a[0]}</option>`).join('')}</select></label>
 <div class="box gap"><p>${d[1]}</p><label><span id="amount">${d[2]} · ${d[7]}${d[3]}</span><input id="variable" type="range" min="${d[4]}" max="${d[5]}" step="${d[6]}" value="${d[7]}"></label>
 <div class="dark box gap" aria-live="polite" id="reading"></div>
 <p>${d[9]}</p>
 <div class="wrap">${action('another','Next experiment',true)+small('source:'+d[8],'Source','book')}</div></div>
 <section>${row('Underlying idea')+branch(d[8])}</section>`
 }
 if(mode==='missing'){
 let sample=state.goals.length===0
 selectedGoals=sample?['s2','e0']:state.goals
 let known=state.known,base=sample?unique([...known,...(state.sampleSpectra!==false?['s3']:[])]):known
 const {unlock,paths}=missing(selectedGoals,base)
 let gap=unlock[0]?.[0]||paths[0]?.gaps[0],follow=unlock[0]?.[1]||paths.map(p=>p.goal)
 let allNeeded=new Set()
 function expand(g){for(let x of syllabus[g]||[])if(!allNeeded.has(x)){allNeeded.add(x);expand(x)}}
 selectedGoals.forEach(expand)
 content=`<div class="spread"><span class="eyebrow">${sample?'Example pair':'Your questions'}</span>${small('goals','Edit goals','tune')}</div>
 <div>${selectedGoals.map(k=>branch(k)).join('')}</div>
 <div class="field"><h3>Already familiar</h3><div class="wrap">${[...allNeeded].map(k=>pill('familiar:'+k,esc(nodes[k].title),base.includes(k))).join('')}</div><small>${sample?'Stellar spectra starts checked for this example. Edit goals to use your own list.':'Mark any ideas you know. These choices stay local.'}</small></div>
 ${gap?`<div class="box dark gap"><span class="eyebrow">${unlock.length?'One step from '+follow.length+' goal'+(follow.length===1?'':'s'):'First step in the shortest path'}</span><h2>${esc(nodes[gap].title)}</h2><p>${esc(nodes[gap].a)}</p><p class="muted">Leads to ${follow.map(k=>esc(nodes[k].title)).join(' and ')}</p><div class="wrap">${action('read:'+gap,'Read idea',true)+btn('familiar:'+gap,'I know this')}</div></div>`:`<div class="box">You’ve marked the background ideas for this path. Try a new pair of questions.</div>`}`
 }
 return `<div class="one gap"><div>${small('modes','All modes','back')}</div><h1>${name}</h1>${content}</div>`
}
function compute(){
 let d=experiments[caseNo],v=Number($('#variable').value),[out,note]=d[10](v)
 $('#amount').textContent=d[2]+' · '+v+d[3]
 $('#reading').innerHTML=`<div class="metric">${out}</div><div class="meter"><div style="width:${100*(v-d[4])/(d[5]-d[4])}%"></div></div><div>${note}</div>`
}
function render(reset=true){
 if(dlg.open)dlg.close()
 document.documentElement.classList.toggle('large',P().large)
 document.title=(page==='discover'?nodes[current].title:page[0].toUpperCase()+page.slice(1))+' · Detour'
 $('#tools').innerHTML=action('surprise',icon('spark')+'<span>Surprise me</span>').replace('data-do','aria-label="Surprise me" data-do')+round('search','search','Search')+round('prefs','tune','Preferences')
 $('#tabs').innerHTML=['discover','map','modes','library'].map((k,i)=>btn(k,icon(k)+['Discover','Map','Pro','Library'][i],k===page?'active':'',k===page?'aria-current="page"':'')).join('')
 root.innerHTML=page==='discover'?`<div class="flow">${article()}<aside class="aside">${mapView(true)}</aside></div>`:page==='map'?`<div class="map-layout">${mapView()}</div>`:page==='modes'?modes():library()
 if($('#variable'))compute()
 if(reset)window.scrollTo(0,0)
}
function modal(title,body,stay=false){
 let top=stay?dlg.scrollTop:0
 dlg.innerHTML=`<div class="dialogHead spread"><h2 id="modalName">${title}</h2>${round('close','close','Close dialog')}</div><div class="gap">${body}</div>`
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=top
}
const aliases = {s:'space astronomy planet',p:'physics waves',b:'brain biology neuroscience behavior behaviour',n:'biology nature',a:'art perception',e:'weather earth',c:'computer science computing',m:'economics psychology',r:'math probability sport',f:'biology perception',g:'geography maps',h:'history archaeology'}
function tags(id){
 return aliases[id[0]]+(('p2 p6 p7 p9'.split(' ').includes(id))?' quantum mechanics':'')+(['c0','c2','c6','c7','c8','c9'].includes(id)?' machine learning artificial intelligence deep learning AI':'')
}
let query='',topic='',onlyOpen=false,editing=[]
function results(){
 let results=lib.filter(n=>(!onlyOpen||n.discovery)&&(!topic||n.id[0]===topic)&&query.toLowerCase().trim().split(/\s+/).every(t=>(n.title+' '+n.q+' '+n.a+' '+n.detail+' '+sub[n.id[0]]+' '+tags(n.id)).toLowerCase().includes(t)))
 $('#matches').innerHTML=`<div class="eyebrow">${results.length} results</div>`+results.map(n=>branch(n.id,'','read')).join('')+(results.length?'':'<p>Try a shorter search or another subject.</p>')
}
function search(){
 modal('Find an idea',`<input type="search" id="query" aria-label="Search ideas" placeholder="Search 120 ideas" value="${esc(query)}"><select id="topic" aria-label="Subject"><option value="">All subjects</option>${keys.map(k=>`<option value="${k}" ${topic===k?'selected':''}>${sub[k]}</option>`).join('')}</select><label class="check"><input type="checkbox" id="only" ${onlyOpen?'checked':''}>Only the 36 discoveries</label><div id="matches"></div>`)
 results();$('#query').focus()
}
function proof(id){
 const n=nodes[id]
 modal('Source',`<h3>${esc(n.title)}</h3><p>${esc(n.source)}</p><a href="${esc(n.url)}" rel="noopener noreferrer" target="_blank">Open original source</a><p class="muted">AI source check · 31 December 2026. No human expert sign-off. Questions and illustrations are original teaching material. Source sites require a connection.</p>${n.formula?`<p class="formula">${esc(n.formula)}</p>`:''}`)
}
function options(){
 let n=nodes[current],known=state.known.includes(current)
 modal('My idea',`<h3>${esc(n.title)}</h3><label><span>Private note</span><textarea id="note" maxlength="4000" placeholder="What did you notice?">${esc(state.notes[current]||'')}</textarea></label>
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
 modal('Preferences',`<label><span>Starting point</span><select id="preset">${Object.entries(presets).map(([v,d])=>`<option value="${v}" ${v===p.preset?'selected':''}>${d[0]}</option>`).join('')}</select></label>
 <div><div class="label">Interests</div><div class="wrap">${topics}</div></div>
 <div><div class="label">Reading depth</div><div class="wrap">${['Quick','Guided','In depth'].map(k=>pill('depth:'+k,k,k===p.depth)).join('')}</div></div>
 <div class="field"><div class="label">Discovery mix</div><div class="wrap">${Object.keys(mixes).map(k=>pill('mix:'+k,k,k===p.mix)).join('')}</div>
 ${noFav||p.mix==='Random'?`<small>${p.mix==='Random'?'Shuffle unseen discoveries across unmuted subjects.':'Choose an interest for a personalized mix. Until then, explore broadly.'}</small>`:`<div class="dots">${mix.map((n,i)=>`<span style="flex:${n};background:${['#197462','#c47c4c','#7866a5'][i]}"></span>`).join('')}</div><small>Target per ten · ${mix[0]} favorites, ${mix[1]} related, ${mix[2]} wild cards. Fresh questions come first.</small>`}</div>
 <div><label class="check"><input type="checkbox" id="large" ${p.large?'checked':''}>Larger text</label><label class="check"><input type="checkbox" id="learn" ${child?'disabled':''} ${p.learn?'checked':''}>Learn from saves on this device</label><small>${child?'Off for child and teen starting points.':'Two saves can add a topic to your interests. Repeated skips do not block a topic.'}</small><label class="check"><input type="checkbox" id="history" ${p.history?'checked':''}>Remember reading history</label></div>
 <details><summary>Mute subjects in Surprise</summary><div class="wrap section">${muted}</div></details>
 <div class="wrap">${small('forget','Forget learned interests')+small('clear','Clear trail')+small('reset','Reset settings')}</div>
 <div style="position:sticky;bottom:0;background:var(--paper);padding:8px 0;box-shadow:0 40px var(--paper)">${btn('apply','Save preferences','btn full')}</div>`,stay)
}
function goalPicker(stay=false){
 const list=unique([...state.saved.filter(i=>goals.includes(i)),...goals])
 modal('Choose goals',`<p>Pick up to six questions with mapped background concepts. Saved questions appear first when supported.</p>
 <div class="wrap">${action('usegoals','Use '+editing.length+' goals')+small('empty','Clear choices')}</div><div>${list.map(k=>btn('goal:'+k,(editing.includes(k)?icon('tick'):icon('plus'))+esc(nodes[k].q),'branch',`aria-pressed="${editing.includes(k)}"`)).join('')}</div>`,stay)
}
document.addEventListener('click',e=>{
 let button=e.target.closest('button[data-do]')
 if(!button)return
 const [act,k]=button.dataset.do.split(':'),p=P()
 switch(act){
 case 'close':dlg.close();break
 case 'discover':case 'map':case 'library':case 'modes':if(act==='library')panel='saved';go(act);break
 case 'read':visit(k);break
 case 'trail':panel='trail';go('library');break
 case 'panel':panel=k;render();break
 case 'surprise':surprise();break
 case 'detail':openDetail=!openDetail;render(false);break
 case 'why':modal('Why this idea?',`<h3>${esc(why)}</h3><p>Surprise favors fresh questions. Saved interests and your discovery mix help choose a subject. Following a question takes you directly to its linked idea.</p><p class="muted">Current interests · ${[...taught(p)].map(t=>sub[t]).join(', ')||'Broad mix'}</p>${action('prefs','Edit preferences')}`);break
 case 'save':{
 state.saved=change(state.saved,current)
 const on=state.saved.includes(current)
 if(p.learn)p.weights[current[0]]=Math.max(0,Math.min(10,(p.weights[current[0]]||0)+(on?1:-1)))
 save();render(false);toast(on?'Saved to your library':'Bookmark removed');break}
 case 'options':options();break
 case 'storeNote':{
 const t=$('#note').value.trim()
 if(t)state.notes[current]=t;else delete state.notes[current]
 if($('#familiar').checked!==state.known.includes(current))state.known=change(state.known,current)
 save();render(false);toast('Changes saved on this device');break}
 case 'source':proof(k);break
 case 'search':query='';topic='';onlyOpen=false;search();break
 case 'prefs':draft=JSON.parse(JSON.stringify(p));prefs();break
 case 'depth':case 'mix':draft[act]=k;prefs(true);break
 case 'mute':case 'fav':{
 const f=act==='mute'?'exclude':'fav',other=act==='mute'?'fav':'exclude'
 if(f==='exclude'&&draft.exclude.length===keys.length-1&&!draft.exclude.includes(k)){button.textContent='Keep one subject';return}
 draft[f]=change([...draft[f]],k).join('')
 if(draft[f].includes(k))draft[other]=draft[other].replace(k,'')
 prefs(true);break}
 case 'forget':draft.weights={};draft.learn=false;prefs(true);break
 case 'reset':draft=defaults();prefs();break
 case 'clear':draft.clear=true;button.textContent='Clears when saved';break
 case 'apply':
 if(!draft.history||draft.clear){state.seen=[];state.history=[];state.trail=[];state.step=0}
 delete draft.clear;state.prefs=draft;openDetail=draft.depth==='In depth';save();render(false);toast('Preferences updated');break
 case 'subject':focus=k+'0';zoom=1;render();break
 case 'focus':if(page!=='map')go('map');focus=k;zoom=2;render();break
 case 'in':case 'out':zoom=Math.max(0,Math.min(2,zoom+(act==='in'?1:-1)));render(false);break
 case 'here':zoom=2;focus=current;render();break
 case 'mode':mode=k;caseNo=0;clue=reveal=false;render();break
 case 'another':caseNo=(caseNo+1)%(mode==='change'?experiments:hidden).length;clue=reveal=false;render();break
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
 draft={...defaults(),preset:k,fav:v[1],depth:v[2],large:k==='calm'||k==='older',history:!['kid','teen'].includes(k)}
 prefs()
 }
 if(['large','learn','history'].includes(name)){draft[name]=e.target.checked;if(name==='learn')prefs(true)}
 if(name==='topic'){topic=e.target.value;results()}
 if(name==='only'){onlyOpen=e.target.checked;results()}
 if(name==='experiment'){caseNo=Number(e.target.value);render(false)}
})
let start
root.addEventListener('touchstart',e=>{start=e.touches.length===1&&e.target.closest('article')?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true})
root.addEventListener('touchend',e=>{
 if(!start||e.touches.length)return
 const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1]
 if(start[0]>28&&Math.abs(dx)>95&&Math.abs(dy)<50){if(dx<0)surprise();else if(state.trail.length>1)history.back()}
 start=null
},{passive:true})
function restore(){
 const [first,second]=location.hash.slice(1).split('/')
 page=['map','library','modes'].includes(first)?first:'discover'
 current=nodes[second]?second:nodes[first]?first:state.current
 if(!nodes[current])current='s0'
 focus=current;zoom=2;mode='';why=history.state?.why||'Opened from trail';openDetail=P().depth==='In depth';render()
}
window.onpopstate=restore
if(location.hash)restore()
else{openDetail=P().depth==='In depth';if(state.trail.length>1)why='Welcome back'}
history.replaceState({page,id:current,why},'','#'+(page==='discover'?current:page+'/'+current))
if(state.trail.at(-1)!==current)record(current,why)
render()
if('serviceWorker' in navigator&&window.top===window)navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offline cache unavailable'))

