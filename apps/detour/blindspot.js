const $=q=>document.querySelector(q),page=$('#page')
const svg=(art,label,h=245,id='art')=>`<svg id="${id}" viewBox="0 0 360 ${h}" role="img" aria-label="${label}">${art}</svg>`
const text=(x,y,s,cls='',a='middle')=>`<text x="${x}" y="${y}" class="${cls}" text-anchor="${a}">${s}</text>`
const path=(d,c,w=1,r='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${r}/>`
const dot=(x,y,r,c,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${a}/>`
const ring=(x,y,r,c,w=1)=>dot(x,y,r,'none',`stroke="${c}" stroke-width="${w}"`)
const button=(k,s,c='')=>`<button class="${c}" data-task="${k}">${s}</button>`
const head=(k,h,p)=>`<section><div class="over">${k}</div><h1>${h}</h1><p>${p}</p></section>`
const note=(t,p)=>`<div class="answer appear"><h2>${t}</h2><p>${p}</p></div>`
const pair=(a,b)=>'<div class="actions">'+a+b+'</div>'
const green='#beff9d',peach='#ffbf8e',blue='#8edaff',grid='#355956'
let scene='rain',branch='',angle=32,played=false,done=false,solved=false,pick='',context,osc,timer,frame,clock,tilt=65
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
function interrupt(){cancelAnimationFrame(frame);clearTimeout(timer);try{osc?.stop()}catch{}}
function start(name,html){
 interrupt();scene=name
 document.body.classList.toggle('space',['sky','orbits','end'].includes(name))
 let index={rain:0,siren:1,sky:1,orbits:2,end:2,map:2}[name]
 $('#nodes').innerHTML=[0,1,2].map(i=>`<i class="${i<=index?'on':''} ${i===index?'here':''}"></i>`).join('<b></b>')
 $('#nodes').setAttribute('aria-label','Stop '+(index+1)+' of 3')
 $('#refs').hidden=true;$('[data-task="refs"]').setAttribute('aria-expanded','false')
 page.innerHTML=html;window.scrollTo(0,0)
}
let rand=18
function random(){rand=(rand*16807)%2147483647;return rand/2147483647}
const stars=Array.from({length:115},()=>dot(Math.floor(random()*360),Math.floor(random()*250),random()*1.1+.2,'#bcd6ff',`opacity="${.16+random()*.7}"`)).join('')
const space=`<rect width="360" height="250" fill="#101a30"/>${stars}<defs><radialGradient id="sun" fx=".32" fy=".26"><stop stop-color="#fffadf"/><stop offset=".62" stop-color="#ffdc8c"/><stop offset="1" stop-color="#ee9250"/></radialGradient><radialGradient id="glow"><stop stop-color="#fed17e" stop-opacity=".5"/><stop offset="1" stop-color="#f8a256" stop-opacity="0"/></radialGradient></defs>`
const star=(x,y,r)=>dot(x,y,r*3.1,'url(#glow)')+dot(x,y,r,'url(#sun)')
function radar(){
 let field=`<rect width="360" height="250" fill="#0b2427"/><path d="M-5 72L43 64 59 44 108 39 136 10 126 -7H-5ZM-4 174L45 198 116 188 150 217 169 256H-4Z" fill="#153d3a" stroke="#25524a"/>`
 for(let i=0;i<8;i++)field+=ring(72,124,30+i*40,grid,.8)
 for(let i=0;i<20;i++)field+=path('M72 124l'+(340*Math.cos(i*Math.PI/10))+' '+(340*Math.sin(i*Math.PI/10)),grid,.75)
 field+='<g class="sweep"><path d="M72 124l304 -162 30 162Z" opacity=".095" fill="#9affe0"/>'+path('M72 124H430','#80d7ad',1)+'</g>'
 field+=path('M72 124H236',green,2,'stroke-dasharray="4 6"')+dot(72,124,18,'#143c36')+ring(72,124,15,green)+dot(72,124,5,green)+text(72,157,'RADAR','l')
 field+=text(15,24,'RADIAL SPEED','l','start')+`<text id="speed" x="14" y="49" class="num"></text>`
 field+=ring(236,124,84,'#659b91',1.3)+dot(236,124,39,'#2a645c')+ring(236,124,45,'#4e8d80')
 let rain=''
 for(let i=-3;i<=3;i++){
 const w=Math.sqrt(35*35-i*i*81)
 rain+=path('M'+(236-w)+' '+(124+i*9)+'h'+w*2,'#98efe9',2.4,`class="drop" style="animation-delay:${-Math.abs(i*.19)}s"`)
 }
 field+='<g id="dial">'+rain+path('M236 124H316',peach,4)+path('M300 112L316 124L300 136',peach,4)+dot(320,124,14,'#291d18')+dot(320,124,10,peach)+dot(236,124,5,'#fff')+'</g>'
 return svg(field+text(16,231,'TOP VIEW','l','start')+text(342,231,'RAIN  ·  90 km/h','','end'),'Weather radar to the left of a moving rain shower. Drag the orange handle or use the slider.',248,'aim')
}
function intro(){
 start('rain',head('Weather  /  The blind spot','Can you make fast rain look still?','The rain is moving at <strong>90 km/h</strong>. Change its direction until the radar reads <strong>zero</strong>.')+'<div class="stage">'+radar()+'<div class="controls"><div class="row"><label for="slider">Drag to steer the rain</label><output id="deg"></output></div><input id="slider" type="range" min="0" max="180" step="1" value="'+angle+'"></div></div><div id="result" aria-live="polite"></div><div id="hint"></div>')
 const el=$('#aim')
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);rotate(e)}
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))rotate(e)}
 function rotate(e){let r=el.getBoundingClientRect(),x=(e.clientX-r.left)*360/r.width-236,y=(e.clientY-r.top)*248/r.height-124
 if(Math.hypot(x,y)>12)setAngle(Math.round(Math.atan2(Math.abs(y),x)*180/Math.PI),true)}
 $('#slider').oninput=e=>setAngle(+e.target.value,false);document.querySelector("input").onpointerup=e=>{if(Math.abs(+e.target.value-90)<=2)setAngle(90,false)};setAngle(angle,false)
}
function setAngle(v,snap){
 angle=snap&&Math.abs(v-90)<=4?90:v
 $('#slider').value=angle;$('#dial').setAttribute('transform','rotate('+-angle+' 236 124)')
 const speed=Math.round(90*Math.cos(angle*Math.PI/180))
 $('#speed').textContent=(speed>0?'+':'')+speed+' km/h';$('#deg').textContent=angle+'°'
 if(speed===0)solved=true
 if(solved){
 $('#hint').innerHTML=''
 if(!$('#result').innerHTML)$('#result').innerHTML=note('You found the blind spot.','At 90°, the rain crosses the beam. At that instant it’s getting neither closer nor farther away. Radar still sees the rain, but its radial speed is zero.')+'<div class="over">Which clue would you follow?</div>'+fork()
 }else if(!$('#hint').textContent)$('#hint').innerHTML='<div class="row"><span class="muted">Positive means moving away.</span>'+button('hint','A clue','flat')+'</div>'
}
const fork=()=>pair(button('siren',svg(path('M2 14h6m4 -6v12m5 -17v22m5 -20v18m5 -14v10m5 -6h6',green,2.5),'Sound wave',26).replace('360 26','40 26')+'Hear it<small>Can you predict how a siren will change?</small>','fork'),button('sky',svg(dot(20,14,7,peach)+path('M3 16Q20 -1 37 9Q29 24 3 16Z',peach,1.4),'Star',26).replace('360 26','40 26')+'See it<small>Can you tell which star is coming closer?</small>','fork'))
function middle(k){
 branch=k;pick='';played=false
 if(k==='siren'){
 start(k,head('Sound  /  The flyby','The driver holds one steady note.','You’re standing by the road. Listen or watch the wave spacing. What happens to the pitch as the car passes you?')+'<div class="stage">'+svg('<defs><clipPath id="window"><rect width="360" height="240"/></clipPath></defs><rect width="360" height="240" fill="#0c2529"/><rect width="360" height="62" y="74" fill="#203c40"/>'+path('M0 105H360','#98b6ac',2,'stroke-dasharray="12 12"')+'<g id="waves"></g>'+dot(180,161,10,green)+ring(180,161,16,green)+text(180,193,'YOU','l')+text(180,28,'CONSTANT SOURCE PITCH','l'),'Car moving from left to right past you',218)+'</div>'+button('play','Play the flyby','primary')+pair(button('up','Pitch rises'),button('down','Pitch drops'))+'<div id="result" aria-live="polite"></div>')
 car(.32)
 }else{
 start(k,head('Starlight  /  The missing color','Which star is moving toward you?','The white tick marks a line measured in a lab. Both stars contain that same element. Look for its dark line.')+'<div class="stage">'+svg(space+'<defs><linearGradient id="spec"><stop stop-color="#614cce"/><stop offset=".24" stop-color="#449fff"/><stop offset=".41" stop-color="#73ebc2"/><stop offset=".64" stop-color="#f7e468"/><stop offset="1" stop-color="#ff674e"/></linearGradient></defs>'+text(107,33,'BLUE','l','start')+text(335,33,'RED','l','end')+[0,1].map((j)=>{let y=73+j*95;return star(54,y,20)+text(54,y+41,j?'B':'A')+`<rect x="106" y="${y-18}" width="228" height="36" rx="4" fill="url(#spec)"/>`+path('M220 '+(y-28)+'v10m0 36v10','#fff',3)+path('M'+(j?182:258)+' '+(y-17)+'v34','#0a1125',7)}).join('')+text(220,218,'Shifts exaggerated','l'),'A has shifted toward red. B has shifted toward blue.',236)+'</div>'+pair(button('A','Star A'),button('B','Star B'))+'<div id="result" aria-live="polite"></div>')
 }
}
function car(t){
 let x=-21+t*402,s=''
 for(let i=0;i<29;i++){let b=i/28;if(b<t)s+=ring(-21+b*402,105,(t-b)*1140,'#83decd',1.5)}
 $('#waves').innerHTML=s+`<g transform="translate(${x-23} 91)"><rect width="46" height="28" rx="8" fill="#fcb681"/><rect x="9" y="3" width="25" height="22" rx="5" fill="#182f39"/><rect x="14" y="1" width="12" height="26" rx="3" fill="#eb8363"/><path d="M42 6v4m0 9v4" stroke="white" stroke-width="4"/></g>`
}
async function play(){
 interrupt()
 const t0=performance.now();let t=0
 try{
 context=context||new AudioContext();await context.resume()
 const g=context.createGain();osc=context.createOscillator();osc.connect(g);g.connect(context.destination)
 const now=context.currentTime;g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.034,now+.12);g.gain.setValueAtTime(.034,now+2.35);g.gain.linearRampToValueAtTime(0,now+2.65)
 for(let i=0;i<=100;i++){const x=(i/100-.5)*402;osc.frequency.linearRampToValueAtTime(505/(1+402/1140*x/Math.hypot(x,56)),now+2.65*i/100)}
 osc.start();osc.stop(now+2.67)
 }catch{}
 if(scene!=='siren')return
 $('[data-task="play"]').textContent='Play again'
 const loop=()=>{t=Math.min(1,(performance.now()-t0)/2650);if(scene!=='siren')return;car(motion?t:t<.5?.32:.68);if(t<1)frame=requestAnimationFrame(loop)}
 loop()
}
function answer(k){
 if(!['siren','sky'].includes(scene))return
 const sound=scene==='siren',right=k===(sound?'down':'B')
 document.querySelectorAll('.actions button').forEach(b=>b.classList.toggle('selected',b.dataset.task===k))
 $('#result').innerHTML=note(right?'Exactly.':sound?'The pitch drops.':'It’s star B.',sound?'Ahead of the car the wave crests bunch up. Behind it they spread out. The driver hears one pitch, while you hear the change.':'B’s line has shifted toward blue. Its light waves arrive closer together. A’s line has shifted toward red, the signature of motion away from you in this model.')+button('orbits','Find the hidden planet','primary')
 $('#result').scrollIntoView({block:'nearest',behavior:motion?'smooth':'instant'})
}
function orbit(x,y,flat,t,mark){
 const h=flat?0:56
 return `<ellipse cx="${x}" cy="${y}" rx="56" ry="${h}" fill="none" stroke="#90a5bc" stroke-dasharray="3 4"/>`+(flat?path('M'+(x-56)+' '+y+'h112','#a1b6cf',1.4,'stroke-dasharray="3 5"'):'')+ring(x,y,2,'#d7dcfd')+star(x-Math.cos(t)*12,y-(flat?0:Math.sin(t)*12),15)+dot(x+56*Math.cos(t),y+h*Math.sin(t),8,blue,'stroke="#a6e4ff" stroke-width="1"')+text(x,198,mark)
}
function orbits(){
 start('orbits',head('Astronomy  /  The blind spot returns','Which planet escapes detection?','Both planets tug on their stars. You can only measure motion toward or away from you using starlight. You’re looking straight at the screen.')+'<div class="stage">'+svg(space+text(180,26,'YOUR VIEW FROM EARTH','l')+'<g id="pair"></g>'+text(180,226,'Orbits and stellar wobbles exaggerated','l'),'A is a circular orbit seen face-on. B is a circular orbit viewed edge-on.',242)+'</div>'+pair(button('face','A · Face-on'),button('edge','B · Edge-on'))+'<div id="result" aria-live="polite"></div>')
 const loop=t=>{if(scene!=='orbits')return;let a=motion?t/960:.43
 $('#pair').innerHTML=orbit(92,109,false,a,'A')+orbit(268,109,true,a,'B')
 if(motion)frame=requestAnimationFrame(loop)}
 loop(465)
}
function resolve(k){
 lastChoice=k;const ok=k==='face';done=true
 document.querySelectorAll('.actions button').forEach(b=>b.classList.toggle('selected',b.dataset.task===k))
 $('#result').innerHTML=note(ok?'You found the hidden planet.':'A is the one you’d miss.','Think back to the rain. In A the star moves sideways across your view. Its radial velocity from this orbit stays at zero. In B it moves toward you and away again, shifting its spectrum.')+button('end','See the whole connection','primary')
 $('#result').scrollIntoView({block:'nearest',behavior:motion?'smooth':'instant'})
}
function finish(){
 start('end',head('Your discovery','A planet can hide in plain sight.','A detector only tells you about the motion it can measure.')+'<div class="stage">'+svg(space+path('M57 53Q107 53 130 118T270 180','#98abcc',1.6,'stroke-dasharray="3 5"')+ring(56,52,29,green)+ring(56,52,18,green)+dot(56,52,5,green)+text(100,48,'Rain','','start')+text(100,66,'Moving across the beam','l','start')+ring(130,123,24,blue)+path('M115 123h6l6 -11 5 19 6 -8h7',blue,2)+text(172,121,branch==='sky'?'Starlight':'A siren','','start')+text(172,139,'Waves shift','l','start')+star(275,192,15)+ring(275,192,32,peach)+dot(307,192,5,blue)+text(212,191,'Hidden planet','','end')+text(212,210,'Sideways again','l','end'),'Your three discoveries connected',244)+'</div>'+note('One idea, three places.','You used radial velocity to link rain to an orbit. Astronomers can also look for the star’s tiny sideways wobble against distant stars. That method is called astrometry.')+button('atlas','Explore the star in Detour','primary')+button(branch==='sky'?'siren':'sky',branch==='sky'?'Take the sound detour':'Take the starlight detour','flat'))
}
let previous='',lastChoice=''
function map(){
 if(scene==='map'){back();return}
 previous=scene
 start('map',head('My trail','The blind spot','One question connects three places. Explore either fork, or jump straight to the last puzzle.')+button('rain','Weather radar'+(solved?' · solved':'')+'<small>Make moving rain read zero.</small>')+fork()+'<section>'+button('orbits','The hidden planet'+(done?' · explored':'')+'<small>Which orbit would the telescope miss?</small>')+'</section>'+button('back','Resume','primary'))
}
function back(){if(previous==='rain')intro();else if(previous==='orbits'){orbits();if(lastChoice)resolve(lastChoice)}else if(previous==='end')finish();else{let p=pick;middle(previous);if(p)answer(p)}}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const k=b.dataset.task
 if(k==='atlas'){if(parent!==window)parent.postMessage('s2',location.origin);else location.href='./#s2'}else if(k==='reset'){angle=32;solved=done=false;branch=pick=lastChoice='';intro()}
 else if(k==='hint')$('#hint').innerHTML=note('Watch the gap.','Which direction keeps the rain from getting any nearer to the radar at this instant? Try turning the motion across the dotted line.')
 else if(k==='map')map()
 else if(k==='back')back()
 else if(k==='rain')intro()
 else if(k==='sky'||k==='siren')middle(k)
 else if(k==='play')play()
 else if(['up','down','A','B'].includes(k)){pick=k;answer(k)}
 else if(k==='orbits'){lastChoice='';orbits()}
 else if(k==='face'||k==='edge')resolve(k)
 else if(k==='end')finish()
 else if(k==='refs'){
 let d=$('#refs');d.hidden=!d.hidden;b.setAttribute('aria-expanded',!d.hidden)
 d.innerHTML='<p>Detour field test · The diagrams are simplified models. Radar velocity here is 90 × cos(θ) km/h. The sound is a simulated steady tone. Both orbits are circular and seen from far away.</p>'+[
 ['National Weather Service · Radial velocity','https://www.weather.gov/media/tbw/workouts/2022jan25_ww_radarSatellite.pdf#page=21'],
 ['NASA · The Doppler effect','https://science.nasa.gov/universe/exoplanets/whats-out-there-the-exoplanet-sky-so-far/'],
 ['NASA · Finding exoplanets','https://science.nasa.gov/solar-system/skywatching/night-sky-network/may2025-night-sky-notes/']].map(([label,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`).join('')
 if(!d.hidden)d.scrollIntoView({block:'nearest'})
 }
})
intro()
