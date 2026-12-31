// Inline views of the observations in each public record. The original source
// retains any extra precision. Worked examples here use displayed values.
const mint='#b8efb1', orange='#ffae83', blue='#8fd7fc', white='#fbf8eb'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const cap=s=>s[0].toUpperCase()+s.slice(1)
const num=s=>+s.replaceAll(',','')
const formats={}
const quant=(x,p=3)=>(formats[p]??=new Intl.NumberFormat('en-US',{maximumSignificantDigits:p})).format(x)
const bytes=(s,limit)=>s.length>limit?s.slice(0,limit-1).trimEnd()+'…':s
const text=(x,y,message,color=white,size=25,anchor='start')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}" font-weight="600">${esc(message)}</text>`
const path=(d,c,w=2)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`
const rect=(x,y,w,h,fill,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const disc=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const unitScale={mm:1,cm:10,m:1000,km:1e6,mg:.001,g:1,kg:1000,'metric tons':1e6,years:365.25,days:1,months:365.25/12}
function quantities(a){
 return Array.from(a.matchAll(/([\d,]+(?:\.\d+)?) (metric tons|mm|mg|g|kg|cm|m|km²|km|young|individuals|hectares|months|days|years)(?![a-z²])/g),m=>({label:m[0].replace('metric tons','t'),v:num(m[1])*(unitScale[m[2]]||1),raw:num(m[1]),unit:m[2]}))
}
function frame(title,subtitle,art,alt,more,math='',heading='A closer look'){
 return {image:[bytes(title,39),bytes(subtitle,53),art,alt],note:{title:heading,text:more,formula:math}}
}
function bars(title,sub,rows,more,formula,heading,scale=0){
 const limit=scale||Math.max(...rows.map(d=>d[1].v))
 if(!Number.isFinite(limit)||limit<=0||rows.some(([k,v])=>!k||!v||!Number.isFinite(v.v)||v.v>limit||v.v<0))return
 const art=rows.map(([name,point],i)=>{
  let c=i?orange:mint,y=78+95*i,x=43,w=632,ratio=point.v/limit
  const label=point.label,fs=name.length>24?23:27
  let s=text(x,y,bytes(name,31),white,fs)+text(675,y,label,c,label.length>10?23:28,'end')
  if(scale){
   s+=path(`M${x} ${y+32}h${w}`,'#779492',4)
   for(let j=0;j<=scale;j++)s+=path(`M${x+w*j/scale} ${y+21}v22`,'#779492',3)
   s+=path(`M${x} ${y+32}h${w*ratio}`,c,6)+disc(x+w*ratio,y+32,11,c)+disc(x+w*ratio,y+32,5,'#183b3a')
  }else{
   s+=rect(x,y+17,w,28,'#345656',5)+rect(x,y+17,w*ratio,28,c,Math.min(5,w*ratio/2))
   for(let j=1;j<10;j++)s+=path(`M${x+w*j/10} ${y+17}v28`,'#123734',1.8)
  }
  return s
 }).join('')
 const alt=title+'. '+rows.map(([k,d])=>k+' '+d.label).join('. ')+'. '+sub+'.'
 return frame(title,sub,art,alt,more,formula,heading)
}
function avian(n){
 const data=quantities(n.a)
 if(data.length!==2)return
 const [x,y]=n.a.startsWith('Take ')?data.reverse():data
 const [primary,ref]=n.tags.at(-1).split(' relative to ')
 const focus=cap(primary),baseline=ref?cap(['width','depth'].includes(ref)?'bill '+ref:ref):n.a.includes('its family')?'Family median':'Sample median'
 const title=ref?focus+' and '+baseline.toLowerCase():focus+' compared'
 const difference=Math.abs(x.v-y.v)
 const units=primary==='body mass'?'g':'mm'
 const basis=ref?'The two measurements come from the same species. A ratio compares its proportions without needing an actual-size picture.':'A median is the middle of an ordered set. An unusually large bird can pull the mean upward without shifting that midpoint very much.'
 const description=`The gap is about ${quant(difference)} ${units} using the displayed figures. ${basis}`
 const formula=`${quant(x.v,5)} ${units} ÷ ${quant(y.v,5)} ${units} ≈ ${quant(x.v/y.v)}`
 return bars(title,n.title,[[ref?focus:'This bird',x],[baseline,y]],description,formula,'Compare the measurements')
}
function foods(n){
 const a=n.a.replace(/(per|in a|equal|On a) 100 g\b/g,'$1 ')
 const measures=Array.from(a.matchAll(/(\d[\d,]*(?:\.\d+)?) (g|mg|µg|kcal)\b/g))
 if(measures.length!==2||measures[0][2]!==measures[1][2])return
 const [x,y]=measures.map(m=>({label:m[0],v:num(m[1])})),unit=measures[0][2]
 let second=n.a.startsWith('Compare')?n.a.split(' in ').at(-1).slice(0,-1):
  n.a.startsWith('The table')?n.a.split('same weight of ').at(-1).split(' has ')[0]:
  n.a.startsWith('On a')?n.a.split(' for ').at(-1).slice(0,-1):n.a.split(' for ').at(-1).split(', each measured')[0]
 if(!second||second.length>38)return
 const delta=Math.abs(x.v-y.v)
 const more=`For 25 g of each food, divide both readings by four. The amounts become about ${quant(x.v/4)} ${unit} and ${quant(y.v/4)} ${unit}. Their difference shrinks to about ${quant(delta/4)} ${unit}. This comparison assumes a uniform sample.`
 return bars(cap(n.tags[1]),'Per 100 g of each food',[[n.title,x],[cap(second),y]],more,`${x.label} × 25 g ÷ 100 g ≈ ${quant(x.v/4)} ${unit}`,'Change the sample size')
}
function perception(n){
 const a=n.a
 const short=s=>cap(s.replace(' movements (excluding the mouth)',' excluding mouth').replace(' movements',' motion'))
 let x,y,t,k,l,r
 if((r=n.detail.match(/came from (.+?)\. The score for “(.+?)” was ([\d.]+) and for “(.+?)” it was ([\d.]+),/))){
  ;[,t,k,x,l,y]=r
 }else if((r=a.match(/For “(.+?)”, people gave (.+?) a mean of ([\d.]+) out of 5, compared with ([\d.]+) for “(.+?)”/))){
  ;[,k,t,x,y,l]=r
 }else if((r=a.match(/For (.+?), the Lancaster study reports a mean of ([\d.]+) out of 5 for “(.+?)” and ([\d.]+) for “(.+?)”/))){
  ;[,t,x,k,y,l]=r
 }else if((r=a.match(/“(.+?)” scored ([\d.]+) for (.+?) and ([\d.]+) for (.+?)\. These/))){
  ;[,t,x,k,y,l]=r;t='“'+t+'”'
 }else if((r=a.match(/“(.+?)” most strongly through (.+?), with an average of ([\d.]+) out of 5. The next highest score was ([\d.]+) for (.+?)\./))){
  ;[,t,k,x,y,l]=r;t='“'+t+'”'
 }else if((r=a.match(/For “(.+?)”, Lancaster raters gave (.+?) an average of ([\d.]+) out of 5. The next highest movement score was ([\d.]+) for (.+?)\./))){
  ;[,t,k,x,y,l]=r;t='“'+t+'”'
 }else return
 const delta=Math.abs(+x- +y)
 const more=`The two means are ${quant(delta)} points apart. Imagine two groups that each average 3. One could have given only 3s, the other equal numbers of 1s and 5s. To learn how much raters agreed, you would need their individual responses.`
 return bars(t.startsWith('“')?t:short(t),'Lancaster ratings · 0 to 5',[[short(k),{label:x,v:+x}],[short(l),{label:y,v:+y}]],more,`|${x} − ${y}| = ${quant(delta)} rating points`,'A mean can hide disagreement',5)
}


function squares(n,area,side){
 // x is area. Compare one square and a rectangle twice as wide with the same area.
 const underlay=(x,y,w,h,tint)=>{
  let s=rect(x,y,w,h,tint,3)
  for(let i=1;i<Math.round(w/18);i++)s+=path(`M${x+i*18} ${y}v${h}`,'#29635e',1)
  for(let i=1;i<Math.round(h/18);i++)s+=path(`M${x} ${y+i*18}h${w}`,'#29635e',1)
  return s
 }
 const art=underlay(123,62,144,144,mint)+underlay(357,98,288,72,orange)+text(195,237,side.label+' per side',white,24,'middle')+text(501,217,'Twice as wide',white,24,'middle')+text(501,244,'Half as tall',white,24,'middle')
 return frame(area.label.replace(/^1 hectares$/, '1 hectare')+' · two shapes',n.title,art,`A square of side ${side.label} and a rectangle twice as wide and half as tall cover the same area.`,`An equal-area rectangle could be about ${quant(side.raw*2)} ${side.unit} wide and ${quant(side.raw/2)} ${side.unit} tall. Its perimeter would be 25% longer. Area alone cannot reveal an animal’s travel distance.`,'Square perimeter = 4s · Rectangle = 2(2s + s/2) = 5s','Imagine a longer boundary')
}
function calendar(n,x,y){
 const years=x.raw/12,age=Math.floor(years),months=x.raw-12*age,step=years<=30?1:5
 const units=Math.ceil(years/step)
 let art=''
 for(let i=0;i<units;i++){
  const cx=48+41*(i%15),cy=58+46*Math.floor(i/15)
  art+=rect(cx,cy,34,34,'#466461')+rect(cx,cy,34*Math.min(1,years/step-i),34,mint,3)
 }
 art+=text(48,212,x.label,mint,31)+text(345,212,'≈',blue,30,'middle')+text(670,212,y.label,orange,31,'end')
 return frame('Recorded maximum · 2009',`One full block = ${step===1?'one year':'five years'}`,art,`${n.title} · ${x.label} maximum in the study, about ${y.label}.`,`That span contains ${age} whole years${months>0.001?` and about ${quant(months)} more month${months===1?'':'s'}`:''}. A longer observation period can raise a recorded maximum simply by including more individuals.`,`${x.label} ÷ 12 months per year ≈ ${quant(years,4)} years`,'From months to years')
}
function pair(n,p,q,heading,body,formula){
 const art=[p,q].map(([label,m],i)=>{
  let x=45+i*330,c=i?orange:mint
  return path(`M${x} 61h275`,c,3)+disc(x+265,61,7,c)+text(x,108,label,c,24)+text(x,176,m,white,m.length<11?43:33)
 }).join('')
 return frame(heading,n.title,art,`${p.join(' ')}. ${q.join(' ')}.`,body,formula,'Work it out')
}
function mammals(n){
 const [x,y,z]=quantities(n.a)
 if(!x||!y)return
 if(n.group==='Home ranges')return squares(n,x,y)
 if(n.group==='Lifespans')return calendar(n,x,y)
 if(n.group==='Mammal sizes'){
  let meters=x.v/1000
  return pair(n,['Body length',x.label],['Adult mass',y.label],'Adult measurements',`Three such body lengths laid nose to rump would span about ${quant(3*meters)} m. The calculation excludes the tail and any spaces between animals.`,`3 × ${quant(meters)} m ≈ ${quant(3*meters)} m`)
 }
 if(x.unit==='young'){
  return pair(n,['Young per litter',quant(x.raw)],['Gestation',y.label],'Reproduction',`For a sample of ten litters, the reported mean predicts roughly ${Math.round(10*x.raw)} young altogether. This estimate cannot tell you the number of litters a mother has in a year.`,`10 × ${quant(x.raw)} = ${quant(x.raw*10)}`)
 }
 if(x.unit==='individuals'&&z){
  return pair(n,['Group average',quant(x.raw)],['Model group mass',z.label],'A hypothetical adult group',`One more adult would add about ${y.label}. Relative to a group of the reported mean size, that is an increase of about ${quant(100/x.raw)}%. This estimate treats every individual as equally heavy.`,`Added share = 1 ÷ ${quant(x.raw)} × 100% ≈ ${quant(100/x.raw)}%`)
 }
 if(n.group==='Growing up'){
  const mass=x.unit!=='cm'&&x.unit!=='m',dest=n.a.includes('weaning')?'Weaning':'Adult',pct=100*x.v/y.v
  return bars(mass?'Mass by life stage':'Head and body length',n.title,[['Newborn',x],[dest,y]],`Using the rounded measurements, the newborn is about ${quant(pct)}% of the later ${mass?'mass':'length'}. The comparison would look different if you used the newborn as your starting point. The later value is about ${quant(y.v/x.v)} times as large.`,`Newborn share = newborn ÷ later value × 100%`,'Change the reference point')
 }
 if(n.a.startsWith('Gestation')){
  const total=x.v+y.v
  return bars('Before and after birth',n.title,[['Gestation',x],['Birth to weaning',y]],`Together these periods span roughly ${quant(total,4)} days. Gestation accounts for about ${quant(x.v/total*100)}% of the combined period. Both figures are summaries across animals.`,`${quant(x.v,4)} days + ${quant(y.v,4)} days ≈ ${quant(total,4)} days`,'Put both intervals on one clock')
 }
 if(n.a.startsWith('The two milestones')||n.a.startsWith('The figures')){
  const first=n.group==='Early senses'?'Eye opening':'Weaning',later=first==='Weaning'?'Dispersal':'Weaning'
  return bars('Time since birth',n.title,[[first,x],[later,y]],`By the time of ${first.toLowerCase()}, about ${quant(100*x.v/y.v)}% of the time from birth to ${later.toLowerCase()} has passed. Both ages come from the same starting point, so subtract to find the interval between them.`,`${quant(y.v,4)} days − ${quant(x.v,4)} days ≈ ${quant(y.v-x.v,4)} days`,'Put both milestones on one clock')
 }
}


// English glosses of the coded distinctions in the bundled Grambank records.
// The arrows connect concepts. They do not specify a language's word order.
const schema={
158:['Verb root','Repeat a part','Can you make part of an action word recur as a grammatical signal?'],
188:['Noun marker','Larger size','Imagine changing only a marker on a noun to suggest a larger object.'],
187:['Noun marker','Smaller size','Imagine making an object sound small without adding an adjective.'],
81:['Verb stem','Insert inside','Find the two parts of the original stem on either side of the insertion.'],
129:['Verb roots','About 100 or fewer','Count roots separately from the many expressions that may contain them.'],
159:['Noun root','Repeat a part','What would change if you repeated one syllable of a noun?'],
265:['“Surpass”','Comparison','Try expressing “taller than” by using a verb for surpassing.'],
263:['End particle','Yes or no?','Could a single word at the end tell a listener to reply yes or no?'],
297:['Do or do not','A question','Try putting the positive and negative forms of one action together.'],
260:['Order change','Yes or no?','Compare the positions of “is” and “it” in the English pair “It is here” and “Is it here?”'],
415:['Forms of “you”','Social distance','Would you address a close friend and an unfamiliar elder differently?'],
324:['Verb form','What or how?','Imagine one verb carrying the question meaning on its own.'],
139:['Two negatives','Order or statement','Compare telling someone to stop an action with saying that it never happens.'],
257:['Pitch change','A question','Say “You’re leaving” twice and turn the second version into a question using only your voice.'],
335:['Groups of 20','Larger numbers','Imagine sixty as three groups of twenty.'],
336:['Body locations','Counting points','Picture a sequence of tally points that continues from fingers to wrist and elbow.'],
109:['Group size','Verb stem','Imagine the same event with one participant and then with several. Which verb stem would you choose?'],
43:['Pair of things','Dual marker','Compare the grammar of a pair of boats with a fleet of five.'],
204:['All or every','Group or individual','Compare a group acting together with each member doing something separately.'],
325:['Quantity','Count or mass','How many grains of rice are there? How much rice is there?'],
166:['Small group','Paucal marker','Imagine a way to mark “a few” on a noun without specifying an exact count.'],
57:['Kind of noun','Counting classifier','Could the kind of object affect the expression for a count?'],
334:['Groups of 5','Larger numbers','Think of seven as five plus two.'],
165:['Three objects','Trial marker','Imagine a noun ending that tells you immediately that exactly three objects were present.'],
322:['Direct experience','Evidence marker','Imagine telling someone about rain that you personally saw.'],
323:['Indirect evidence','Evidence marker','Imagine reporting rain after seeing a visitor with a wet coat.'],
28:['Forms of “we”','You in or out?','When someone says “we are leaving,” does that include the listener?'],
46:['Central person','Their companions','Imagine referring to a person and that person’s friends in one expression.'],
38:['Pointing form','Classifier','Imagine that your choice of “this” depends on the kind of thing you are pointing at.'],
35:['Pointing forms','3+ distances','Imagine pointing to three things at increasing distances and choosing a different form for each.'],
36:['Pointing forms','Relative height','Imagine two paths the same distance away, one uphill and one downhill.'],
37:['Pointing forms','Visible or hidden','Would the form change if a wall hid the object but its distance stayed the same?'],
59:['Possession','Type of bond','Compare your hand with your bag. Which relationship is easier to separate?'],
58:['Possession','Classifier','What could the way you say “my” tell a listener about your relationship to the object?'],
54:['Plant status','Noun class','What happens when a noun refers to a plant?'],
116:['Physical property','Verb choice','Imagine carrying a rope and then a rigid board. Could the objects affect the form of the verb?'],
314:['Noun class shift','Larger size','Imagine changing the grammatical class of a noun to make its referent sound big.'],
52:['Object shape','Noun class','Compare a round fruit with a long stick. How might shape enter the grammar?'],
315:['Noun class shift','Smaller size','Imagine changing a grammatical category to make an object sound small.'],
127:['Object position','Posture verb','Picture a bottle standing upright and then lying on its side. Would the verb change?'],
108:['Verb marking','Where or which way','Imagine including direction in the action word itself.'],
84:['Verb marking','Future','Set the same action tomorrow. What time information would the verb carry?'],
110:['Time or aspect','Verb stem','Imagine changing the stem itself to show when or how an event unfolds.'],
83:['Verb marking','Past','Tell the same story about yesterday. What time clue would the verb carry?'],
86:['Event viewpoint','Whole or ongoing','Picture the whole race and then a single moment halfway through it.'],
167:['Special pronoun','Reported speaker','Whose point of view would a special pronoun identify in a reported conversation?'],
151:['Clause subjects','Same or different','Two actions occur one after the other. How can the listener tell if the same person performed both?'],
75:['Complement','Postposition after','Try moving an English preposition from the beginning of its phrase to the end.'],
328:['Relative clause','Before the noun','Imagine hearing a description of a person before the noun that names them.'],
133:['Doer and object','Verb last','Imagine hearing about both a person and a book before learning what the person did.'],
131:['Verb first','Doer and object','Imagine learning what happened before you hear who did it and what was involved.']
}
function grammar(n){
 const ids=n.source.match(/GB\d+/g)
 if(!ids||ids.length!==2)return
 const pairs=ids.map(k=>schema[+k.slice(2)])
 if(pairs.includes(undefined))return
 const art=pairs.map(([a,b],i)=>{
  let c=i?orange:mint,y=i?192:98
  return text(37,y+8,ids[i],c,22)+rect(124,y-35,243,70,'#244848',12)+text(245,y+9,a,white,a.length>14?22:25,'middle')+path(`M369 ${y}h60`,c,3)+disc(377,y,6,c)+disc(420,y,6,c)+rect(430,y-35,253,70,'#244848',12)+text(556,y+9,b,c,b.length>14?22:25,'middle')
 }).join('')
 const lang=n.title.split(' · ')[0]
 return frame(lang,n.tags.slice(3).join(' · '),art,lang+'. '+pairs.map(([a,b])=>a+' and '+b).join('. ')+'.',pairs[0][2]+' '+pairs[1][2]+' The diagram pairs the two survey codes with English cues. Use them as prompts for exploring grammar.','','Try the two patterns')
}
function facts(n){
 if(!n?.a||!n.detail||!n.tags||n.local)return
 switch(n.id.slice(0,3)){
 case 'nla':return avian(n)
 case 'nlp':case 'blp':return mammals(n)
 case 'flf':return foods(n)
 case 'blg':return grammar(n)
 case 'bll':case 'fll':return perception(n)
 }
}
export function life(n,draw){
 const entry=facts(n)
 return entry?draw(...entry.image):''
}
export function lifeNote(n){
 return facts(n)?.note
}
