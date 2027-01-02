import {evidence,mysteries,labs,scene,localDay,daily,hash,routeBetween,recentTopics,archive,archiveSource,fetchRanking,utcStamp,wikiBase,featuredBase,featuredRanking,bridgeText} from './trails.mjs'
import {subjects as sub,taught} from './engine.mjs'
import {layouts,junior} from './experiences.mjs'
import {level,fits,levels} from './levels.mjs'
import {lib,nodes,network,store,manifest} from './packs.mjs'
const keys=Object.keys(sub),$=q=>document.querySelector(q)
const covers=['mars.png','photo-aerial.jpg','photo-sun.png','c.webp','b.webp','n.webp','f.webp','a.webp','h.webp','earth.png','r.webp','m.webp']
const uniq=a=>Array.from(new Set(a))
const sections=['home','mysteries','quest','sky','bridge','labs','lab','trending']
const fmt=n=>n.toLocaleString('en-US')
export function createToday(ctx){
 const {btn,esc,action,small,img,icon,branch,pill,show,save,current,project,relation,neighbors,online,canOpen,follow,toast}=ctx
 let view='home',index=0,skyGroup='',skyLimit=12,bridge=[],seed=0,from='',to='',sliders=[],owner,session={},trend='global',feed,busy=false,error='',attempt='',tourStep=0
 let filtersQ='',series='',band=0,tab='',limit=18
 const prefs=()=>project().prefs
 const cloud=()=>!junior(prefs())&&network&&online()&&navigator.onLine
 const reset=()=>{session={};series=tab=filtersQ='';band=0;limit=18;skyGroup='';skyLimit=12;bridge=[];from=to='';seed=0;trend='global';sliders=[]}
 const init=()=>{if(owner!==project()){reset();owner=project()}}
 const progress=()=>prefs().history?(project().cases??={}):session
 function light(id){
 if(!prefs().history)return
 let p=project()
 p.stars=uniq([...(p.stars||p.trail),id]);save()
 }
 const stars=()=>uniq([...(prefs().history?project().stars||[]:[]),...(prefs().history?project().trail:[]),...project().saved,...project().known]).filter(id=>nodes[id])
 const bits=()=>location.hash.slice(1).split('/')
 function parse(){
 init()
 const [, ,section,i]=bits()
 view=sections.includes(section)?section:'home'
 index=Number.isInteger(+i)&&+i>=0&&+i<(view==='lab'?labs:mysteries).length?+i:0
 if(view==='lab')sliders=labs[index].params.map(x=>x[5])
 if(view==='bridge'&&(!bridge.length||!from||!to||bridge.some(k=>!nodes[k])))pair()
 }
 function open(where='home',id=0){
 init()
 history.pushState({page:'today',id:current()},'','#today/'+current()+'/'+where+'/'+id)
 parse();show(true)
 }
 const blocks=(title,text,act,symbol)=>btn(act,icon(symbol)+`<span><b>${title}</b><small>${text}</small></span><i>›</i>`,'tdLink')
 function top(title,kicker='Today',back='home'){
 return `<div class="spread">${small('td:'+back,kicker,'back')}${small('tour','Quick tour')}</div><h1>${esc(title)}</h1>`
 }
 const available=t=>!t.steps.some(s=>prefs().exclude.includes(s.id[0]))
 const status=i=>{const p=progress()[i];return p?.done?'Solved':p?.answers?.length?'Resume':'Start'}
 const cover=(i,inside)=>{const t=mysteries[i],key=t.subject||t.steps[0].id[0]
 return `<div class="tdCover mk${key}" style="--image:url('./${covers[i]||key+'.webp'}')">${inside}</div>`}
 const lead=(t,subhead)=>cover(t.i,`<div class="tdOver">${subhead}</div><h2>${esc(t.title)}</h2><p>${esc(t.hook)}</p>${btn('tdQuest:'+t.i,(status(t.i)==='Solved'?'Revisit':status(t.i))+' mystery <span>→</span>','tdStart')}`)
 const playcard=t=>{
 const state=status(t.i),k=t.steps[0].id,thumb=t.i<12?`<img src="./${covers[t.i]}" alt="">`:nodes[k]?img(k):`<img src="./${t.subject}.webp" alt="">`
 return btn('tdQuest:'+t.i,`${thumb}<span><small>${esc(t.collection)} · ${levels[t.level]}</small><b>${esc(t.title)}</b>${state==='Resume'?'<small>Clue '+(progress()[t.i].step+1)+' of 3</small>':''}</span><em>${state==='Solved'?'✓ Solved':state+' ›'}</em>`,'tdRow mkRow')}

 function home(){
 const p=prefs(),day=localDay(),fav=taught(p),all=lib.filter(n=>!n.local&&n.discovery&&fits(n,p.difficulty)&&!p.exclude.includes(n.id[0])&&canOpen(n))
 // The catalog is grouped by pack. Shuffle by a stable per-project score first.
 const score=new Map(all.map(n=>[n.id,hash(project().uid+n.title+n.id)]))
 all.sort((a,b)=>score.get(a.id)-score.get(b.id)||a.id.localeCompare(b.id))
 const preferred=all.filter(n=>fav.includes(n.id[0]))
 const {pick,chosen}=daily(day,p,fav,preferred.length>1&&day%3!==0?preferred:all,project().uid)
 const text=stars().length
 return `<div class="spread"><h1>Today</h1>${small('tour','Quick tour')}</div>
 <div class="tdGrid"><section class="tdStack">
 ${pick?lead(pick,new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'})+' · 3 clues'):''}
 <div class="tdQuestion"><span class="eyebrow">Daily curiosity</span>${chosen?branch(chosen.id,sub[chosen.id[0]]+' · '+levels[level(chosen)]+(fav.includes(chosen.id[0])?' · Your interests':'')):'<p>No question matches this level offline.</p>'+small('prefs','Adjust preferences')}</div>
 </section><section class="tdStack"><div class="tdLinks">
 ${blocks('Trending topics','Wikipedia and your recent reads','td:trending','trend')}
 ${blocks('Mystery trails',fmt(mysteries.length)+' cases and The Blind Spot','td:mysteries','spark')}
 ${blocks('Your constellation',text+' '+(text===1?'idea':'ideas')+' lit up in this project','td:sky','stars')}
 ${blocks('Unexpected connections','Pick two subjects and find a path','td:bridge','map')}
 ${blocks('Experiments','Move a planet, cancel waves and more','td:labs','flask')}
 </div><div class="spread">${small('modes','All play modes','modes')}${small('prefs','Personalize','tune')}</div></section></div>`
 }
 function filtered(){
 const words=filtersQ.trim().toLowerCase().split(/\s+/).filter(Boolean)
 return mysteries.filter(t=>(!series||t.collection===series)&&(!band||t.level===band)&&(!tab||status(t.i)===tab)&&words.every(w=>(t.find+' '+sub[t.subject].toLowerCase()).includes(w)))
 }
 function shelf(){
 const list=filtered()
 return `<div class="spread"><small role="status">${fmt(list.length)} mysteries</small>${small('mkRandom','Pick for me','spark')}</div>
 <div class="tdList">${list.slice(0,limit).map(playcard).join('')||'<p>No matching trails. Try clearing the filters.</p>'}</div>
 ${list.length>limit?btn('mkMore','Show 18 more','btn light full'):''}`
 }
 function cases(){
 const done=mysteries.filter(t=>status(t.i)==='Solved').length
 const live=mysteries.filter(t=>status(t.i)==='Resume').sort((a,b)=>(progress()[b.i].updated||0)-(progress()[a.i].updated||0))
 const groups=[...new Set(mysteries.map(t=>t.collection))].sort()
 const menu=(id,label,arr,v)=>`<select aria-label="${label}" id="${id}"><option value="">${label}</option>${arr.map(x=>`<option ${v===x?'selected':''}>${esc(x)}</option>`).join('')}</select>`
 return top('Mystery trails')+`<div class="mkStatus"><div class="spread"><strong>${fmt(done)} / ${fmt(mysteries.length)} solved</strong><small>${prefs().history?'This project':'This session'}</small></div><progress max="${mysteries.length}" value="${done}"></progress></div>
 ${live.length&&!tab&&!series&&!band&&!filtersQ?'<section class="mkResume"><span class="eyebrow">Continue your case</span>'+playcard(live[0])+'</section>':''}
 <div class="mkFilter"><input id="mkSearch" type="search" value="${esc(filtersQ)}" autocomplete="off" placeholder="Search planets, chess, artists…" aria-label="Search mysteries">
 <div class="tdPair">${menu('mkSeries','All collections',groups,series)}${menu('mkLevel','All levels',levels.slice(1),levels[band])}</div>
 <div class="wrap">${[['','All'],['Start','New'],['Resume','Resume'],['Solved','Solved']].map(([v,label])=>pill('mkTab:'+v,label,tab===v)).join('')}${small('mkClear','Clear')}</div></div>
 <div id="mkResults">${shelf()}</div>${btn('lab',icon('spark')+'<span><b>Bonus · The Blind Spot</b><small>Steer the rain and follow the signal to an unseen planet.</small></span>','labCard')}`
 }
 const refreshShelf=()=>{limit=18;$('#mkResults').innerHTML=shelf();ctx.refreshImages()}
 document.addEventListener('input',e=>{if(e.target.id==='mkSearch'){filtersQ=e.target.value;refreshShelf()}})
 document.addEventListener('change',e=>{
 if(e.target.id==='mkSeries'){series=e.target.value;refreshShelf()}
 if(e.target.id==='mkLevel'){band=e.target.selectedIndex;refreshShelf()}
 })
 function diagram(v){
 if(!v)return ''
 const [kind,a,b,x,y,u]=v
 if(kind==='board'){
 const marks={k:'♚',q:'♛',p:'♟',r:'♜',b:'♝',n:'♞',K:'♔',Q:'♕',P:'♙',R:'♖',B:'♗',N:'♘'}
 return `<figure class="mkBoard"><div class="board" aria-label="Position before the move">${Array.from({length:64},(_,i)=>{
 const f=i%8,r=7-Math.floor(i/8),sq='abcdefgh'[f]+(r+1),piece=a[8*r+f]
 return `<div class="${(f+r)%2?'pale':'darkSq'} ${sq===b||sq===x?'spot':''}" title="${sq}">${sq===b||sq===x?`<span class="mkCoord">${sq}</span>`:''}${marks[piece]||''}</div>`}).join('')}</div><figcaption>White at bottom · ${b} → ${x}</figcaption></figure>`
 }
 if(kind==='bars')return `<div class="mkBars">${[[a,x],[b,y]].map(([label,v])=>`<div><div class="spread"><span>${esc(label)}</span><b>${fmt(v)} ${esc(u)}</b></div><i style="width:${Math.max(.5,v/Math.max(x,y,1e-8)*100)}%"></i></div>`).join('')}</div>`
 if(kind==='line'){
 const peak=Math.max(...x),low=Math.min(...x),pts=x.map((v,i)=>[i*300/(x.length-1),70-60*(v-low)/(peak-low||1)].join(',')).join(' ')
 return `<figure class="mkLine"><svg viewBox="0 0 300 80" aria-label="Trend from ${a} to ${b}" role="img"><polyline points="${pts}" stroke="currentColor" fill="none" stroke-width="2.5"/></svg><figcaption class="spread"><span>${a} · ${fmt(x[0])}</span><span>${b} · ${fmt(x.at(-1))}</span></figcaption></figure>`}
 return ''
 }
 function proof(i){
 const t=mysteries[index],ids=uniq((index>=12?t.steps:t.steps.slice(0,Number(i)+1)).flatMap(s=>[s.id,...(s.more||[])]))
 ctx.modal(index>=12?'Case sources':'Evidence so far',ids.map(id=>{
 const [title,label,url]=evidence[id]||[nodes[id].title,nodes[id].source,nodes[id].url]
 return `<section class="mkSource"><h3>${esc(title)}</h3><p>${esc(label)}</p><div class="wrap">${nodes[id]?small('read:'+id,'Read idea','book'):''}<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Original source ↗</a></div></section>`
 }).join('')+small('close','Back to the clue','back'))
 }
 function quest(){
 const t=mysteries[index],p=progress()[index]||{answers:[],step:0},step=p.step,s=t.steps[step],node=nodes[s.id],answered=p.answers[step]!=null
 const begin=top(t.title,'All mysteries','mysteries')
 if(p.done){
 const score=p.answers.filter((k,j)=>k===t.steps[j].correct).length
 const next=mysteries.slice(index+1).concat(mysteries.slice(0,index)).filter(available)
 const alt=next.find(z=>status(z.i)==='Start'&&z.collection!==t.collection&&(!prefs().difficulty||prefs().difficulty===z.level))||next.find(z=>status(z.i)!=='Solved')||next[0]
 const complete=t.steps.every(s=>nodes[s.id])
 return begin+cover(index,`<div class="tdOver">Case solved · ${score} of 3 predictions matched</div><h2>What connects the clues?</h2><p>${esc(t.finish)}</p>`)+`<div class="wrap">${alt?action('tdQuest:'+alt.i,'Next mystery'):''}${small('tdReplay','Play again')+small('td:sky','See constellation','stars')}</div><div class="tdStack"><div class="spread"><h3>The evidence</h3>${small('mkProof:2','Sources','book')}${complete?small('tdSave','Save trail','bookmark'):''}</div>${t.steps.map(s=>nodes[s.id]?branch(s.id,sub[s.id[0]],'read',false):'<p>'+esc(evidence[s.id][0])+' · Open the atlas online to add this idea.</p>').join('')}</div>`
 }
 return begin+`<div class="tdQuest">
 <div class="tdTrack" aria-hidden="true">${t.steps.map((_,j)=>'<i class="'+(j<=step?'lit':'')+'"></i>').join('')}</div>
 <div class="eyebrow">Clue ${step+1} of 3 · ${esc(t.collection)} · ${levels[t.level]}</div>
 ${step===0?'<p>'+esc(t.hook)+'</p>':'<details class="mkRecap"><summary>Earlier clues</summary><p>'+esc(t.hook)+'</p>'+t.steps.slice(0,step).map(v=>'<p>'+esc(v.why||nodes[v.id].a)+'</p>').join('')+'</details>'}
 <h2>${esc(s.q)}</h2>${s.visual?.[0]==='board'?diagram(s.visual):''}
 ${s.answers.map((answer,j)=>btn('tdGuess:'+j,'<i>'+('AB'[j])+'</i><span>'+esc(answer)+'</span>'+(answered&&s.correct===j?icon('tick'):''),'tdGuess'+(answered&&s.correct===j?' right':answered&&p.answers[step]===j?' picked':''),answered?'disabled':'')).join('')}
 ${answered?`<div class="tdReveal" role="status"><b>${p.answers[step]===s.correct?'You called it.':'The evidence points to '+(s.correct?'B.':'A.')}</b><p>${esc(s.why||node.a)}</p>${s.visual?.[0]==='board'?'':diagram(s.visual)}${small('mkProof:'+step,'Check sources','book')}</div><div class="spread">${action('tdNext',step===2?'Solve the mystery':'Next clue →')}${small('td:mysteries','Leave trail')}</div>`:'<small>Choose a prediction to reveal the evidence.</small>'}
 </div>`
 }

 function chart(){
 const ids=stars(),groups=keys.map(k=>[k,ids.filter(id=>id[0]===k)]).filter(x=>x[1].length)
 if(!groups.some(([k])=>skyGroup===k))skyGroup=''
 const list=(skyGroup?ids.filter(id=>id[0]===skyGroup):ids).slice().reverse()
 // A subject occupies a fixed patch of the sky. Dots are distinct ideas.
 // The lines connect patches traversed in sequence in the actual reading trail.
 const loc=k=>{let i=keys.indexOf(k);return [60+(i%3)*120+(i%2?7:-7),48+Math.floor(i/3)*91+(i%3===1?-13:3)]}
 const links=new Set()
 if(prefs().history)project().trail.slice(1).forEach((id,j)=>{const a=project().trail[j][0],b=id[0];if(a!==b&&keys.includes(a)&&keys.includes(b))links.add([a,b].sort().join(''))})
 let drawing=Array.from(links,k=>`<path d="M${loc(k[0]).join(' ')} L${loc(k[1]).join(' ')}" fill="none" stroke="#a9f3dc" opacity="${skyGroup&&!k.includes(skyGroup)?.08:.48}" stroke-width="1.6" stroke-dasharray="3 4"/>`).join('')
 drawing+=keys.map(k=>{
 const [x,y]=loc(k),a=groups.find(g=>g[0]===k)?.[1]||[]
 const active=!skyGroup||skyGroup===k
 let pts=a.slice(-40).map((id,j)=>{let d=10+Math.sqrt(j)*3.9,angle=hash(id)%360*Math.PI/180
 return `<circle cx="${x+Math.cos(angle)*d}" cy="${y+Math.sin(angle)*d*.55}" r="2" fill="#bef6e7"/>`}).join('')
 return `<g opacity="${active?1:.4}">${pts}<circle cx="${x}" cy="${y}" r="${a.length?7:3}" fill="${a.length?'#ffde91':'#6b8f94'}"/><circle cx="${x}" cy="${y}" r="12" fill="${a.length?'#ffdd862d':'none'}"/></g>`
 }).join('')
 return top('Your constellation')+`<p>${fmt(ids.length)} ideas · ${groups.length} of 12 subjects · ${esc(project().name)}</p>
 <div class="tdSky"><svg viewBox="0 0 360 382" preserveAspectRatio="none" aria-hidden="true">${drawing}</svg>
 ${keys.map(k=>{const [x,y]=loc(k),count=groups.find(g=>g[0]===k)?.[1].length||0
 return btn('tdGroup:'+k,sub[k]+(count?' · '+count:''),'tdStar',`style="left:${x/3.6}%;top:${(y+28)/3.82}%" aria-pressed="${skyGroup===k}"`)}).join('')}</div>
 <small>${prefs().history?'Gold marks explored subjects. Dots show up to 40 ideas each. Lines trace recent crossings.':'History is off. Only saved and understood ideas light up here.'} Select a subject to revisit it or start exploring.</small>
 <div class="spread"><h3>${sub[skyGroup]||'Across your sky'}</h3>${skyGroup?small('tdGroup','Show all'):small('map','Atlas map','map')}</div>
 ${list.slice(0,skyLimit).map(k=>branch(k,sub[k[0]],'read',false)).join('')||'<p>Save an idea to light up the sky.</p>'}
 ${list.length>skyLimit?small('tdMore','Show more'):''}`
 }
 function pair(){
 const fav=uniq([...taught(prefs()),...project().saved.map(id=>id[0]),current()[0],...keys]).filter(k=>keys.includes(k)&&!prefs().exclude.includes(k))
 from=fav[0]||'s';to=fav[1]||keys.find(k=>k!==from)
 if(!taught(prefs())&&!project().saved.length&&from==='s'&&fav.includes('n'))to='n'
 computeBridge()
 }
 function computeBridge(){
 const allowed=id=>nodes[id]&&!nodes[id].local&&canOpen(nodes[id])
 const adjacent=id=>neighbors(id).filter(k=>k.length===2)
 const ends=(k,shift)=>k.length>1?k:k+((seed*7+shift)%10)
 const a=ends(from,0),b=ends(to,from===to?1:0)
 bridge=routeBetween(a,b,a.length===2&&b.length===2?adjacent:neighbors,allowed,seed)
 }
 function cross(){
 if(!bridge.length&&!from)pair()
 let opts=keys.map(k=>[k,sub[k]]),chosen=uniq([current(),...project().saved]).filter(k=>nodes[k]&&!nodes[k].local).map(k=>[k,nodes[k].title])
 function select(name,key,val){
 return `<label>${name}<select id="${key}">${[opts,chosen].map((group,i)=>group.length?'<optgroup label="'+(i?'Current & saved':'Subjects')+'">'+group.map(([k,t])=>`<option value="${esc(k)}" ${k===val?'selected':''}>${esc(t)}</option>`).join('')+'</optgroup>':'').join('')}</select></label>`
 }
 const chosenPath=bridge.map((id,i)=>`<div class="tdHop">${i?'<div class="tdReason">'+esc(bridgeText(bridge[i-1],id,relation(bridge[i-1],id),nodes[id].q))+'</div>':''}${branch(id,sub[id[0]],'read',false)}</div>`).join('')
 return top('Unexpected connections')+`<p>Choose two interests or saved ideas. Follow the links in either direction and look for what they have in common.</p>
 <div class="tdPair">${select('From','tdFrom',from)}${select('To','tdTo',to)}</div>
 <div class="spread">${small('tdShuffle',from.length>1&&to.length>1?'Another pairing':'Change examples','spark')}<small>${bridge.length?bridge.length+' ideas':''}</small></div>
 ${bridge.length?`<section class="tdTrail">${chosenPath}</section><div class="wrap">${action('tdFollow','Follow this path')+small('tdSave','Save trail','bookmark')}</div>`:'<p>Choose different ideas, or download more packs to complete the path.</p>'}`
 }
 function experiments(){
 return top('Experiments')+`<p>Predict the result, then move the controls. Each experiment has a target to find.</p><div class="tdList">${labs.map((l,i)=>btn('tdLab:'+i,scene(i,l.params.map(d=>d[5])).svg+'<span><b>'+l.name+'</b><small>'+l.question+'</small></span>','tdRow')).join('')}</div>${blocks('The Blind Spot','Experiment with weather radar','lab','spark')}${small('modes','All play modes','modes')}`
 }
 function result(){
 const s=scene(index,sliders)
 return s.svg+`<div class="tdNumbers"><b>${s.out}</b><small>${s.metric}</small></div>`
 }
 function experiment(){
 const l=labs[index]
 return top(l.name,'Experiments','labs')+`<p>${l.question}</p><div class="tdLab">
 <div id="tdResult">${result()}</div>
 <div class="tdAim" id="tdAim" role="status">${l.task}</div>
 ${l.params.map(([name,unit,min,max,step],i)=>`<label class="tdSlider"><span>${name} <output id="tdValue${i}">${sliders[i]}${unit}</output></span><input data-slider="${i}" aria-label="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${sliders[i]}"></label>`).join('')}
 <div class="spread">${small('tdReset','Reset')+action('tdLab:'+((index+1)%labs.length),'Next experiment',true)}</div></div>
 <p>${l.caption}</p>${branch(l.id,'Explore the idea','read',false)}`
 }
 document.addEventListener('input',e=>{
 const slot=e.target.dataset.slider
 if(slot==null||view!=='lab')return
 sliders[slot]=Number(e.target.value)
 $('#tdValue'+slot).textContent=sliders[slot]+labs[index].params[slot][1]
 $('#tdResult').innerHTML=result()
 const hit=scene(index,sliders).hit
 $('#tdAim').textContent=hit?'✓ Target reached. '+labs[index].task:labs[index].task
 $('#tdAim').classList.toggle('winner',hit)
 })
 document.addEventListener('change',e=>{
 if(e.target.id!=='tdFrom'&&e.target.id!=='tdTo')return
 from=$('#tdFrom').value;to=$('#tdTo').value;seed=0;computeBridge();show(false);$('#'+e.target.id)?.focus({preventScroll:true})
 })

 const paintTrends=()=>{if($('#tdRankings')){$('#tdRankings').innerHTML=rankings();ctx.refreshImages()}}
 async function loadFeed(manual=false){
 if(busy||!cloud())return
 const today=utcStamp(Date.now(),0)
 if(!manual&&attempt===today)return
 attempt=today;busy=true;error='';paintTrends()
 try{
 let result
 try{result=await fetchRanking(lib)}catch(e){if(!cloud())throw e}
 if(!result?.rows?.length&&cloud())result=await featuredRanking(lib)
 if(!result||!cloud())return
 if(!result.rows.length)throw Error('No matches')
 feed={...result,checked:today}
 await store('wiki-trends-v1',feed).catch(()=>{})
 }catch{error='Couldn’t load the latest rankings. Showing the last available report.'}
 finally{busy=false;paintTrends()}
 }
 async function startFeed(){
 if(!feed)feed=await store('wiki-trends-v1').catch(()=>null)
 if(!$('#tdRankings')||trend!=='global')return
 paintTrends()
 if(feed?.checked!==utcStamp(Date.now(),0)&&cloud())loadFeed()
 }
 function rankings(){
 if(trend==='personal'){
 const ids=prefs().history?project().trail.filter(k=>nodes[k]):[]
 const topics=recentTopics(ids)
 if(!ids.length)return `<div class="tdNote">${prefs().history?'Open a few ideas to see your most visited subjects.':'Reading history is off. There’s no activity ranking for this project.'}${small('prefs','Preferences','tune')}</div>`
 return `<p>Most visited subjects in your last ${Math.min(ids.length,20)} stops. ${ids.length>=40?'Changes compare with the previous 20 stops.':'After 40 stops you’ll also see which subjects are rising.'}</p>${topics.map(({k,n,id,previous})=>btn('tdGroup:'+k,`${img(id)}<span><b>${sub[k]}</b><span class="tdBar"><i style="width:${100*n/topics[0].n}%"></i></span><small>${n} ${n===1?'stop':'stops'}${previous===null?'':' · '+(n>previous?'+':'')+(n-previous)+' vs previous 20'}</small></span><i>›</i>`,'tdRow')).join('')}<small>Only this project on this device. Choose a subject to open its constellation.</small>`
 }
 const cached=!junior(prefs())&&feed?.rows?.some(x=>nodes[x.id])
 const rows=(cached?feed.rows:archive).filter(x=>nodes[x.id]).slice(0,12)
 const source=cached?(feed.report?featuredBase+feed.report:wikiBase+feed.stamp):archiveSource
 const period=cached?feed.stamp.replaceAll('/','–')+' · UTC':'1 Jan – 9 Nov 2026 · Archive'
 return `<div class="tdSource"><div><b>English Wikipedia</b><small>${period}</small></div>${cloud()?btn('tdRefresh',busy?'Checking…':'Refresh','smallBtn',busy?'disabled':''):''}</div>
 <small role="status">${junior(prefs())?'The junior experience uses an offline selection.':!cloud()?'Offline selection.':error||(!cached&&!busy?'No daily matches yet.':'')}</small>
 <p>Most-read articles with a detour into the atlas. Rank and views belong to the Wikipedia article.</p>
 ${rows.map(({title,rank,views,id})=>btn('read:'+id,`<em>#${rank}</em><span><b>${esc(title)}</b><small>${fmt(views)} views</small><span class="tdWhy">↳ ${esc(nodes[id].q)}</span></span>${img(id)}`,'tdRow tdTrend')).join('')}
 <small>${junior(prefs())?'Source · Wikimedia Foundation':`<a href="${source}" target="_blank" rel="noopener noreferrer">Wikimedia report ↗</a> · The daily request sends only the date and public feed name. Matching happens on this device. Your interests and history stay here.`}</small>`
 }
 function trending(){
 if(trend==='global')queueMicrotask(startFeed)
 return top('Trending topics')+`<div class="wrap">${pill('tdTrend:global','Wikipedia',trend==='global')+pill('tdTrend:personal','In my atlas',trend==='personal')}</div><div class="tdStack" id="tdRankings">${rankings()}</div>`
 }
 function html(){
 init()
 if(view==='bridge'&&!from)pair()
 const inner={home,cases,mysteries:cases,quest,sky:chart,bridge:cross,labs:experiments,lab:experiment,trending}[view]()
 return `<section class="tdPage ${view==='home'?'tdHome':''}">${inner}</section>`
 }
 function tick(){
 if($('#tdRankings')&&trend==='global'&&!busy)startFeed()
 if($('.tdHome')&&lastDay!==localDay()){lastDay=localDay();show(false)}
 }
 let lastDay=localDay()
 window.addEventListener('pageshow',tick)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()})
 function midnight(){
 const now=new Date(),end=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,0,1)
 setTimeout(()=>{tick();midnight()},end-now)
 }
 midnight()
 const guide=$('#tour')
 function tour(i=0){
 tourStep=i
 const layout=layouts[prefs().layout]||layouts.casual
 const slides=[
 ['Your first detour','Start with one question. Read the short answer, then choose a clue that makes you curious.','mars.png','A sunset on Mars','Why is the glow blue?'],
 ['Pick your own path','Below each idea, follow a related question or change subjects. Open the map to see the links. Tap a neighbor to move the center.','photo-rover.png','Where next?','A camera or a sunset?'],
 ['Try something hands-on','Open Today to solve a mystery, run an experiment or explore Trending. Your constellation grows as you go.','photo-aerial.jpg','Three clues','Can you hear a storm coming?'],
 ['Make it yours','Tap the layout name under Detour to change the reading experience. Use Preferences to adjust interests, difficulty and history. You can replay this tour there.','earth.png',layout.name,'Your project, on this device']
 ]
 const [title,text,image,tag,line]=slides[i]
 guide.innerHTML=`<div class="spread"><span class="eyebrow">Getting started · ${i+1} / 4</span>${small('tourExit','Skip tour')}</div>
 <div class="tourPic" style="--image:url('./${image}')"><div>${icon(['discover','map','stars','tune'][i])} ${esc(tag)}</div><b>${esc(line)}</b></div>
 <div class="tdDots">${slides.map((_,j)=>'<i class="'+(j===i?'on':'')+'"></i>').join('')}</div>
 <h2 tabindex="-1" id="tourLabel">${title}</h2><p>${text}</p>
 <div class="spread">${i?small('tourBack','Back','back'):small('tourExit','Explore on my own')}${action('tourNext',i===3?'Start exploring':'Next →')}</div>`
 if(!guide.open)guide.showModal()
 guide.scrollTop=0;$('#tourLabel').focus({preventScroll:true})
 }
 guide.addEventListener('close',()=>{try{localStorage.setItem('detour.tour.v1','done')}catch{}})
 function firstRun(){
 try{if(!localStorage.getItem('detour.tour.v1'))tour()}catch{}
 }
 function act(a,k){
 switch(a){
 case 'tour':if($('#dialog').open)$('#dialog').close();tour();break
 case 'tourNext':if(tourStep===3)guide.close();else tour(tourStep+1);break
 case 'tourBack':tour(Math.max(0,tourStep-1));break
 case 'tourExit':guide.close();break
 case 'today':open();break
 case 'td':open(k);break
 case 'mkProof':proof(k);break
 case 'mkTab':tab=k;limit=18;show(false);break
 case 'mkClear':series=tab=filtersQ='';band=0;limit=18;show(false);break
 case 'mkRandom':{
 const list=filtered()
 if(!list.length){toast('Try clearing the filters');break}
 const fresh=list.filter(t=>status(t.i)==='Start'),pool=fresh.length?fresh:list
 open('quest',pool[Math.floor(Math.random()*pool.length)].i);break}
 case 'mkMore':limit+=18;$('#mkResults').innerHTML=shelf();ctx.refreshImages();break
 case 'tdQuest':open('quest',+k);break
 case 'tdGuess':{
 let p=progress()[index]??={answers:[],step:0}
 if(p.answers[p.step]!=null)return true
 p.updated=Date.now();p.answers.push(+k);light(mysteries[index].steps[p.step].id);show(false)
 document.querySelector('.tdReveal')?.scrollIntoView({block:'nearest'});break}
 case 'tdNext':{
 const p=progress()[index]
 if(!p||p.answers[p.step]==null)return true
 if(p.step===2)p.done=true;else p.step++
 save();show(true);break}
 case 'tdReplay':delete progress()[index];save();show(true);break
 case 'tdGroup':{
 skyGroup=k===skyGroup&&view==='sky'?'':k||'';skyLimit=12
 if(skyGroup&&!stars().some(id=>id[0]===skyGroup)){const id=skyGroup+'0';skyGroup='';ctx.visit(id,'New constellation');break}
 if(view!=='sky')open('sky');else show(false);break}
 case 'tdMore':skyLimit+=24;show(false);break
 case 'tdShuffle':
 if(from.length>1&&to.length>1){from=from[0];to=to[0]}
 seed++;computeBridge();show(false);break
 case 'tdFollow':if(bridge.length)follow([...bridge]);break
 case 'tdSave':{
 const ids=view==='quest'?mysteries[index].steps.map(x=>x.id):[...bridge]
 if(!ids.length)break
 const routes=project().routes
 if(routes.some(r=>r.ids.join('/')===ids.join('/'))){toast('Already in saved trails');break}
 routes.unshift({ids,name:view==='quest'?mysteries[index].title:nodes[ids[0]].title+' → '+nodes[ids.at(-1)].title,edition:manifest?.edition||'starter'})
 save();toast('Trail saved to this project');break}
 case 'tdLab':open('lab',+k);break
 case 'tdReset':sliders=labs[index].params.map(x=>x[5]);show(false);break
 case 'tdRefresh':loadFeed(true);break
 case 'tdTrend':trend=k;show(false);break
 default:return false
 }
 return true
 }
 return {html,act,parse,firstRun,reset,light}
}

