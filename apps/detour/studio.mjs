import {draw,text,xml} from './visuals.mjs'
const mint='#b8efb1',gold='#ffae83',cloud='#d8edf8',mid=(x,y,s,size=25,fill=cloud)=>text(x,y,s,size,fill,'middle')
const line=(x,y,u,v,c=mint,w=3)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${w}" />`
const rect=(x,y,w,h,fill,c='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" stroke="${c}" stroke-width="3" fill="${fill}"/>`
const fmt=x=>x.toLocaleString('en-US',{maximumFractionDigits:2}),val=x=>Number(x.replaceAll(',',''))
function studio(n){
 const cat=n.tags[2],pair=(n.a+' '+n.detail).match(/([\d,]+) × ([\d,]+)(?: × ([\d,]+))? mm/)
 const spans=[...n.a.matchAll(/([\d,]+) mm/g)].map(t=>val(t[1]))
 const bars=(labels,v,limit)=>labels.map((l,i)=>{const y=55+i*(v.length===2?105:67),c=[mint,gold,cloud][i];return text(37,y+7,l,23,c)+rect(217,y-14,318*v[i]/limit,24,c)+text(684,y+7,fmt(v[i])+' mm',23,c,'end')}).join('')
 let art='',title='',textBody='',formula='',sub=''
 if(!pair){
 if(spans.length<2)return
 const [a,b]=spans,d=Math.abs(a-b),frame=cat==='framing',shape=cat==='proportion'
 art=bars(frame?['Support','Frame']:shape?['Long edge','Short edge']:['This work','Other work'],[a,b],Math.max(a,b))+mid(360,231,fmt(d)+' mm apart',23)
 sub=frame?'Frame and support · longest spans':shape?'Two sides · same scale':'Longest spans · same scale'
 title=frame?'How much extra wall space?':shape?'A shape without units':'What a thumbnail hides'
 textBody=frame?'The longest outside span changes by '+fmt(d/a*100)+'% relative to the support. A frame drawing would require the other dimension and the position of the work inside it.':shape?'If the long edge filled a 300-pixel preview, the short edge would take up about '+fmt(b/a*300)+' pixels. The shape stays the same as long as both edges change by the same factor.':'The difference is about '+fmt(d/a*100)+'% of the first span. Two thumbnails can look equally large on a screen, even when the works occupy different amounts of wall space.'
 formula=shape?`Short side = 300 × ${b} / ${a} px`:`Relative gap = ${fmt(d)} / ${fmt(a)} × 100%`
 }else{
 const v=pair.slice(1).filter(Boolean).map(val),[a,b,c]=v
 if(c){
 sub='Three recorded spans · same scale'
 art=bars(['First','Second','Third'],v,Math.max(...v))
 title='The box around the object'
 textBody='A rectangular box with these three dimensions holds about '+fmt(a*b*c/1e6)+' liters. The object can contain gaps and curved surfaces, so its material can occupy far less space.'
 formula=`Box capacity = ${a} × ${b} × ${c} mm³ ÷ 1,000,000 mm³/L`
 }else{
 const w=Math.max(a,b),h=Math.min(a,b),ratio=w/h,k=Math.min(355/w,188/h)
 art=rect(46,125-h*k/2,w*k,h*k,'#1c6561',mint)+line(46,125+h*k/2,46+w*k,125-h*k/2,gold,3)+mid(547,87,fmt(w)+' mm',31,mint)+mid(547,125,'×',26)+mid(547,164,fmt(h)+' mm',31,mint)+mid(547,212,'Ratio '+fmt(ratio)+' to 1',21)
 sub='Recorded rectangle · long side horizontal'
 title='From corner to corner'
 textBody='A diagonal across these dimensions is about '+fmt(Math.hypot(w,h)/10)+' cm. The two sides and diagonal form a right triangle. This sketch turns the longer edge sideways to make the proportions easy to compare.'
 formula=`Diagonal = √(${w}² + ${h}²) mm ≈ ${fmt(Math.hypot(w,h))} mm`
 }
 }
 return [draw(n.title,sub,art,n.title+'. '+sub+'. '+n.a),{title,text:textBody,formula}]
}
const attr={draggable:'true',class:'item',enterkeyhint:'send',nonce:'example',autocorrect:'off',spellcheck:'true',lang:'de',title:'Map',popover:'auto',translate:'no',dir:'rtl',autocapitalize:'words',autofocus:'',is:'x-item',hidden:'',inert:'',inputmode:'numeric',slot:'main',part:'item',accesskey:'k',contenteditable:'true',exportparts:'item',id:'map',tabindex:'0',style:'color: red',virtualkeyboardpolicy:'manual'}
function web(n){
 const kind=n.tags[2],key=n.title.split(' · ')[1],date=n.detail.match(/\b(\d{4})-\d\d-\d\d\b/),values=n.detail.match(/include ([^.]+)\./)?.[1]?.split(', ')||[]
 const voidTag=/^<(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)>$/.test(key)
 const part=kind==='pseudo-element',plain=kind==='element'
 const value=values.find(s=>/^[a-z-]+$/.test(s))||'initial'
 const code=kind==='property'?key+': '+value+';':plain?key+(voidTag?'':' … '+key.replace('<','</')):kind==='attribute'?key+(attr[key]?'="'+attr[key]+'"':''):key
 const year=date?+date[1]:0
 let alt='',a=mid(360,83,code,Math.min(39,Math.floor(993/code.length)),mint)
 if(year){
 const x=75+565*(year-2015)/Math.max(11,year-2015)
 a+=line(75,168,640,168,'#93b7b1',3)
 for(let i=0;i<12;i++)a+=line(75+i*565/11,157,75+i*565/11,179,'#93b7b1',3)
 a+=line(x,148,x,188,gold,8)+mid(75,218,'2015',22)+mid(640,218,'2026',22)+mid(360,218,date[0],26,gold)
 alt='Cross-browser Baseline · reference date'
 }else{
 let cards=kind==='property'?['Property','Value','Declaration']:plain?['Markup','Parser','Element']:kind==='attribute'?['Attribute','Element','Behavior']:part?['Element','Part','Style']:['Element','Condition','Match']
 cards.forEach((v,i)=>{if(i)a+=line(221+222*(i-1),176,273+222*(i-1),176,mint);a+=rect(54+i*222,142,167,68,'#205f5d')+mid(137+i*222,184,v,23)})
 alt='Concept sketch · '+n.group
 }
 const extra=kind==='property'?`Compare “${value}” with “inherit” on two copies of a test element. The latter asks for the parent’s computed value. Inspect ${key} in developer tools to see which declaration wins.`:plain?voidTag?`${key} is a void element in HTML. Its information comes from its attributes and context. There is no matching end tag.`:`Locate ${key} in the source and find its matching end tag, if present. Compare with the node and its parent in the parsed document. Browsers can supply some missing tags.`:kind==='attribute'?`Here “${code}” is a markup fragment. Check the actual host element and the attribute’s allowed values before using it. Changing an attribute can affect behavior even without a visible change.`:kind==='at-rule'?`Find the rule starting with ${key}. Check whether its grammar calls for a block or ends with a semicolon. Its position in the style sheet can affect whether the browser accepts it.`:part?`A selector containing ${key} can address a part or generated feature of an element. Inspect the element and the pseudo-element separately to distinguish their styles.`:`Think of ${key} as a test within a selector. Ask which state or relationship changes the match, then compare the matched and unmatched states.`
 const note={title:year?'Read the date in context':'Read the example',text:(year?`The reference places ${key} at Baseline in ${year}. Individual engines may have implemented it earlier. `:'')+extra}
 return [draw(kind[0].toUpperCase()+kind.slice(1)+' · '+n.tags[0],alt,a,code+'. '+alt+(date?' '+date[0]:'')),note]
}
export const craft=n=>n.id.startsWith('awt')?studio(n):n.id.startsWith('ccweb')?web(n):null
