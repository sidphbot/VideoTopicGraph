import {fits} from './levels.mjs'
// No network, model calls or storage. The UI passes only the local state.
export const subjects={s:"Astronomy",p:"Physics",b:"Mind",n:"Nature",f:"Senses",h:"History",g:"Geography",a:"Arts",r:"Puzzles",c:"Computing",m:"Society",e:"Earth"}
export const presets={
 research:["Researchers · Evidence first","","In depth"],open:["Casual · Open to anything","","Quick"],kid:["Kids · Wonder & play","nsr","Quick"],teen:["Teens · How it works","cprb","Quick"],
 learn:["Learners · STEM","spcb","Guided"],work:["Professionals · Broad mix","","Guided"],
 older:["Seniors & retired · Culture","nhga","Guided"],calm:["80+ · Quiet curiosity","bfnha","Quick"]}
export const mixes={Close:[7,2,1],Balanced:[5,3,2],Roam:[2,3,5],Random:[0,0,10]}
export function defaults(){return {preset:'open',layout:'casual',difficulty:0,fav:'',exclude:'',depth:'Quick',mix:'Balanced',learn:false,large:false,history:true,weights:{}}}
const neighbors={s:'epg',p:'ser',b:'nfac',n:'fbse',f:'bna',h:'gma',g:'hem',a:'bhf',r:'pcm',c:'rbp',m:'hgr',e:'sng'}
export function bucket(k,fav){
 if(fav.includes(k))return 0
 return [...fav].some(t=>neighbors[t].includes(k))?1:2
}
export function taught(prefs){
 const out=prefs.learn?Object.keys(prefs.weights).filter(k=>prefs.weights[k]>=2).join(''):''
 return [...new Set(prefs.fav+out)].filter(i=>!prefs.exclude.includes(i)).join('')
}
export function choose(lib,prefs,seen,current,step,rand=Math.random){
 const fav=taught(prefs),random=prefs.mix==='Random',active=fav.length&&!random
 const allowed=lib.filter(n=>fits(n,prefs.difficulty)&&n.discovery&&!prefs.exclude.includes(n.id[0])&&n.id!==current)
 if(!allowed.length)return null
 const eligible=allowed.filter(n=>!seen.includes(n.id))
 let pool=eligible.length?eligible:allowed
 const target={Close:'0010020010',Balanced:'0102010201',Roam:'2021202121',Random:'2222222222'}[prefs.mix][step%10]
 let lane=active?pool.filter(n=>bucket(n.id[0],fav)===Number(target)):[]
 const preferred=!!lane.length
 if(!preferred)lane=pool
 const diversity=lane.filter(n=>n.id[0]!==current[0])
 if(!random&&diversity.length)lane=diversity
 if(!random){
 const fresh=lane.filter(n=>!n.group||!prefs.recent?.includes(n.group))
 if(fresh.length)lane=fresh
 const fields=[...new Set(lane.map(n=>n.id[0]))]
 const odds=fields.map(k=>[k,prefs.learn?Math.max(.25,1+(prefs.weights[k]||0)/5):1])
 let draw=rand()*odds.reduce((s,p)=>s+p[1],0)
 const k=(odds.find(([,w])=>(draw-=w)<0)||odds.at(-1))[0]
 lane=lane.filter(n=>n.id[0]===k)
}
const weighted=lane.map(n=>[n,random||!prefs.learn?1:Math.max(.25,1+(prefs.weights[n.id[0]]||0)/5)])
 let x=rand()*weighted.reduce((a,b)=>a+b[1],0)
 const id=(weighted.find(([n,w])=>(x-=w)<0)||weighted[weighted.length-1])[0].id
 let reason=random?'Random pick':!preferred?'Across the atlas':Number(target)===0?(prefs.fav.includes(id[0])?'Your interests':'From your saves'):Number(target)===1?'Related interest':'A wild card'
 return {id,reason}
}
export const hidden=[
 ['A passing siren','A distant planet','Rain on radar','p1 s2 e0','Motion changes a wave.','Doppler shift','A siren changes pitch. A star’s spectral lines move. Weather radar reads motion along its beam. Different waves reveal the same clue about relative motion.','p3'],
 ['A bat at dusk','A storm radar','A passing shower','n7 e6 e0','A signal makes a round trip.','Returning waves','The bat listens for returning sound. Radar measures returning radio waves. In both, a signal travels out and an echo comes back.','n7'],
 ['A Mars photograph','Two gray squares','A camouflaged octopus','a7 a2 n0','A surface is only part of the story.','Color in context','Lighting changes a rover image. A shadow changes apparent gray. An octopus can change the light it reflects. All three complicate the colors we think we see.','a3'],
 ['A sleepy brain','A young sunflower','A turning stem','b9 n5 n2','Think beyond a watch.','Daily rhythms','Plants and people have internal clocks that can keep time through changes in lighting. A flower’s stem and a brain use different mechanisms.','b9'],
 ['A crunchy chip','A recorded laugh','An extra choice','f9 a0 m2','One cue changes a judgment.','Context matters','Studies varied a sound, a laugh or a comparison option. Each could shift judgments. These are separate experiments with a common pattern.','a0'],
 ['Roads','Handshakes','Shared birthdays','c3 r7 r1','Look at the links between pairs.','Pairs and networks','Road networks represent connections. Every possible handshake represents a pair. The birthday puzzle compares those same pairs, even when nobody meets.','r7']
]
export const experiments=[
 ['A single radar','Keep rain speed at 20 m/s. Turn the direction of travel relative to the beam.','Angle','°',0,90,15,0,'p4','Radial speed is the magnitude of the projection of velocity along the beam.',v=>[Math.abs(20*Math.cos(v*Math.PI/180)).toFixed(1)+' m/s','20 × |cos '+v+'°|']],
 ['Shared birthdays','Assume independent birthdays equally likely on 365 dates.','People','',2,60,1,23,'r1','Estimate at least one match by subtracting the chance that all dates differ from one.',v=>{let p=1;for(let i=0;i<v;i++)p*=1-i/365;return [((1-p)*100).toFixed(1)+'%','Chance of a shared birthday']}],
 ['Handshakes','Everyone shakes every other hand once.','People','',2,50,1,9,'r7','Each pair must be counted just once.',v=>[v*(v-1)/2+' pairs',v+' × '+(v-1)+' ÷ 2']],
 ['Sound waves','Keep the speed of sound at 340 m/s. Change the frequency.','Frequency',' Hz',100,2000,100,500,'p5','Higher frequencies fit more complete waves into the same distance.',v=>[(340/v).toFixed(2)+' m','340 ÷ '+v+' Hz']],
 ['Face detection','One candidate has a score of 0.72. Change the minimum score for showing it.','Cutoff','%',0,100,1,70,'c7','With a fixed score, changing a threshold changes which candidates the detector accepts.',v=>[v<=72?'Visible':'Hidden','Score 72% · Cutoff '+v+'%']],
 ['Dice rolls','Roll a fair die repeatedly. Every roll is independent.','Rolls','',1,12,1,2,'r3','For a six on every roll, multiply one sixth by itself once for each roll.',v=>['1 in '+(6**v).toLocaleString('en-US'),'All rolls show a six']]
]
// Selected introductory paths, not a curriculum or a mastery test.
export const syllabus={e0:['p4'],s2:['p4','s3'],e9:['e6'],e6:['p4'],s4:['a3'],a2:['a3'],a7:['a3'],a8:['a3'],s0:['a3'],s9:['a3'],p1:['p8'],p5:['p8'],p0:['p8'],p2:['p9','p6'],p3:['p8'],a1:['a4'],b2:['a4','b3'],b7:['b6'],b8:['b6'],r1:['r7','r8'],r8:['r3'],r9:['r3'],r2:['r8'],c1:['c3','c4'],c5:['c3'],c0:['c7'],g2:['g3'],g8:['g3'],g1:['g5'],g3:['g4'],n6:['n5'],n2:['n5'],h2:['g4'],h8:['g3'],m2:['m6'],m0:['m9'],r0:['r5','r4'],r6:['r4']}
export function missing(goals,known){
 let matches={}
 function visit(id,out){
  for(const key of syllabus[id]||[])if(!known.includes(key)&&!out.has(key)){out.add(key);visit(key,out)}
 }
 let paths=[]
 for(let id of new Set(goals)){
  if(known.includes(id))continue
  let set=new Set();visit(id,set)
  if(set.size===1)(matches[[...set][0]]??=[]).push(id)
  if(set.size) paths.push({goal:id,gaps:[...set].reverse()})
 }
 return {unlock:Object.entries(matches).sort((a,b)=>b[1].length-a[1].length||goals.indexOf(a[1][0])-goals.indexOf(b[1][0])),paths:paths.sort((a,b)=>a.gaps.length-b.gaps.length)}
}
