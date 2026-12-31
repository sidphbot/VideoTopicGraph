// Compact, accessible teaching diagrams, drawn from the published records.
export const xml=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const short=(s,l)=>s.length>l?s.slice(0,l-1)+'…':s
const green='#b8efb1',orange='#ffae83',blue='#8fd7fc',white='#fbf8eb'
export const text=(x,y,s,size=25,fill=white,anchor='start')=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="${anchor}">${xml(s)}</text>`
const path=(d,c=green,w=4)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
const dot=(x,y,r,c=green)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const box=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
export function draw(title,subtitle,artMarkup,description){
 return `<svg class="plate" viewBox="0 0 720 350" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${xml(description||title+' · '+subtitle)}" fill="${white}" font-family="DM, sans-serif" font-size="24"><defs><linearGradient id="ocean" x1="0%" x2="95%" y1="0%" y2="100%"><stop stop-color="#0b3435"/><stop offset="1" stop-color="#155450"/></linearGradient><pattern id="dots" width="21" height="21" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#9ad1bc" opacity=".16"/></pattern></defs><rect width="720" height="350" fill="url(#ocean)"/><rect width="720" height="350" fill="url(#dots)"/>${artMarkup}<g font-weight="700">${text(35,282,short(title,40),title.length>33?26:30)}</g>${text(35,320,short(subtitle,54),subtitle.length>47?21:23,'#c7e4dd')}</svg>`
}
const compact=n=>new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:2}).format(n)
const number=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2})
const num=s=>Number(s.replaceAll(',',''))
export function core(n){
 const {id,chart,board}=n
 if(chart){
 const {years,values:v}=chart,lo=Math.min(...v),hi=Math.max(...v),x=i=>68+580*(years[i]-years[0])/(years.at(-1)-years[0]),y=i=>198-136*(v[i]-lo)/(hi-lo||1), dollars=id.startsWith('mdg')?'$':'',fmt=k=>dollars+compact(k)
 const d=v.map((t,i)=>(i?'L':'M')+x(i).toFixed(2)+' '+y(i).toFixed(2)).join(' ')
 let top=v.indexOf(hi),low=v.indexOf(lo)
 const edge=i=>Math.max(98,Math.min(x(i),622))
 const a=[62,130,198].map(t=>path('M55 '+t+' H663','#336964',1)).join('')+`<path d="${d} V198 H68 Z" opacity=".13" fill="${green}"/>`+path(d)+dot(x(top),y(top),7,orange)+dot(x(low),y(low),7,blue)+text(edge(top),44,fmt(hi),24,orange,'middle')+text(49,236,years[0],22)+text(670,236,years.at(-1),22,white,'end')+text(360,236,'Low '+fmt(lo)+' in '+years[low],22,blue,'middle')
 return draw(n.title,chart.label+' · '+years[0]+'–'+years.at(-1),a,chart.label+' for '+n.tags[0]+'. Low '+fmt(lo)+' in '+years[low]+', high '+fmt(hi)+' in '+years[top]+'.')
 }
 if(board){
 const [before,after,from,to]=board,pieces='KQRBNPkqrbnp',glyphs='♚♛♜♝♞♟♚♛♜♝♞♟'
 const chess=(data,xx,move)=>{
 let out=''
 for(let i=0;i<64;i++){
 let col=i%8,r=Math.floor(i/8),x=xx+col*28,y=20+(7-r)*28,p=data[i],key='abcdefgh'[col]+(r+1)
 out+=box(x,y,28,28,0,key===move?orange:(col+r)%2?'#c3d9c6':'#5b928b')
 if(p!=='.')out+=`<text x="${x+14}" y="${y+23.5}" font-size="26" text-anchor="middle" font-family="DejaVu Sans,Segoe UI Symbol,serif" paint-order="stroke" stroke-width="1.8" stroke="#132b30" fill="${pieces.indexOf(p)<6?'#fff':'#10292c'}">${glyphs[pieces.indexOf(p)]}</text>`
 }
 return out}
 return draw(from+' → '+to+'   ·   '+n.tags[2],n.title,chess(before,76,from)+chess(after,420,to)+path('M327 132h66l-21 -20m21 20-21 20',green,6),n.a)
 }
 if(id.startsWith('rw')){
 const pairs=games(n),w=600/pairs.length,unit=148/Math.max(3,...pairs.flat()),color=[green,orange]
 let a=path('M45 199H675','#afcfcb',2)
 for(let [i,s] of pairs.entries()){
 const x=60+w*(i+.5),bw=Math.min(32,w/3)
 s.forEach((v,j)=>{if(v)a+=box(x+(j?2:-2-bw),198-unit*v,bw,unit*v,4,color[j])})
 a+=text(x,234,s.join('–'),23,white,'middle')
 }
 return draw(n.title+' · goals per match','Team in green · opponents in orange',a,n.detail)
 }
 if(id.startsWith('mdj')){
 let [m,l,u]=earnings(n),x=v=>60+590*v/Math.max(100000,u*1.1)
 let a=path('M60 131H665','#8ab5ae')+box(x(l),99,x(u)-x(l),64,9,green)+path('M'+x(m)+' 84v95',orange,8)
 a+=text(x(l),214,'$'+compact(l),25,green,'middle')+text(x(u),214,'$'+compact(u),25,green,'middle')+text(x(m),62,'Median $'+compact(m),27,orange,'middle')+text(42,112,'$0',21)
 return draw(n.title,'Middle 50% of earnings · US survey, 2010–12',a,n.a)
 }
 if(id.startsWith('hwfly')){
 const [y1,y2]=yearsOf(n),t=y2-y1
 let a=path('M100 121H620','#609b8f',3)
 for(let i=0;i<=t;i++)a+=dot(100+520*i/(t||1),121,i===0||i===t?12:5,i===t?orange:green)
 a+=text(100,83,y1,36,green,'middle')+text(620,83,y2,36,orange,'middle')+text(100,173,'Selected',23,white,'middle')+text(620,173,n.tags[2],23,white,'middle')+text(360,228,n.formula,25,blue,'middle')
 return draw(n.title,'Space Shuttle · selection and first mission',a,n.a+' '+n.detail)
 }
 if(id.startsWith('ccfmt')){
 const lang=n.tags.slice(1,3)
 let a=path('M300 129H352V65H394M352 129V197H394',green,3)+box(42,91,258,76,14,'#23675d')+text(171,141,n.title.replace('File ending ',''),30,green,'middle')
 lang.forEach((t,i)=>a+=box(394,30+132*i,285,70,12,'#e3f2d5')+text(536,74+132*i,short(t,21),t.length>16?21:26,'#142d30','middle'))
 return draw('One suffix, several meanings','Two candidate formats · GitHub Linguist',a,n.a)
 }
 return ''
}
const games=n=>[...n.detail.matchAll(/(\d+)–(\d+) vs/g)].map(([,a,b])=>[+a,+b])
const earnings=n=>[...n.a.matchAll(/\$([\d,]+)/g)].map(t=>num(t[1]))
const yearsOf=n=>[...n.a.matchAll(/\b(19\d\d|20\d\d)\b/g)].map(t=>+t[1])
export function coreNote(n){
 if(n.chart){
 const {years:y,values:v}=n.chart,t=y.at(-1)-y[0],f=v.at(-1)/v[0],pct=100*(f**(1/t)-1)
 return {title:'Read the curve',text:`From ${y[0]} to ${y.at(-1)}, a steady annual change of about ${number(pct)}% would give the same endpoints. The actual series took a different path. ${n.id.startsWith('mdg')?'These are current US dollars, so prices and exchange rates affect the slope.':'Migration, births and deaths can all affect the total.'}`,formula:`Annualized change = 100 × [(${number(v.at(-1))} / ${number(v[0])})^(1/${t}) − 1] %`}
 }
 if(n.board){
 let [before,after,from,to]=n.board,dx=Math.abs(from.charCodeAt(0)-to.charCodeAt(0)),dy=Math.abs(+to[1]- +from[1]),lost=[...before].filter(p=>p!=='.').length-[...after].filter(p=>p!=='.').length
 const square=s=>'abcdefgh'.indexOf(s[0])+8*(+s[1]-1)
 const piece=({k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'})[before[square(from)].toLowerCase()]
 return {title:'Read the position',text:`Read the board from White’s side. The ${piece} starts on ${from} and finishes on ${to}. ${lost?'The position loses one piece through a capture.':'The number of pieces stays the same.'} Try the move, then check which squares the piece can now reach.`,formula:`Displacement · ${dx} file${dx===1?'':'s'} across and ${dy} rank${dy===1?'':'s'} vertically`}
 }
 if(n.id.startsWith('rw')){
 const g=games(n),win=g.filter(([a,b])=>a>b).length,tie=g.filter(([a,b])=>a===b).length,tot=g.reduce((s,v)=>s+v[0],0)
 return {title:'Compare the matches',text:`Across ${g.length} matches, the scores show ${win} wins, ${tie} draws and ${g.length-win-tie} losses. A tied score can still lead to advancement on penalties. Those kicks stay out of this comparison.`,formula:`Goals per match = ${tot} ÷ ${g.length} ≈ ${number(tot/g.length)}`}
 }
 if(n.id.startsWith('mdj')){
 const [m,l,u]=earnings(n)
 return {title:'How wide is the middle?',text:`The middle half spans about ${number((u-l)*100/m)}% of the median. Compare this percentage with another major to see the spread relative to typical earnings. Different age and experience mixes can also affect the result.`,formula:`Relative spread = (${number(u)} − ${number(l)}) / ${number(m)} × 100%`}
 }
 if(n.id.startsWith('hwfly')){
 const hours=parseFloat(n.formula),days=Math.floor(hours/24)
 return {title:'One flight in days',text:`This mission lasted about ${days} full days and another ${number(hours%24)} hours. Calendar years in the timeline show a different interval, from selection to flight. The starting months would matter for an exact comparison.`,formula:`${days} × 24 h + ${number(hours%24)} h = ${number(hours)} h`}
 }
 if(n.id.startsWith('ccfmt'))return {title:'How to tell them apart',text:`Try hiding the suffix on a sample file. Look at its opening lines and its neighboring files. Which clues favor ${n.tags[1]} over ${n.tags[2]}? The catalog lists candidate formats without estimating their frequency.`}
 return null
}
