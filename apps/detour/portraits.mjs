export const photos={
 "s4": {
  "file": "photo-rover.png",
  "credit": "NASA/JPL-Caltech",
  "alt": "Martian terrain seen by Curiosity’s mast camera.",
  "page": "https://www.jpl.nasa.gov/news/new-online-exploring-tools-bring-nasas-journey-to-mars-to-new-generation/"
 },
 "s7": {
  "file": "photo-phase.png",
  "credit": "NASA/Bill Dunford",
  "alt": "How the Moon appears from Earth at different points in its orbit.",
  "page": "https://science.nasa.gov/resource/phases-of-the-moon-2/"
 },
 "s9": {
  "file": "photo-sun.png",
  "credit": "NASA, Expedition 15",
  "alt": "The setting Sun and colored atmospheric layers viewed from the space station.",
  "page": "https://science.nasa.gov/resource/the-skys-the-limit/"
 },
 "g4": {
  "file": "photo-earth2.png",
  "credit": "NASA Johnson Space Center, Apollo 17",
  "alt": "Africa, the Arabian Peninsula and Antarctica on the sunlit globe.",
  "page": "https://science.nasa.gov/resource/the-blue-marble/"
 },
 "exh-katrina-2005": {
  "file": "photo-aerial.jpg",
  "credit": "USGS / MODIS",
  "alt": "Hurricane Katrina over the Gulf Coast on August 29, 2005.",
  "page": "https://www.usgs.gov/media/images/hurricane-katrina-august-29-2005"
 },
 "s0": {
  "file": "mars.png",
  "credit": "NASA/JPL-Caltech/MSSS/Texas A&M Univ.",
  "alt": "A blue haze around the setting Sun over Gale Crater on Mars.",
  "page": "https://science.nasa.gov/resource/sunset-in-mars-gale-crater/"
 },
 "s5": {
  "file": "mars.png",
  "credit": "NASA/JPL-Caltech/MSSS/Texas A&M Univ.",
  "alt": "A blue haze around the setting Sun over Gale Crater on Mars.",
  "page": "https://science.nasa.gov/resource/sunset-in-mars-gale-crater/"
 },
 "a7": {
  "file": "mars.png",
  "credit": "NASA/JPL-Caltech/MSSS/Texas A&M Univ.",
  "alt": "A blue haze around the setting Sun over Gale Crater on Mars.",
  "page": "https://science.nasa.gov/resource/sunset-in-mars-gale-crater/"
 },
 "s8": {
  "file": "earth.png",
  "credit": "NASA/Bill Anders",
  "alt": "Earth seen above the lunar horizon from Apollo 8.",
  "page": "https://science.nasa.gov/resource/apollo-8s-iconic-earthrise/"
 }
}
const symbols={
 s:'🌄 🌔 ✨ 🌈 📷 🌆 🌑 🌓 🌏 🌇',p:'📣 🚨 〽 ∿ ↗ 🔊 ≋ 💡 λ ⋮',b:'💬 👥 🎙 👂 ◎ 💭 🌀 🎵 ⚖ ⏰',n:'🐙 🐦 🌻 🪲 🐸 🌿 ☀ 🦇 🦑 🦑',c:'👤 🧭 🖼 ⤴ 🗺 🚗 ◉ ≥ ⚖ 🗂',f:'🌿 🧅 🍬 🌶 👅 👃 👄 🍄 🫧 🥔',a:'🎭 🎷 ◧ 🌈 🎻 🔊 🎼 📷 🎨 🎙',h:'👣 🪨 ⛵ 🕰 ⌛ 🦁 ✍ 🧭 🏝 ⚓',g:'🏞 📅 🌐 ◍ 🌍 ⊕ 〰 🗺 ↗ 🚂',e:'🌧 🧲 ⚡ ⇄ 🌊 💥 📡 ⛈ ☀ 🌦',r:'⚽ 🎂 🚪 🎲 ↝ ↗ 🏐 🤝 ½ 🔴',m:'✈ ⌚ 🥤 ⏳ ⚖ ⚙ ☷ ≈ 🚏 🛫'}
const tones={s:'#283967',p:'#384478',e:'#17525e',b:'#544172',c:'#114c59',g:'#15574f',n:'#20523b',f:'#753e2c',a:'#733f56',r:'#614327',m:'#42503c',h:'#674531'}
export const tone=id=>tones[id[0]]||'#165149'
export function miniature(n,lib){
 const k=n?.id
 if(!n||n.local)return ''
 const i=lib.indexOf(n),photo=photos[k],symbol=k.length===2&&symbols[k[0]]?.split(' ')[+k[1]]
 const data=`class="mini" aria-hidden="true" data-preview="${i}"`
 if(photo)return `<i ${data} style="background:#122c32 url('${photo.file}') center / cover"></i>`
 if(symbol)return `<i ${data} style="background:linear-gradient(145deg,${tone(k)},#102b30)">${symbol}</i>`
 if(i<0||i>11999)return ''
 const offset=i%300
 return `<i ${data} style="background-color:${tone(k)};background-image:url(tiles-${Math.floor(i/300)}.webp),url(${k[0]}.webp);background-size:1500% 2000%,cover;background-position:${100*(offset%15)/14}% ${100*Math.floor(offset/15)/19}%,center"></i>`
}
// Quantize local, same-origin pixels to find the most common color family.
export function sample(img,panel){
 const read=()=>{
 if(!panel?.isConnected||!img.naturalWidth)return
 try{
 const c=document.createElement('canvas');c.width=c.height=32
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,32,32)
 const data=ctx.getImageData(0,0,32,32).data,groups=new Map()
 for(let i=0;i<data.length;i+=4){
 const [r,g,b,a]=data.subarray(i,i+4)
 if(a<132||Math.max(r,g,b)<20||Math.min(r,g,b)>240)continue
 const key=(r>>5)*64+(g>>5)*8+(b>>5),v=groups.get(key)||[0,0,0,0]
 v[0]++;v[1]+=r;v[2]+=g;v[3]+=b;groups.set(key,v)
 }
 let best=[...groups.values()].sort((a,b)=>b[0]-a[0])[0]
 if(best)panel.style.setProperty('--tone','rgb('+best.slice(1).map(x=>Math.round(x/best[0])).join(',')+')')
 }catch{}
 }
 if(img.complete)read();else img.addEventListener('load',read,{once:true})
}
