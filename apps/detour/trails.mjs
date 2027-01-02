import {files,evidence} from './casebook.mjs'
export {evidence}
// Each prediction has one answer and a plausible alternative. The explanation and
// source come from the corresponding offline atlas record. Order varies by clue.
export const mysteries=[
 ['The wrong sky','The rover sends two photos of the same sunset. Only one looks like home. Which one should you trust?',
 's9 Why does our setting Sun look warmer?|More blue is scattered out of the beam|The Sun cools at dusk',
 's0 On Mars, where would you look for blue?|Right beside the setting Sun|Only high overhead',
 's4 Two rover pictures disagree on color. Can both be real?|Yes, the filters can differ|No, one must be a fake',
 'A blue glow close to the Sun fits a Martian sunset. But a pixel alone cannot tell you what your eyes would see. Check the camera filters and the color processing.'],
 ['The echo that wasn’t','One flash. One bolt. Why does the thunder carry on for so long?',
 'e2 The flash arrives five seconds before the sound. What took longer?|The sound’s journey|The flash’s journey',
 'e5 Which part of the storm makes the pressure wave?|Air expanding as it heats|Light scattering off rain',
 'e7 Imagine a long, crooked bolt. Which part do you hear first?|The section nearest you|All sections at once',
 'Even with no echo, a single bolt can rumble. You hear a sequence of arrivals from different points along the same channel.'],
 ['The invisible passenger','The siren has one note. The star has no visible planet. The same clue gives both away.',
 'p1 Which way is a steady siren moving when its pitch sounds higher than at rest?|Toward you|Away from you',
 'p3 Could light carry a similar clue?|Yes, its wavelengths can shift|No, only sound can shift',
 's2 Which signal would make you suspect an orbiting companion?|A repeating back-and-forth shift|One unchanging color',
 'Listen for a change in pitch. Look for a shift in the star’s spectrum. Both can tell you about motion along your line of sight. A repeating wobble is a lead to investigate.'],
 ['The shortcut artist','Every test picture was labeled correctly. One strange photograph breaks the illusion.',
 'c2 A model spots a cat. What might it have relied on?|Just the texture of the fur|It must have understood the shape',
 'c8 How could you find out?|Put a different texture on the outline|Show the same photo again',
 'c9 Can training change which clue wins?|Yes, vary the image styles|No, only a new architecture can',
 'Two models can ace the same test for different reasons. Give them conflicting clues to see which shortcut survives.'],
 ['The witness and the name','You know that face. The name is gone. Can you tell whether it was ever stored?',
 'b5 Would picking the name from a list be the same test as saying it unaided?|No, a list supplies clues|Yes, it tests identical skills',
 'b1 When tested the same way, what had the edge in three experiments?|Names|Faces',
 'b4 What was more likely to break through an ignored message?|The listener’s own name|An arbitrary surprising word',
 'A name can grab your attention and still be hard to produce later. A recognition test can recover a clue that unaided recall missed.'],
 ['A garden in the dark','The gardener replaces the moving Sun with a fixed lamp. Something still swings.',
 'n2 How does a young sunflower turn?|Its two sides grow unevenly|The roots spin in the soil',
 'n5 After the light stops moving, when does the motion stop?|It can persist for days|It stops immediately',
 'n6 Which way did mature heads that warmed earlier tend to face?|East|West',
 'Light helps set the rhythm, and the plant can keep time on its own for a while. With age the swing fades, leaving a head ready for morning sunlight.'],
 ['Fire and ice','The mint and the chili share a room and a thermometer reading. Why do they seem worlds apart?',
 'f0 Can a room-temperature mint still signal cold?|Yes, menthol activates a cooling sensor|Only if it chills your tongue',
 'f3 What else activates the sensor that responds to capsaicin?|Intense heat|Blue light',
 'f8 Can this chemical sense operate outside your tongue?|Yes, including in the eyes and nose|No, it needs taste buds',
 'Temperature-sensitive nerves can respond to chemicals too. Mint and chili pull the experience in opposite directions while the thermometer stays put.'],
 ['The familiar stranger','A recording sounds wrong to the person speaking. Everyone else recognizes the voice.',
 'b2 What extra sound path is present when you speak?|Vibrations through your skull|A second voice from the microphone',
 'b3 What carries vibrations from the eardrum onward?|Tiny bones|The ear canal alone',
 'a4 Can two sounds have the same pitch but a different character?|Yes, the wave shapes can differ|No, one must be higher',
 'Playback removes a path you normally hear. Changing the mix of vibrations can change the character of your voice even when the notes stay the same.'],
 ['Miss the island','The navigator deliberately aims away from the destination. The crew thinks it is a mistake.',
 'h7 What does dead reckoning need at the start?|A known position|Only today’s date',
 'h2 What could the Sun’s height help sailors check?|Latitude|The ship’s speed',
 'h8 Why aim to one side if longitude is uncertain?|To know which way to turn|To shorten every possible journey',
 'Arrive at the right latitude on a known side of the island and you have a direction to follow. A planned miss can remove a far more expensive guess.'],
 ['The stolen continent','Two maps disagree about Greenland. Both belong in a navigator’s collection.',
 'g2 Which is actually larger?|Africa, by about fourteen times|Greenland, by about twice',
 'g7 Which map would you choose to compare their sizes?|An equal-area projection|A Mercator projection',
 'g8 Then why keep Mercator?|A constant bearing plots as a straight line|It preserves every distance',
 'The apparent size is a consequence of what the map preserves. Use one map to judge area and the other to plot a compass course.'],
 ['The birthday bet','Only 23 people turn up. Someone offers even odds that two share a birthday.',
 'r7 How many different pairs can you form in this room?|253|22',
 'r8 Which event is easiest to calculate first?|Everyone has a different birthday|Every possible way to match',
 'r1 With equally likely independent birthdays on 365 days, which side has the edge?|At least one match|No matches',
 'The bet covers every pair in the room. Subtract the chance of all different birthdays from one and a match wins by a whisker, at about 50.7%.'],
 ['The disappearing minutes','The clock is accurate. The passengers still disagree with it.',
 'm1 What could reveal the size of the error?|Compare reports with recorded waits|Ask who was most impatient',
 'm7 Which estimate would fit the rounding pattern in a Minnesota study?|Ten minutes|Nine minutes and forty seconds',
 'm8 Where did shorter waits tend to be reported?|At stops with shelters|At unsheltered stops',
 'Elapsed time and remembered time are different measurements. Sheltered passengers in that study tended to report shorter waits. The comparison alone cannot establish the cause.']
].map(([title,hook,a,b,c,finish],i)=>({i,title,hook,finish,steps:[a,b,c].map((s,j)=>{
 const [q,right,other]=s.slice(3).split('|'),correct=(i*3+j+(i>>1)+(j===2?i:0))%2
 return {id:s.slice(0,2),q,correct,answers:correct?[other,right]:[right,other]}
})}))

for(const t of mysteries){t.subject=t.steps[0].id[0];t.level=1;t.collection='First discoveries'}
for(const [collection,subject,level,title,hook,clues,finish] of files){
 const i=mysteries.length
 const steps=clues.map(([id,q,right,wrong,why,visual,more],j)=>{
 const correct=(hash(title+' '+j+' '+id)>>>18)&1
 return {id,q,correct,answers:correct?[wrong,right]:[right,wrong],why,visual,more}
 })
 mysteries.push({i,collection,subject,level,title,hook,steps,finish})
}
for(const t of mysteries)t.find=[t.title,t.hook,t.collection,...t.steps.flatMap(x=>[x.q,evidence[x.id]?.[0]||''])].join(' ').toLowerCase()
export const localDay=(now=new Date())=>Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000
export function hash(txt){let n=17;for(let ch of txt)n=Math.imul(n^ch.charCodeAt(0),16777619);return n>>>0}
export function daily(day,prefs,fav,pool,uid){
 const offset=hash(uid+'|'+fav+'|'+prefs.difficulty)
 const available=mysteries.filter(t=>!t.steps.some(s=>prefs.exclude.includes(s.id[0])))
 const leveled=available.filter(t=>!prefs.difficulty||prefs.difficulty===t.level)
 const order=(leveled.length?leveled:available).map(t=>[hash(offset+t.title),t]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
 const interests=order.filter(t=>t.steps.some(x=>fav.includes(x.id[0])))
 const others=order.filter(t=>!interests.includes(t))
 // Alternate preferred subjects with something outside them. Don't repeat a single
 // favorite every other day when the project only follows one topic.
 const rotation=interests.length>=2&&others.length?day%2?interests:others:order
 const pick=rotation[(rotation===order?day:Math.floor(day/2))%rotation.length]
 const chosen=pool.length?pool[(day+offset)%pool.length]:null
 return {pick,chosen}
}
export function recentTopics(ids){
 const last=ids.slice(-20),before=ids.slice(-40,-20)
 const count=(arr,k)=>arr.filter(id=>id[0]===k).length
 return [...new Set(last.map(id=>id[0]))].map(k=>({k,n:count(last,k),previous:before.length===20?count(before,k):null,id:last.findLast(x=>x[0]===k)})).sort((a,b)=>b.n-a.n)
}
export function routeBetween(a,b,adjacent,allowed,seed=0){
 if(!a||!b||a===b||!allowed(a)||!allowed(b))return []
 const prev=new Map([[a,null]]), queue=[a]
 for(let i=0;i<queue.length;i++){
 const id=queue[i]
 let options=adjacent(id).filter(k=>!prev.has(k)&&allowed(k))
 if(seed)options.sort((x,y)=>hash(seed+x)-hash(seed+y))
 for(let k of options){
 prev.set(k,id)
 if(k===b){let path=[b];while(prev.get(path[0]))path.unshift(prev.get(path[0]));return path}
 queue.push(k)
 }
 }
 return []
}
// The preloaded selection is deliberately dated. Readership refers to the
// Wikipedia article, never the linked Detour idea.
export const archiveSource='https://wikimediafoundation.org/news/2026/12/01/wikipedia-most-read-articles-2026/'
export const archive=[
 [2,'2026 FIFA World Cup',40520621,'r0'],[3,'The Odyssey (2026 film)',27259067,'h2'],
 [12,'Dolly Parton',16752226,'a4'],[14,'Michael Jackson',15595382,'a6'],
 [15,'Cristiano Ronaldo',14444470,'r6'],[21,'Project Hail Mary (film)',12649323,'s3']
].map(([rank,title,views,id])=>({rank,title,views,id}))
export const wikiBase='https://wikimedia.org/api/rest_v1/metrics/pageviews/top/en.wikipedia.org/all-access/'
export const utcStamp=(now,back)=>new Date(now-back*86400000).toISOString().slice(0,10).replaceAll('-','/')
const aliases={
 'Mars':'s0','Moon':'s7','Sun':'s9','Earth':'g4','Solar System':'s6','Planet':'s6','Exoplanet':'s6','Milky Way':'s3','Light':'s3','Rainbow':'a3','Music':'a1','Sound':'p0','Lightning':'e2','Thunder':'e7','Earthquake':'e4','Tsunami':'e4','Artificial intelligence':'c2','Machine learning':'c9','Deep learning':'c2','Computer vision':'c0','Human brain':'b4','Octopus':'n0','Bat':'n7','FIFA World Cup':'r0','Association football':'r0','The Odyssey':'h2','GPS':'c1','Global Positioning System':'c1','Solar eclipse':'s7','Doppler effect':'p3','Blue':'e8','Memory':'b5','Sunflower':'n2','Time zone':'g1','Greenland':'g2','Rosetta Stone':'h1','International Date Line':'g1',...Object.fromEntries(archive.map(x=>[x.title,x.id]))
}
export function matchWiki(items,lib){
 const names=new Map()
 for(const n of lib){
 if(n.local)continue
 if(n.id.startsWith('mdp')&&n.tags?.[0])names.set(n.tags[0],n.id)
 if(n.title.length>=4&&!n.title.includes(' · '))names.set(n.title,n.id)
 }
 for(const [name,id] of Object.entries(aliases))names.set(name,id)
 let ids=new Set(),rows=[]
 for(const item of items){
 if(typeof item.article!=='string'||!Number.isInteger(item.rank)||!Number.isInteger(item.views)||item.rank<1||item.views<1)continue
 const title=item.article.replaceAll('_',' '),id=names.get(title)
 if(!id||ids.has(id))continue
 ids.add(id);rows.push({id,title,rank:item.rank,views:item.views})
 }
 return rows.sort((a,b)=>a.rank-b.rank).slice(0,80)
}
export async function fetchRanking(lib,request=fetch,now=Date.now()){
 for(let back=1;back<=4;back++){
 const stamp=utcStamp(now,back),url=wikiBase+stamp
 const r=await request(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(7000),headers:{'Api-User-Agent':'Detour/1.12 (https://github.com/sidphbot/VideoTopicGraph)'}})
 if(r.status===404)continue
 if(!r.ok)throw Error('Feed unavailable')
 const day=(await r.json()).items?.[0]
 if(!day?.articles?.length)continue
 if([day.year,day.month,day.day].join('/')!==stamp)throw Error('Wrong date')
 return {stamp,rows:matchWiki(day.articles,lib)}
 }
 throw Error('No current report')
}
export const labs=[
 {id:'s6',name:'Hide a planet',question:'Double the planet’s radius. How much more light will it block?',task:'Block exactly 4% of the star’s light.',params:[['Planet radius','% of star',5,45,1,10]],caption:'For a dark planet fully in front of a uniformly bright star, the fraction hidden is the ratio of their disk areas. Double the radius and you block four times as much light.'},
 {id:'p6',name:'Silence a wave',question:'Can two equal waves leave a string perfectly still for an instant?',task:'Make the combined wave flat.',params:[['Phase difference','°',0,360,5,45],['Second amplitude','%',0,125,5,80]],caption:'Add the two displacements at each point. With equal amplitudes and a half-cycle shift, every crest meets a trough. The sum is zero.'},
 {id:'c4',name:'Beat the shortcut',question:'Can the route with more stops get you there first?',task:'Make both routes take the same time.',params:[['Bridge delay',' min',0,15,1,1],['Hill delay',' min',0,10,1,2]],caption:'These roads are a model. Each segment has a time cost. Add the segment times along each route and compare the totals.'},
 {id:'a2',name:'Trust your eyes?',question:'Which of these two little squares looks lighter?',task:'Remove the difference between the backgrounds.',params:[['Surround contrast','%',0,100,1,90]],caption:'The two centers stay at the same shade of gray. The surroundings can change how light each one appears. Compare this with the checker shadow in the atlas.'}
]
const gold='#ffca83',mint='#99f2d4'
export function scene(i,[x,y]){
 let drawing='',out='',metric='',hit=false
 const path=(pts,c,w=2,dash='')=>`<path d="M${pts.join(' L')}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" stroke-dasharray="${dash}"/>`
 const circle=(a,b,r,c)=>`<circle cx="${a}" cy="${b}" r="${r}" fill="${c}"/>`
 const label=(a,b,t,c='white')=>`<text x="${a}" y="${b}" text-anchor="middle" fill="${c}" font-size="12">${t}</text>`
 if(i===0){
 const f=(x/100)**2
 drawing=`<defs><radialGradient id="sunlight"><stop stop-color="#fff5c3"/><stop offset="1" stop-color="#ffb258"/></radialGradient></defs>`+circle(76,85,57,'url(#sunlight)')+circle(93,78,x*.57,'#101e31')+path(['155 53','193 53','201 '+(53+340*f),'257 '+(53+340*f),'265 53','299 53'],mint,3)+label(228,32,'Light received')+label(228,146,'Time →',mint)
 out=(100*f).toFixed(2)+'% blocked';metric='Area ratio = ('+x+' ÷ 100)²';hit=x===20
 }else if(i===1){
 const phase=x*Math.PI/180,r=y/100,s=t=>Math.sin(t),amp=Math.hypot(1+r*Math.cos(phase),r*Math.sin(phase))
 const wave=(fn,offset,scale,c,w)=>path(Array.from({length:145},(_,j)=>(16+2*j)+','+(offset-fn(j*Math.PI/36)*scale).toFixed(2)),c,w)
 drawing=label(160,20,'Two inputs')+wave(s,49,17,gold,2.4)+wave(t=>r*s(t+phase),49,17,mint,2.4)+label(160,90,'Sum')+path(['16 132','304 132'],'#ffffff4d',1,'4 4')+wave(t=>s(t)+r*s(t+phase),132,16,'white',3)
 out=amp.toFixed(2)+' × the first amplitude';metric='Combined displacement = wave A + wave B';hit=x===180&&y===100
 }else if(i===2){
 const a=6+x,b=11+y
 drawing=path(['30 86','160 37','288 86'],gold,a<=b?5:2)+path(['30 86','95 136','223 136','288 86'],mint,b<=a?5:2)+[[30,86],[160,37],[288,86],[95,136],[223,136]].map(([u,v])=>circle(u,v,6,'#fff')).join('')+label(160,20,'Bridge · '+a+' min',gold)+label(160,160,'Hill · '+b+' min',mint)+label(84,46,'3')+label(229,46,3+x)+label(50,128,'4')+label(160,123,3+y)+label(272,128,'4')+label(30,72,'A')+label(289,72,'B')
 out=a===b?'Tie at '+a+' minutes':(a<b?'Bridge':'Hill')+' saves '+Math.abs(a-b)+' min';metric='Bridge 6 + '+x+' min · Hill 11 + '+y+' min';hit=a===b
 }else{
 const box=(cx,shade)=>`<rect x="${cx-71}" y="14" width="142" height="142" rx="8" fill="rgb(${shade} ${shade} ${shade})"/><rect x="${cx-23}" y="62" width="46" height="46" fill="#808080"/>`
 drawing=box(86,128-x)+box(234,128+x);out='Both centers are #808080';metric='Surrounds · '+(128-x)+' and '+(128+x)+' on a 0–255 scale';hit=x===0
 }
 return {hit,out,metric,svg:`<svg role="img" aria-label="${labs[i].name} · ${out}" viewBox="0 0 320 174" class="liveSvg">${drawing}</svg>`}
}

// Custom explanations for cross-subject edges without a narrative in the seed.
const joins={
 e8s1:'Scattered sunlight makes the sky bright. How can the Moon still show through?',
 p4s2:'Track the motion toward and away from the telescope.',
 p3s3:'A spectral line supplies a marker. Its shift can reveal motion.',
 e0p4:'Only the velocity along the beam contributes to the Doppler reading.',
 e3s3:'Read the history of a field in rocks, then try reading a star from its light.',
 e5p0:'A pressure wave can spread around obstacles on the way to your ear.',
 e7p8:'Compare the length of a wave with the duration of a rumble.',
 e8s9:'Light scattered out of a direct beam can reach us from elsewhere in the sky.',
 e8s0:'Change the atmosphere and the directions in which light scatters can change too.',
 c5e9:'Both systems build a picture from measurements taken at different places.',
 c6s4:'Images are measurements. Compare the positions a face detector finds with the colors a rover records.',
 c9s4:'Changing the input image can change which clues a model or a person sees.',
 a4b2:'Change the mix of vibrations and a familiar voice can sound different.',
 a0b4:'Listen for how a background voice can shape what gets your attention.',
 a6b7:'We can compare two pitches. How does the ear keep them apart?',
 b7n7:'A bat listens for returning calls at pitches often beyond our hearing.',
 b8n1:'Compare our sense of orientation with how a bird stays on a branch.',
 b9n2:'Plants and people can both keep time with daylight.',
 b9n1:'When a bird sleeps, what keeps it from falling?',
 a3n3:'Light reflected by tiny plates becomes a color signal for the eye.',
 b9n5:'A daily rhythm can persist after the light stops changing.',
 f0n6:'Compare a temperature sensation with a measured temperature change.',
 a9n7:'A plot of sound over time can separate a call from its echo.',
 a3f5:'Compare how patterns across receptors signal colors and odors.',
 a5f9:'Change the sound of a bite and its texture can seem different.',
 a0f9:'A soundtrack can influence a judgment about a joke or a bite of food.',
 a6b5:'Is comparing two notes the same memory task as naming one?',
 a8f5:'Different inputs can lead to similar sensory judgments.',
 g4h7:'Coordinates locate a starting point for tracking a voyage.',
 g3h8:'Longitude tells you which side of an island you are on. What if you lack it?',
 g8h8:'A steady bearing is useful when the destination is deliberately off course.',
 g0m5:'Trade routes connect cities where people specialize in different work.',
 g9m9:'How do people choose between competing ways to travel?',
 g9m8:'Rail networks move people. Stations shape the experience of waiting.',
 c0c6:'A detector can mark the face and then locate the features within it.',
 s0s4:'Which colors belong to the sky, and which depend on the camera?'
}
export function bridgeText(a,b,base,question){
 const join=joins[[a,b].sort().join('')]
 if(join)return join
 return /^(Another view of |.* → )/.test(base)?question:base.replace(/^Reverse link · /,'')
}
export const featuredBase='https://api.wikimedia.org/feed/v1/wikipedia/en/featured/'
export async function featuredRanking(lib,request=fetch,now=Date.now()){
 const report=utcStamp(now,1)
 const res=await request(featuredBase+report,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6000)})
 if(!res.ok)throw Error('Feature feed unavailable')
 const day=(await res.json()).mostread
 const stamp=day?.date?.slice(0,10).replaceAll('-','/')
 if(!/^\d{4}\/\d\d\/\d\d$/.test(stamp)||!Array.isArray(day.articles))throw Error('No report date')
 const rows=matchWiki(day.articles.map((a,i)=>({article:a.titles?.normalized||a.title,views:a.views,rank:i+1})),lib)
 if(!rows.length)throw Error('No topic matches')
 return {rows,stamp,report}
}

