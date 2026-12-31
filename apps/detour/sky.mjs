// Geometric teaching diagrams derived entirely from the displayed public records.
// Each figure inherits the record's attribution and terms, including OpenNGC CC BY-SA.
const green='#b8efb1',orange='#ffae83',blue='#8fd7fc',white='#fbf8eb'
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const num=s=>Number(String(s).replaceAll(',',''))
const short=(s,l=38)=>s.length>l?s.slice(0,l-1)+'…':s
const fmt=(x,k=3)=>Number(x.toPrecision(k)).toLocaleString('en-US',{maximumSignificantDigits:k})
const label=(x,y,s,color=white,size=25,anchor='start')=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${color}">${esc(s)}</text>`
const path=(d,c=blue,w=2,f='none',a=1)=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" opacity="${a}"/>`
const circle=(x,y,r,f,s='none',w=1,a=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${a}"/>`
const ring=(x,y,r,c,q=1,w=10)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" pathLength="100" stroke-dasharray="${q*100} 100" transform="rotate(-90 ${x} ${y})"/>`
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const bar=(x,y,w,c,h=19)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w,h)/2}" fill="${c}"/>`
const icon=(x,y,r,c)=>circle(x,y,r+11,c,'none',1,.065)+circle(x,y,r+5,c,'none',1,.15)+circle(x,y,r,c)
function figure(n,cap,svg,heading,text,formula=''){
 return {name:short(n.title,34),cap:short(cap,50),svg,extra:{title:heading,text,formula}}
}
function pair(n,cap,A,B,explain){
 const top=Math.max(A[1],B[1],.001)
 const svg=[A,B].map(([k,v,s],i)=>{
  let y=84+i*95,c=i?orange:green
  return label(58,y,short(k,21),white,26)+label(657,y,s,c,27,'end')+bar(58,y+19,601,'#335755')+bar(58,y+19,601*v/top,c)
 }).join('')
 return figure(n,cap,svg,...explain)
}
function dial(n,cap,fraction,number,unit,words,explain){
 const svg=ring(176,143,80,'#385754')+ring(176,143,80,green,fraction)+label(176,149,number,white,number.length>=7?27:34,'middle')+label(176,180,unit,green,21,'middle')+words.map((s,i)=>label(309,98+i*51,s,i%2?white:blue,26)).join('')
 return figure(n,cap,svg,...explain)
}
function mineral(n){
 const atoms=new Map()
 const tokens=n.formula.replace(/[₀-₉]/g,s=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(s)).split('·')
 function read(s,f=1){
  const parts=[...s.matchAll(/([A-Z][a-z]?|\([^()]+\))(\d*)/g)]
  if(!parts.length||parts.map(t=>t[0]).join('')!==s)throw Error('Unsupported formula')
  for(const [,part,k] of parts){
   const count=f*(+k||1)
   if(part[0]==='(')read(part.slice(1,-1),count)
   else atoms.set(part,(atoms.get(part)||0)+count)
  }
 }
 for(const s of tokens)read(s.replace(/^\d+/,''),+(s.match(/^\d+/)?.[0]||1))
 const shares=[...atoms].sort((a,b)=>b[1]-a[1])
 const total=shares.reduce((a,b)=>a+b[1],0)
 const colors=[green,orange,blue,white,'#dfbaff','#47c6af','#f6d369','#d588a5','#c1ccdf']
 let svg='',angle=0
 shares.forEach(([sym,count],i)=>{
  let fraction=count/total
  svg+=`<g transform="rotate(${angle} 173 142)">${ring(173,142,72,colors[i],fraction,26)}</g>`
  angle+=360*fraction
  let x=314+Math.floor(i/4)*125,y=81+(i%4)*46
  svg+=circle(x,y-9,7,colors[i])+label(x+15,y,sym+' '+count,white,25)
 })
 svg+=label(173,146,total,white,35,'middle')+label(173,173,'atoms',blue,23,'middle')
 const [element,k]=shares[0]
 return figure(n,'Atom counts per ideal formula unit',svg,'Count the atoms',`Expand each bracket by its subscript and include any water in the formula. The result contains ${k} ${element} atom${k===1?'':'s'} in a total of ${total}. Each atom counts once here, even if it is much heavier than another.`,`${element} share by count ≈ ${k} ÷ ${total} × 100% ≈ ${fmt(k/total*100)}%`)
}
function element(n){
 const [,sym,k]=n.detail.match(/\(([A-Z][a-z]?)\) has (\d+) protons?/)
 const dots=seq(100,i=>circle(350+(i%10)*24,54+Math.floor(i/10)*19.5,6.6,i<+k?green:'#375655'))
 const body=path('M110 57h155v171H110Z',green,2)+label(128,94,k,green,28)+label(188,190,sym,white,83,'middle')+dots+label(628,153,k,green,37,'middle')
 return figure(n,'Lit dots count protons · schematic',body,'A nucleus by the numbers',`Every ${sym} nucleus carries ${k} positive elementary charge${+k===1?'':'s'}. A neutral atom needs the same number of electrons to balance them. Changing the neutron count produces another isotope of this element.`,`Neutral ${sym} · ${k} proton${+k===1?'':'s'} = ${k} electron${+k===1?'':'s'} by count`)
}
function volcano(n){
 const s=n.a+' '+n.detail
 const heights=[...s.matchAll(/([\d,]+) m (above|below) sea level/g)].map(([,v,d])=>num(v)*(d==='above'?1:-1))
 if(heights.length===0)return geo(n)
 const lo=Math.min(0,...heights),hi=Math.max(0,...heights),y=v=>214-145*(v-lo)/(hi-lo||1)
 let svg=path(`M47 ${y(0)}H667`,blue,2)+label(663,y(0)+(y(0)<120?29:-9),'Sea level',blue,22,'end')
 heights.forEach((v,i)=>{
  let x=heights.length===1?290:137+264*i,c=i?blue:orange
  svg+=path(`M${x} ${y(0)}V${y(v)}`,c,28)+circle(x,y(v),11,c)+label(x,y(v)+(v<0?27:-9),fmt(v,5)+' m',white,24,'middle')
 })
 if(heights.length===2){
  let peer=s.match(/Compare (.*?), roughly/)?.[1]||s.match(/while (.*?) reaches/)?.[1]||'second site'
  return figure(n,'Left · this site    Right · '+peer,svg,'Read the elevation gap',`Both figures use sea level as zero. The gap between these two positions is ${fmt(Math.abs(heights[0]-heights[1]),5)} metres. Comparing the volcanic structures themselves would also require the elevation of each base.`,`Vertical gap = |${heights[0]} − (${heights[1]})| m`)
 }
 return figure(n,'Elevation relative to sea level',svg,'Changing the reference point',`The catalog position is ${Math.abs(heights[0])} metres ${heights[0]<0?'below':'above'} sea level. Imagine lifting the base of an entire volcano while keeping its shape. Its elevation would change while the distance from base to summit would stay fixed.`,'Relief = summit elevation − base elevation')
}
function geo(n){
 const s=n.a+' '+n.detail
 const loc=[...s.matchAll(/([\d.]+)°([NS]), ([\d.]+)°([WE])/g)].map(([,a,b,c,d])=>[a*(b==='N'?1:-1),c*(d==='E'?1:-1)])
 const [lat,lon]=loc[0]
 const rad=Math.PI/180
 let svg=circle(162,143,88,'#133f49',blue,2)
 for(let t of [0,.5,.866])svg+=`<ellipse cx="162" cy="143" rx="${88*t}" ry="88" fill="none" stroke="#477884" stroke-width="1.7"/>`
 for(let t of [-.866,-.5,0,.5,.866]){
  const y=143-88*t,x=88*Math.sqrt(1-t*t)
  svg+=path(`M${162-x} ${y}h${x*2}`,'#477884',1.8)
 }
 const show=([a,b])=>Math.abs(a)+'°'+(a>=0?'N':'S')+'  '+Math.abs(b)+'°'+(b>=0?'E':'W')
 loc.forEach(([a,b],i)=>{
  let x=162+88*Math.cos(rad*a)*Math.sin(rad*(b-lon)),y=143-88*Math.sin(rad*a)
  svg+=circle(x,y,i?5:9,i?orange:green)+label(312,103+95*i,show([a,b]),i?orange:green,27)
 })
 const dist=s.match(/([\d,]+) km (apart|away)/)?.[1]
 const year=s.match(/(\d{4}) fall/)?.[1]
 if(loc.length===1)svg+=label(312,160,year?'Reported fall · '+year:'Reported position',white,26)
 let text=dist?`On a spherical Earth the shortest route between the plotted points follows a great circle. For a radius of 6,371 km, a surface distance of ${dist} km corresponds to an angle of about ${fmt(num(dist)/6371/rad)}° at Earth’s center.`:`The first coordinate measures latitude from the equator. The second measures longitude from the prime meridian. On a spherical Earth, the shortest distance from this site to the equator is about ${fmt(Math.abs(lat)*rad*6371)} km.`
 return figure(n,loc.length>1?'Globe centered on first longitude':'Looking along the recorded longitude',svg,'Read the globe',text,'Surface distance = radius × angle in radians')
}

function weather(n){
 const {a,group}=n
 if(group==='Rapid changes'){
  const [,b,c]=a.match(/from (\d+) to (\d+) knots/)
  return pair(n,'Maximum sustained wind · one day',['Start',+b,b+' kn'],['24 hours later',+c,c+' kn'],['What changed each hour?',`Averaging the wind increase over one day gives about ${fmt((c-b)/24)} knots per hour. This smooths away any faster changes during that interval.`,`(${c} − ${b}) ÷ 24 ≈ ${fmt((c-b)/24)} kn/h`])
 }
 if(group==='Air pressure'){
  const wind=a.startsWith('The selected')
  const [v,w]=[...a.matchAll(wind?/(\d+) knots/g:/(\d+) millibars/g)].map(t=>+t[1])
  const [one,two]=[...n.q.matchAll(/([A-Za-z-]+) \((\d+)\)/g)].map(t=>t[1]+' '+t[2])
  const unit=wind?' kn':' mbar'
  return pair(n,wind?'Same central pressure · sustained wind':'Same wind speed · central pressure',[one,v,v+unit],[two,w,w+unit],['Measure the difference',`The two records differ by ${Math.abs(w-v)}${unit} in this measurement. Both bars begin at zero, so a small difference may be easier to see in the numbers. A comparison of two storms cannot establish a general rule.`,`|${v} − ${w}| = ${Math.abs(w-v)}${unit}`])
 }
 if(group==='Weather maps'){
  const [v,w]=[...a.matchAll(/([\d,]+) km/g)].map(t=>num(t[1]))
  return pair(n,'Wind-field diameters at two thresholds',['Tropical storm',v,v+' km'],['Hurricane',w,w+' km'],['Compare the diameters',`The diameter at the higher wind threshold is about ${fmt(w/v*100)}% of the broader diameter. These lengths alone cannot tell you the exact area exposed to hurricane winds.`,`${w} ÷ ${v} × 100% ≈ ${fmt(w/v*100)}%`])
 }
 if(group==='Storm journeys'){
  if(a.startsWith('The Atlantic'))return geo(n)
  let span=a.startsWith('In six')?6:24
  let km=num(a.match(/([\d,]+) km\b/)[1]),speed=km/span
  let wind=num([...a.matchAll(/([\d,]+) km\/h/g)].at(-1)[1])
  return pair(n,'Center drift and wind speed',['Center drift',speed,fmt(speed)+' km/h'],['Wind at endpoint',wind,wind+' km/h'],['Two speeds in one storm',`The center shifted ${km} km over ${span} hours. Its point-to-point speed is an average over that interval. Wind speeds refer to air moving within the storm at the final observation.`,`${km} km ÷ ${span} h ≈ ${fmt(speed)} km/h`])
 }
 const knots=+(a+' '+n.detail).match(/(\d+) knots/)[1]
 return dial(n,'Wind speed · ring spans 0–180 knots',knots/180,knots+'','knots',['Sustained wind',fmt(knots*1.852)+' km/h',fmt(knots*1.852/3.6)+' m/s'],['Change units',`One knot means one nautical mile per hour. To switch from kilometres per hour to metres per second, multiply by 1,000 metres per kilometre and divide by 3,600 seconds per hour.`,`${knots} × 1.852 ÷ 3.6 ≈ ${fmt(knots*1.852/3.6)} m/s`])
}
const inDays=(v,u)=>num(v)*(u.includes('years')?365.25:u.includes('hours')?1/24:1)
function planet(n){
 const {a,group}=n
 if(group==='Elongated orbits'){
  const e=+a.match(/eccentricity of ([\d.]+)/)[1],b=89*Math.sqrt(1-e*e)
  const svg=`<ellipse cx="176" cy="142" rx="89" ry="${b}" fill="none" stroke="${blue}" stroke-width="3"/>`+path('M87 142H265',blue,1.5)+icon(176-e*89,142,8,orange)+circle(265,142,7,green)+label(317,96,'Eccentricity '+e)+label(317,151,'Near · '+fmt(1-e)+' a',orange)+label(317,206,'Far · '+fmt(1+e)+' a',green)
  return figure(n,'Orbital shape · symbols enlarged',svg,'Why the star sits off center',`With the semimajor axis a as one unit, the star lies ${e} units away from the ellipse’s center, at a focus. Add that offset at the far end and subtract it at the near end. Rounded inputs can shift the final digit.`,`Far / near ≈ ${fmt(1+e)} ÷ ${fmt(1-e)} ≈ ${fmt((1+e)/(1-e))}`)
 }
 if(group==='Energy from stars'){
  if(a.includes('kelvin')){
   let k=num(a.match(/near ([\d,]+) kelvin/)[1])
   return dial(n,'Equilibrium model · 0 to 4,000 K',k/4000,fmt(k,4),'kelvin',['Same model',fmt(k-273.15,4)+' °C','Celsius scale'],['Two temperature scales',`Subtract 273.15 from the kelvin value to express the same estimate in degrees Celsius. The change of scale adds no information about surface conditions.`,`${k} − 273.15 ≈ ${fmt(k-273.15,4)} °C`])
  }
  const value=num(a.match(/(?:near |about )([\d,.]+)(?:%| times)/)[1])/(a.includes('%')?100:1)
  return pair(n,'Incoming energy per unit area',[n.title,value,fmt(value)+' × Earth'],['Earth',1,'1 × Earth'],['Compare identical collectors',`Turn two identical collectors directly toward their stars. In equal times, the collector at the planet would receive about ${fmt(value)} times as much energy as the one at Earth. Both collectors are assumed to lie outside any atmosphere.`,`Energy ratio ≈ ${fmt(value)} to 1`])
 }
 if(group==='Light travel'){
  const x=num(a.match(/([\d.,]+) light-years/)[1])
  const svg=icon(106,145,28,blue)+icon(612,145,31,orange)+path('M155 120H561l-16 -12M561 120l-16 12M561 170H155l16 -12M155 170l16 12',green,3)+label(358,98,fmt(x,4)+' years out',white,28,'middle')+label(358,216,fmt(x,4)+' years back',white,28,'middle')
  return figure(n,'Light signal · instant reply assumed',svg,'Why a reply takes twice as long',`The outbound and return journeys each cover about ${fmt(x,4)} light-years in this stationary model. Even a perfectly prompt answer reflects conditions at the destination one light-travel time in the past.`,`Using rounded values, 2 × ${x} ≈ ${fmt(x*2,4)} years`)
 }
 if(group==='Reading starlight'||group==='Small worlds'){
  if(a.startsWith('About ')){
   const [r,s]=[...a.matchAll(/([\d.]+) Earth radii/g)].map(t=>+t[1]),f=r/s
   const svg=icon(164,143,84,orange)+circle(182,143,84*f,'#122832')+label(312,94,'Star · '+s+' R⊕',orange)+label(312,149,'Planet · '+r+' R⊕',green)+label(312,204,fmt(f*f*100)+'% hidden',white,30)
   return figure(n,'Transit model · R⊕ means Earth radii',svg,'Make a shadow',`The planet’s radius is about ${fmt(100*f)}% of the star’s. Squaring the fraction gives the area it can cover during full overlap. A nonuniform stellar surface changes the actual loss of light.`,`(${r} ÷ ${s})² × 100% ≈ ${fmt(f*f*100)}%`)
  }
  const r=group==='Small worlds'?num(a.match(/around ([\d.]+)%/)[1])/100:num(a.match(/about ([\d.]+) Earth radii/)[1]),norm=78/Math.max(1,r)
  const svg=icon(168,143,norm,blue)+icon(404,143,norm*r,orange)+label(532,120,'Earth 1',blue,24)+label(532,164,fmt(r)+' ×',orange,32)+label(532,200,'planet',white,23)
  return figure(n,'Relative radii · Earth at left',svg,'From radius to silhouette',`Two circular shadows scale with the square of the radius. If you measured their areas instead, this planet’s disk would span approximately ${fmt(r*r)} times Earth’s disk area.`,`Area ratio ≈ ${fmt(r,5)}² ≈ ${fmt(r*r)}`)
 }
 if(group==='Planet families'){
  const [,x,u,name,y,v,peer]=a.match(/^At ([\d,.]+) (.*?) per orbit for (.*?) and ([\d,.]+) (.*?) for (.*?), the shorter/)
  let first=inDays(x,u),second=inDays(y,v),factor=Math.max(first,second)/Math.min(first,second)
  return pair(n,'Orbital periods in Earth days',[name,first,fmt(first,4)+' d'],[peer,second,fmt(second,4)+' d'],['Use a common clock',`Convert both years to days using 24 hours per day and 365.25 days per Earth year. Dividing the longer interval by the shorter gives roughly ${fmt(factor)} short orbits per long one. Catalog rounding affects this estimate.`,`${fmt(Math.max(first,second),4)} d ÷ ${fmt(Math.min(first,second),4)} d ≈ ${fmt(factor)}`])
 }
 const [,x,u]=a.match(/([\d,.]+) ((?:Earth )?(?:hours|days|years))/)
 const days=inDays(x,u),f=365.25/days,part=days>365.25
 return dial(n,part?'One Earth year as a share of this orbit':'This orbit as a share of one Earth year',Math.min(f,1/f),fmt(Math.min(f,1/f)*100)+'%','of longer',['One orbit',fmt(days,4)+' Earth days',fmt(f)+' per year'],['Time one revolution',`The planet takes about ${fmt(days,4)} Earth days to complete its orbit. At this rate, an observer following the system for one Earth year would cover approximately ${fmt(f)} revolutions. A fraction means the planet still has part of its orbit left.`,`365.25 d ÷ ${fmt(days,4)} d ≈ ${fmt(f)}`])
}

function skyObjects(n){
 const {a,group,detail,tags}=n
 if(group==='Measuring starlight'&&a.startsWith('Keep the light output')){
  const [,m1,m2]=a.match(/magnitude of ([-\d.]+) would rise to about ([-\d.]+),/)
  return pair(n,'Light reaching the observer',['Magnitude '+m1,1,'100%'],['Magnitude '+m2,.25,'25%'],['Spread the same light farther','A sphere with double the radius has four times the surface area. A detector of fixed size catches one quarter as much starlight at that distance, assuming no additional light is lost in transit.','Relative flux = (1 ÷ 2)² = 0.25'])
 }
 if(group==='Measuring starlight'||tags[2]==='apparent brightness'){
  const [,left,x,right,y]=a.match(/(?:lists |magnitudes, )(.*?) (?:at magnitude|scores) ([-\d.]+) and (.*?) (?:at|scores) ([-\d.]+)\. /)
  let k=Math.min(+x,+y),lx=10**(.4*(k-x)),ly=10**(.4*(k-y))
  return pair(n,'Light received · brighter object = 100%',[left,lx,fmt(lx*100)+'%'],[right,ly,fmt(ly*100)+'%'],['Read a logarithmic scale',`The visual magnitudes differ by ${fmt(Math.abs(x-y))}. That implies the dimmer object delivers about ${fmt(Math.min(lx,ly)*100)}% as much light as the brighter one in this band. Distance also affects the comparison.`,`Faint / bright = 10^(−0.4 × ${fmt(Math.abs(x-y))})`])
 }
 if(group==='Stellar color'){
  const val=+(a.match(/(?:is |near )(-?[\d.]+?)(?:,|\. )/)[1])
  const t=(val+.5)/3
  const svg=seq(66,i=>bar(63+i*9,130,7,i<11?blue:i<21?white:i<42?'#f7d8ac':orange,30))+path(`M${63+t*594} 109v73`,green,5)+label(65,207,'−0.5',blue)+label(660,207,'+2.5',orange,25,'end')+label(360,90,'B−V  '+val,white,33,'middle')
  return figure(n,'Color index · schematic color scale',svg,'Compare two filters',`The mark gives this star’s index on a scale from −0.5 to +2.5. A lower value means a bluer measurement. The tints show the direction of change and do not reproduce the star’s exact appearance.`,`Blue magnitude − visual magnitude = ${val}`)
 }
 if(tags[2]==='spectroscopy'){
  const nm=+a.match(/near ([\d.]+) nanometers/)[1]
  const svg=path('M68 134H652',white)+label(65,178,'490 nm',blue)+label(650,178,'530 nm',orange,25,'end')+path('M214 105V153',blue,5)+label(214,88,'500 nm',blue,25,'middle')+path(`M${68+14.6*(nm-490)} 120v70`,orange,5)+label(360,222,nm+' nm observed',orange,27,'middle')
  return figure(n,'One spectral line before and after the shift',svg,'Read the displacement',`The line shifts by about ${fmt(Math.abs(nm-500))} nanometres toward ${nm<500?'shorter':'longer'} wavelengths. Dividing the signed shift by the emitted wavelength makes it independent of the unit used.`,`z ≈ (${nm} − 500) ÷ 500 ≈ ${fmt((nm-500)/500)}`)
 }
 if(tags[2]==='perspective'){
  const [,x,u,y,v]=a.match(/span ([\d.]+) (\w+) and ([\d.]+) (\w+)/)
  const size=(x,u)=>x*(u.startsWith('arcsec')?1/60:u.startsWith('deg')?60:1)
  const factor=size(y,v)/size(x,u),w=Math.min(245,80/factor)
  return figure(n,'Catalog axis ratio · orientation illustrative',`<ellipse cx="360" cy="142" rx="${w}" ry="${w*factor}" fill="#305957" stroke="${blue}" stroke-width="3"/>`+path(`M${360-w} 142h${2*w}M360 ${142-w*factor}v${2*w*factor}`,orange,3)+label(55,85,'1 : '+fmt(1/factor),green,28),'A projected shape',`The shorter dimension spans about ${fmt(factor*100)}% of the longer dimension. The oval shows the reported aspect ratio. It cannot establish the true depth along the line of sight.`,`Short / long ≈ ${fmt(size(y,v))}′ ÷ ${fmt(size(x,u))}′`)
 }
 let scale=(a+' '+detail).match(/(?:angular dimension of |angular scale of |listed scale of (?:.*? is about )?)([\d.]+) (arcseconds|arcminutes|degrees)/i)
 if(scale){
  const [,x,u]=scale,v=x*(u==='degrees'?60:u==='arcseconds'?1/60:1)
  return pair(n,'Angles on the sky · arcminutes',[n.title,v,fmt(v)+'′'],['Full Moon',30,'≈ 30′'],['Use a lunar ruler',`A typical full Moon covers half a degree, or 30 arcminutes. This object spans about ${fmt(v/30)} lunar widths on the sky. A much more distant object could look just as wide if its physical span were larger.`,`${fmt(v)}′ ÷ 30′ ≈ ${fmt(v/30)}`])
 }
 const sep=a.match(/([\d.]+)° apart/)
 if(sep){
  let angle=+sep[1]
  return pair(n,'Angular separation · degrees',['Between centers',angle,angle+'°'],['Full Moon',.5,'≈ 0.5°'],['Compare directions',`The gap between these sightlines amounts to roughly ${fmt(angle*2)} apparent Moon diameters. It measures the angle at the observer and cannot give a distance in light-years on its own.`,`${angle}° ÷ 0.5° ≈ ${fmt(angle*2)}`])
 }
 const match=(a+' '+detail).match(/([\d.]+)° (south|north) of the celestial equator|latitude ([\d.]+)° (south|north)|declination (-?[\d.]+)°/)
 const d=match[5]?+match[5]:(match[1]||match[3])*((match[2]||match[4])==='north'?1:-1)
 const t=d*Math.PI/180
 const svg=circle(163,143,88,'none',blue,2)+path('M75 143H251M163 55V231','#527773')+path(`M163 143l${88*Math.cos(t)} ${-88*Math.sin(t)}`,green,3)+icon(163+88*Math.cos(t),143-88*Math.sin(t),8,orange)+label(315,94,'Declination',blue,25)+label(315,150,Math.abs(d)+'° '+(d>=0?'north':'south'),white,35)+label(315,206,'Equator = 0°',green,24)
 return figure(n,'Celestial sphere · north at top',svg,'Where to look',`At geographic latitude ${Math.abs(d)}° ${d>=0?'north':'south'}, this direction can pass straight overhead. From the equator its highest point is about ${fmt(90-Math.abs(d),4)}° above a level horizon in ideal geometry.`,`At the equator · 90° − ${Math.abs(d)}° ≈ ${fmt(90-Math.abs(d),4)}°`)
}
const builds={exv:volcano,exm:geo,exh:weather,sxp:planet,sxh:skyObjects,sxs:skyObjects,pxe:element,pxm:mineral}
function build(n){
 if(!n?.a||!n.detail||n.local)return null
 try{
  const v=builds[n.id.slice(0,3)]?.(n)
  if(v&&!/NaN|undefined|Infinity/.test(v.svg+v.extra.text+v.extra.formula))return v
 }catch{}
 return null
}
export function sky(n,draw){
 const v=build(n)
 return v?draw(v.name,v.cap,v.svg,v.name+'. '+v.cap+'. '+v.extra.text):''
}
export function skyNote(n){return build(n)?.extra||null}
