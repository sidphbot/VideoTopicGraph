import {birds} from './bird-index.mjs'
import {photos,sample,miniature} from './portraits.mjs'
import {xml} from './visuals.mjs'
const seed={s1:'Moon',s2:'Doppler spectroscopy',s3:'Stellar classification',s6:'Transit (astronomy)',p0:'Diffraction',p1:'Doppler effect',p2:'Double-slit experiment',p3:'Doppler effect',p4:'Radial velocity',p5:'Bass (sound)',p6:'Superposition principle',p7:'Photon',p8:'Wavelength',p9:'Fraunhofer diffraction',e0:'Weather radar',e1:'Paleomagnetism',e2:'Lightning',e3:'Geomagnetic reversal',e4:'Seafloor spreading',e5:'Thunder',e6:'Weather radar',e7:'Lightning',e8:'Rayleigh scattering',e9:'Virga',b0:'Cocktail party effect',b1:'Face perception',b2:'Bone conduction',b3:'Middle ear',b4:'Attention',b5:'Recognition memory',b6:'Hair cell',b7:'Cochlea',b8:'Vestibular system',b9:'Circadian rhythm',f0:'Menthol',f1:'Onion',f2:'Olfaction',f3:'Capsaicin',f4:'Taste bud',f5:'Olfactory receptor',f6:'Taste',f7:'Umami',f8:'Chemesthesis',f9:'Potato chip',n0:'Octopus',n1:'Passerine',n2:'Heliotropism',n3:'Structural coloration',n4:'Aposematism',n5:'Circadian rhythm',n6:'Common sunflower',n7:'Animal echolocation',n8:'Cephalopod',n9:'Caribbean reef squid',h0:'White Sands National Park',h1:'Rosetta Stone',h2:'Celestial navigation',h3:'Radiocarbon dating',h4:'Luminescence dating',h5:'Egyptian hieroglyphs',h6:'Coptic alphabet',h7:'Dead reckoning',h8:'Latitude sailing',h9:'Depth sounding',c0:'Face detection',c1:"Dijkstra's algorithm",c3:'Road network',c7:'Object detection',a1:'Timbre',a3:'Color vision',a4:'Timbre',a5:'Loudness',a9:'Spectrogram',r0:'Magnus effect',r1:'Birthday problem',r2:'Monty Hall problem',r3:'Dice',r4:'Drag (physics)',r5:'Lift (force)',r6:'Football (ball)',r7:'Handshake problem',g0:'River transport',g1:'International Date Line',g2:'Mercator projection',g3:'Longitude',g5:'Prime meridian (Greenwich)',g6:'International Date Line',g7:'Equal-area projection',g8:'Rhumb line',g9:'Rail transport',m0:'Airline ticket',m2:'Decoy effect',m4:'Comparative advantage',m5:'Division of labour',m8:'Bus stop',cmlstep:'Gradient descent',cmlsigmoid:'Sigmoid function',cmlrelu:'Rectifier (neural networks)',cmloverfit:'Overfitting',awhowwoodcut:'Woodcut',awhowgraphite:'Graphite',awhowscreenprint:'Screen printing',awhowetching:'Etching',awhowink:'Ink',awhowlitho:'Lithography',awhowpastel:'Pastel',awhowwatercolour:'Watercolor painting',awhowcharcoal:'Charcoal'}
export function subject(n){
 if(!n?.a||n.local||photos[n.id])return ''
 const {id,title,source}=n
 if(seed[id])return seed[id]
 if(/^nla/.test(id))return source.match(/BirdLife table, ([^,]+),/)?.[1]||''
 if(/^(?:nlp|blp)/.test(id))return source.match(/· ([^,·]+), MSW93 table/)?.[1]||''
 if(/^pxel/.test(id))return n.tags[2]
 if(/^sxhip/.test(id))return title.split(' · ')[0]
 if(/^(?:pxm|exv|exm|exh|sxsky|sxpl|gwun|hwun|flf|hwfly)/.test(id))return title
 if(/^hwcity/.test(id))return title.replace(/ in words$/,'')
 if(/^blg/.test(id))return title.split(' · ')[0]+' language'
 if(/^(?:gwland|hwname)/.test(id))return n.tags[0]
 if(/^(?:fll|bll)/.test(id))return title.match(/“([^”]+)”/)?.[1]||''
 return ''
}
const plain=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim()
export function license(info){
 if(!info||!/^https:\/\/(?:upload\.wikimedia\.org\/wikipedia\/commons\/|thumb\.wikimedia\.org\/)/.test(info.thumburl||''))return
 const m=info.extmetadata||{},v=k=>plain(m[k]?.value)
 const name=v('LicenseShortName'),cc=name.match(/^CC (BY|BY-SA) (1\.0|2\.0|2\.5|3\.0|4\.0)$/i)
 if(!cc&&!/^(CC0( 1\.0)?|Public domain)$/i.test(name))return
 if(/^(true|1|yes)$/i.test(v('NonFree'))||v('Restrictions')||v('LicenseUrl')&&/(?:-nc|-nd|sampling|gfdl)/i.test(v('LicenseUrl')))return
 let author=v('Attribution')||v('Artist')
 if(cc&&(!author||/unknown|anonymous|see above/i.test(author)))return
 if(author.length>550)return
 const url=cc?'https://creativecommons.org/licenses/'+cc[1].toLowerCase()+'/'+cc[2]+'/':/cc0/i.test(name)?'https://creativecommons.org/publicdomain/zero/1.0/':'https://creativecommons.org/publicdomain/mark/1.0/'
 const declared=v('LicenseUrl').replace(/^http:/,'https:').replace(/^\/\//,'https://')
 if(cc&&declared&&declared.replace(/\/$/,'')!==url.slice(0,-1))return
 return {name,url,author:author||'Wikimedia Commons',src:info.thumburl}
}
class NoMatch extends Error {}
const limit=2600000
async function get(url,signal){
 const r=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'})
 if(!r.ok||Number(r.headers.get('content-length'))>limit)throw Error('Unavailable')
 return r
}
async function query(site,params,signal){
 const url='https://'+site+'/w/api.php?'+new URLSearchParams({action:'query',origin:'*',format:'json',formatversion:2,...params})
 const data=await (await get(url,signal)).json()
 if(data.query?.pages?.length!==1)throw new NoMatch('The image index did not return one record.'+(data.error?' ('+data.error.code+')':''))
 return data.query.pages[0]
}
export async function resolve(n,signal,illustration=false){
 let label=subject(n),item
 if(!label||/[|\u0000-\u001f]/.test(label))return
 if(illustration){
 const bird=birds[n.id]
 if(!bird)return
 item={name:'CC BY 4.0',url:'https://creativecommons.org/licenses/by/4.0/',author:'Bird Album (birdalbum.com) / huashu-bird-sticker',src:'https://cdn.jsdelivr.net/gh/alchaincyf/huashu-bird-sticker@main/stickers/'+bird[0],page:'https://birdalbum.com/birds/'+bird[1],label:n.title+' · AI illustration, may contain errors',bird:true}
 }else{
 const p=await query('en.wikipedia.org',{titles:label,prop:'pageimages|pageprops',piprop:'name',pilicense:'free',redirects:1},signal)
 if(!p?.pageimage||p.ns!==0||p.missing||p.pageprops?.disambiguation!==undefined)throw new NoMatch('No unambiguous lead image was found for '+label+'.')
 const filename=p.pageimage
 if(!/\.(jpe?g|png|webp|svg)$/i.test(filename)||/[|]/.test(filename))throw new NoMatch('The lead image is in an unsupported format.')
 const f=await query('commons.wikimedia.org',{titles:'File:'+filename,prop:'imageinfo',iiprop:'url|extmetadata|mime',iiurlwidth:500,iiextmetadatalanguage:'en'},signal)
 if(!f||f.ns!==6||f.missing||f.title?.replaceAll('_',' ')!==('File:'+filename).replaceAll('_',' '))throw new NoMatch('No matching Commons file record.')
 const m=license(f.imageinfo?.[0])
 if(!m)throw new NoMatch('Could not confirm an eligible license and credit for '+filename+'.')
 item={...m,page:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(filename.replaceAll(' ','_')),label:p.title+' · '+filename.replaceAll('_',' ')}
 }
 const blob=await (await get(item.src,signal)).blob()
 if(!blob.size||blob.size>limit||!['image/png','image/jpeg','image/webp'].includes(blob.type))return
 if(typeof createImageBitmap==='function'){
 const bitmap=await createImageBitmap(blob)
 const good=bitmap.width>=120&&bitmap.height>=70&&bitmap.width*bitmap.height<12000000
 bitmap.close();if(!good)return
 }
 return {...item,blob}
}
const cache=new Map()
let request=null
function release(id){
 const v=cache.get(id);if(v)URL.revokeObjectURL(v.href)
 cache.delete(id)
}
function keep(id,img){
 if(!img?.blob)return
 release(id)
 if(cache.size>=54)release(cache.keys().next().value)
 cache.set(id,{...img,href:URL.createObjectURL(img.blob)})
}
function mini(el,item){
 if(!el?.isConnected||!item?.href)return
 const panel=el.closest('.mapPanel');if(panel){const img=new Image();img.src=item.href;img.addEventListener('load',()=>{if(panel.isConnected)sample(img,panel)},{once:true})}
 el.textContent=''
 el.style.backgroundImage='url("'+item.href+'")'
 el.style.backgroundPosition='center';el.style.backgroundSize=item.bird?'contain':'cover'
 if(item.bird)el.style.backgroundColor='#eff4e5'
 el.title=item.label+' · '+item.author+' · '+item.name
}
export function updateMinis(lib,store){
 for(let el of document.querySelectorAll('.mini[data-preview]')){
 let n=lib[+el.dataset.preview];if(!n||n.local||el.hasAttribute('data-loaded'))continue
 el.dataset.loaded='1'
 if(cache.has(n.id)){mini(el,cache.get(n.id));continue}
 if(!saved.has(n.id))continue
 store('photo:'+n.id).then(img=>{if(img?.blob&&el.isConnected){if(!cache.has(n.id))keep(n.id,img);mini(el,cache.get(n.id))}}).catch(()=>{})
 }
}
let saved=new Set()
try{saved=new Set(JSON.parse(localStorage.getItem('detour.imageIDs')||'[]'))}catch{}
function remember(){try{localStorage.setItem('detour.imageIDs',JSON.stringify([...saved]))}catch{}}
export async function mountImage(n,lib,store,online,auto,child){
 request?.abort()
 const slot=document.getElementById('imageSlot')
 if(!slot||!n||n.local||!subject(n))return
 const panel=slot.closest('.activePanel'),figure=panel.querySelector('.visual')
 const valid=()=>slot.isConnected
 const key='photo:'+n.id
 const buttons=()=>`<button type="button" class="smallBtn" data-pic="commons">Load open image</button>${birds[n.id]?'<button type="button" class="smallBtn" data-pic="bird">Bird illustration · AI</button>':''}`
 function base(message=''){
 figure.hidden=false
 panel.style.setProperty('--tone',panel.dataset.base)
 slot.innerHTML=child?'':`<div class="wrap">${buttons()}</div><small>${xml(message||('Looks up '+subject(n)+' on Wikimedia'+(birds[n.id]?' or Bird Album via jsDelivr':'')+'.'))}</small>`
 }
 function show(img){
 if(!valid())return
 if(!img){base();return}
 figure.hidden=true
 slot.innerHTML=`<figure class="licensed"><img class="pic" src="${img.href}" alt="${xml(img.label)}"><figcaption>${xml(img.label)} · <a href="${xml(img.page)}" target="_blank" rel="noopener noreferrer">${xml(img.author)} ↗</a> · <a href="${xml(img.url)}" target="_blank" rel="noopener noreferrer">${xml(img.name)}</a></figcaption></figure><div class="wrap"><button class="smallBtn" data-pic="graph">Show diagram</button><button class="smallBtn" data-pic="remove">Remove image</button></div>`
 const pic=slot.querySelector('img')
 if(img.bird)pic.style.background='#f3f5e9'
 pic.addEventListener('error',()=>{if(valid())base('Image could not be displayed.')},{once:true})
 sample(pic,panel)
 for(let el of document.querySelectorAll('.mini[data-preview]'))if(lib[+el.dataset.preview]?.id===n.id)mini(el,img)
 }
 if(child)return
 const cached=cache.get(n.id)
 if(cached)show(cached)
 else if(saved.has(n.id)){
 try{const img=await store(key);if(!valid())return;if(img)keep(n.id,img);show(cache.get(n.id))}catch{base()}
 }else base()
 async function acquire(bird){
 if(!online()){base('Downloads are paused or Wi-Fi is unavailable.');return}
 if(!valid())return
 const ctl=new AbortController();request=ctl
 const timer=setTimeout(()=>ctl.abort(),12500)
 slot.innerHTML='<small role="status">Checking image and license…</small>'
 try{
 const item=await resolve(n,ctl.signal,bird)
 if(!valid())return
 if(!online()){base('Downloads are paused.');return}
 if(!item){base('No matching image with a supported license. The diagram is available.');return}
 keep(n.id,item)
 try{await store(key,item);saved.add(n.id);remember()}catch{}
 show(cache.get(n.id))
 }catch(error){if(valid())base(error instanceof NoMatch?error.message:'Image unavailable. The diagram works offline.')}finally{clearTimeout(timer)}
 }
 slot.onclick=async e=>{
 const b=e.target.closest('button[data-pic]');if(!b)return
 if(b.dataset.pic==='graph'){figure.hidden=!figure.hidden;b.textContent=figure.hidden?'Show diagram':'Hide diagram';return}
 if(b.dataset.pic==='remove'){
 await store(key,null);release(n.id);saved.delete(n.id);remember()
 panel.style.setProperty('--tone',panel.dataset.base)
 base();for(let el of document.querySelectorAll('.mini[data-preview]'))if(lib[+el.dataset.preview]?.id===n.id)el.outerHTML=miniature(n,lib)
 return
 }
 acquire(b.dataset.pic==='bird')
 }
 if(auto&&!saved.has(n.id)&&!cache.has(n.id)&&valid()&&online())acquire(false)
}
