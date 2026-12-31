import { cards, feed, topics, tours, neighbor, route, search, surprise } from './graph.mjs'
import { videos } from './assets.mjs'
import { icon } from './icons.mjs'

const $ = selector => document.querySelector(selector)
const main = $('#app'), modal = $('dialog'), sheet = $('#sheet')
const mobile = matchMedia('(max-width: 760px) and (orientation: portrait), (max-width: 600px)')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const sections = {discover:'Discover', explore:'Explore', trail:'My trail', saved:'Saved'}
const symbols = {History:'history', Machines:'machine', Puzzles:'puzzle', Physics:'motion', 'Spot the clue':'eye'}
const read = key => {
  try {
    const ids = JSON.parse(localStorage.getItem('detour.'+key))
    if (Array.isArray(ids)) return ids.filter(id=>cards.has(id))
  } catch { /* The in-memory trail also works with storage disabled. */ }
  return []
}
const persist = (key, value) => {
  try { localStorage.setItem('detour.'+key,JSON.stringify(value)) } catch {}
}
const trail = read('trail'), saved = new Set(read('saved'))
let current, clip, topic='', term='', muted=false, started=false, toastTimer
const clock = seconds => Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
const href = (id, tour) => '#discover/'+id+(tour?'/'+tour:'')
const title = d => d.title.replace('Mary Celeste','<em>Mary Celeste</em>')
const actions = (action, symbol, label, cls='', size=21) =>
  `<button type="button" class="${cls}" data-do="${action}" aria-label="${label}" title="${label}">${icon(symbol,size)}</button>`
const saveButton = id => `<button data-do="save" class="save round" aria-pressed="${saved.has(id)}"
  aria-label="${saved.has(id)?'Remove from saved':'Save discovery'}">${icon('saved',22)}</button>`
const cover = (d, lazy=true) => {
  if (d.id !== 'mary' && !videos.has(d.id)) return `<span class="placeholder">${icon(symbols[d.topic],48)}</span>`
  const src = d.id==='mary' ? './mary.webp' : './media/'+d.id+'.webp'
  return `<img alt="" src="${src}" ${lazy?'loading="lazy"':'fetchpriority="high"'}>`
}
const meta = d => `<span class="meta">${d.topic}<i></i>${clock(d.seconds)}</span>`
const badge = d => `<span class="badge">${icon(symbols[d.topic],17)}${d.label}</span>`
function notify(text) {
  $('#toast').textContent = text
  $('#toast').classList.add('visible')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(()=>$('#toast').classList.remove('visible'),1900)
}

function nextQuestions(d) {
  const group = tours[current.tour]
  const next = group?.ids[group.ids.indexOf(d.id)+1]
  return `<section class="branches" aria-label="Rabbit holes">
    <h2>${icon('tree',22)}Rabbit holes</h2>
    <div class="paths">${d.links.map(([id,question])=>{
      const dest=cards.get(id)
      return `<a class="path" href="${href(id,next===id?current.tour:null)}">
        <span class="small-art">${cover(dest)}</span>
        <span class="q">${question}<small>${next===id?'Next in trail':dest.label} <i></i> ${clock(dest.seconds)}</small></span>
        ${icon('next',18)}</a>`
    }).join('')}</div>
  </section>`
}
function tourLabel() {
  const tour=tours[current.tour]
  if (!tour) return ''
  return `<div class="tour">${icon('trail',18)}${tour.title} · ${tour.ids.indexOf(current.id)+1}/${tour.ids.length}
    <a href="${href(current.id)}" aria-label="Exit guided trail">${icon('close',17)}</a></div>`
}
function renderDiscovery(d) {
  const playable=videos.has(d.id)
  const order=tours[current.tour]?.ids || feed
  const index=order.indexOf(d.id)+1
  const previous=actions('previous','up','Previous discovery','round',23)
  const next=actions('next','down','Next discovery','round',23)
  main.innerHTML=`<article class="stage">
    <div class="pager">${previous}<span>${index} <b>/</b> ${order.length}</span>${next}</div>
    <section class="player ${playable?'':'read-only'}" aria-label="${d.title}">
      <div class="cover ${d.id==="mary"?"feature":"still"}">${cover(d,false)}</div>
      ${playable?`<video playsinline preload="metadata" src="./media/${d.id}.mp4" aria-label="${d.title}"></video>`:''}
      <div class="shade"></div>
      <button class="screen" data-do="${playable?'play':'read'}" aria-label="${playable?'Play video':'Read discovery'}">
        <span class="center-icon">${icon(playable?'play':'book',32)}</span>
      </button>
      <div class="top-tools">
        <span class="timer">${icon('clock',15)} ${clock(d.seconds)}</span>
        ${playable?actions('sound',muted?'muted':'sound',muted?'Unmute':'Mute','round'):''}
      </div>
      <div class="mobile-story">
        ${tourLabel()}
        <button data-do="read" class="mobile-title">${badge(d)}<span>${title(d)}</span></button>
        <div class="mobile-ctas">
          <button data-do="paths" class="primary">${icon('tree',19)}Rabbit holes <span>3</span></button>
          ${actions('read','book','Read the story','round')}${saveButton(d.id)}
        </div>
      </div>
      ${playable?`<div class="controls">
        ${actions('play','play','Play','control')}
        <time id="elapsed">0:00</time>
        <input aria-label="Seek video" type="range" min="0" max="${d.seconds}" step=".05" value="0">
        <time id="length">${clock(d.seconds)}</time>
        ${actions('full','full','Full screen','control')}
      </div>`:''}
      <button data-do="paths" class="play-paths">${icon('tree',18)} Rabbit holes</button>
      <div class="pause-save">${saveButton(d.id)}</div>
    </section>
    <section class="copy">
      ${tourLabel()}
      <div class="eyebrow">${badge(d)}${saveButton(d.id)}</div>
      <h1>${title(d)}</h1>
      <p class="teaser">${d.teaser}</p>
      <div class="byline"><span>${d.by}</span><i></i>
        <button data-do="read">${icon('book',16)} Read the story</button></div>
      ${nextQuestions(d)}
    </section>
    <div class="mobile-step">${previous}${next}</div>
  </article>`
  clip = $('video')
  if (clip) connectPlayer()
}

function updatePlay() {
  if (!clip) return
  const paused=clip.paused, ended=clip.ended
  $('.player').classList.toggle('paused',paused)
  $('.player').classList.toggle('ended',ended)
  for(const button of main.querySelectorAll('[data-do="play"]')) {
    const label=ended?'Replay':paused?'Play':'Pause'
    button.setAttribute('aria-label',button.matches('.screen') ? label+' video' : label)
    button.title=label+' video'
    const target=button.querySelector('span') || button
    target.innerHTML=icon(ended?'replay':paused?'play':'pause',target===button?21:32)
  }
}
function connectPlayer() {
  const video=clip, seek=$('input[type=range]')
  video.muted=muted
  video.onloadedmetadata=()=>{
    if (video!==clip) return
    seek.max=video.duration
    $('#length').textContent=clock(Math.round(video.duration))
  }
  video.ontimeupdate=()=>{
    if (video!==clip || !video.duration) return
    seek.value=video.currentTime
    seek.style.setProperty('--progress',100*video.currentTime/video.duration+'%')
    $('#elapsed').textContent=clock(video.currentTime)
  }
  seek.oninput=()=>{video.currentTime=Number(seek.value)}
  video.onplaying=()=>{
    if (clip!==video) return
    $('.player').classList.add('playing')
    updatePlay()
  }
  video.onpause=()=>{if (clip===video) updatePlay()}
  video.onended=()=>{
    if (clip!==video) return
    updatePlay()
    if (mobile.matches && !modal.open && !document.fullscreenElement) showSheet('paths')
  }
  video.onerror=()=>{
    if (clip!==video) return
    $('.screen').dataset.do='read'
    $('.screen').setAttribute('aria-label','Read discovery')
    $('.center-icon').innerHTML=icon('book',32)
    $('.player').className='player read-only'
    notify('Video unavailable. You can still read this story.')
  }
}
async function togglePlay() {
  if (!clip) return showSheet('read')
  if (!clip.paused) return clip.pause()
  const video=clip
  try {
    if(video.ended) video.currentTime=0
    await video.play()
    started=true
  } catch (error) {
    if (clip===video && error.name!=='AbortError') notify('Tap play to start the video.')
  }
}
function showSheet(mode) {
  clip?.pause()
  const d=cards.get(current.id)
  const readStory=mode==='read'
  sheet.innerHTML=`<div class="modal-head">${badge(d)}${saveButton(d.id)}${actions('close','close','Close','round')}</div>
    <h2 id="modal-title">${title(d)}</h2>
    ${readStory?`<p>${d.teaser}</p><p>${d.answer}</p>
      <div class="credits">Video by ${d.by}${d.credit?`<br>${d.credit[2]} <a href="${d.credit[1]}" target="_blank" rel="noopener noreferrer">${d.credit[0]}</a>`:''}</div>`:
    `<button class="text-btn" data-do="read">${icon('book',17)} Read the story</button>`}
    ${nextQuestions(d)}
    <div class="foot-actions">${clip?`<button data-do="resume">${icon(clip.ended?'replay':'play',19)} ${clip.ended?'Replay':'Watch'}</button>`:''}
    <button data-do="next">Next discovery ${icon('down',18)}</button></div>`
  if(!modal.open) modal.showModal()
  modal.scrollTop=0
  sheet.querySelector('[data-do=close]').focus({preventScroll:true})
}
function tile(d) {
  return `<a class="tile" href="${href(d.id)}">
    <span class="art">${cover(d)}<span class="duration">${clock(d.seconds)}</span></span>
    <span class="tile-label">${d.label}</span><strong>${d.title}</strong>
  </a>`
}
function renderResults() {
  const results=search(topic,term)
  $('#total').textContent=results.length+' '+(results.length===1?'discovery':'discoveries')
  $('#grid').innerHTML=results.map(tile).join('') || '<p class="empty">No matches. <button data-do="clear">Clear search</button></p>'
  for (const b of main.querySelectorAll('[data-topic]')) b.setAttribute('aria-pressed',String(b.dataset.topic===topic))
}
function explore() {
  main.innerHTML=`<section class="collection">
    <div class="coll-head"><h1>Explore</h1>
    <label class="search">${icon('search',20)}<input type="search" placeholder="Search discoveries" aria-label="Search discoveries"></label></div>
    <div class="prompts">
      <a href="${href('mary','drift')}">${icon('trail',24)}<span>3-minute rabbit hole<small>From sea to space · 6 clips</small></span></a>
      <a href="${href('pen','clicks')}">${icon('machine',24)}<span>Inside a click<small>9 connected puzzles and machines</small></span></a>
      <button data-do="weird">${icon('spark',24)}<span>Tell me a strange story<small>A surprise from history</small></span></button>
    </div>
    <div class="filters">${['',...topics].map(t=>`<button data-topic="${t}">${t||'All'}</button>`).join('')}</div>
    <h2 id="total" aria-live="polite"></h2><div class="grid" id="grid"></div></section>`
  const field=$('.search input')
  field.value=term
  field.oninput=()=>{term=field.value; renderResults()}
  renderResults()
}
function collection(page) {
  const isTrail=page==='trail'
  const entries=isTrail?[...trail].reverse():[...saved].reverse()
  main.innerHTML=`<section class="collection"><h1>${sections[page]}</h1>
    <p class="intro">${isTrail?`${new Set(trail).size} of ${feed.length} discoveries opened on this device`:'Your bookmarks on this device'}</p>
    ${isTrail?`<progress value="${new Set(trail).size}" max="${feed.length}"></progress>`:''}
    ${!entries.length?`<div class="empty">${icon(page,40)}<h2>${isTrail?'Your trail starts here':'Save a question for later'}</h2>
      <p>${isTrail?'Open a discovery to start a trail.':'Tap the bookmark on any discovery to keep it here.'}</p>
      <a class="primary" href="#discover">Discover</a></div>`:
    isTrail?`<div class="history-list">${entries.map((id,i)=>{
      const d=cards.get(id), prev=cards.get(entries[i+1])
      const branch=prev?.links.some(([target])=>target===id)
      return `<a class="path" href="${href(id)}">${icon(branch?'tree':'discover',20)}
        <span class="small-art">${cover(d)}</span><span class="q">${d.title}${meta(d)}</span>${icon('next',18)}</a>`
    }).join('')}</div>`:
    `<div class="grid">${entries.map(id=>tile(cards.get(id))).join('')}</div>`}</section>`
}

function render() {
  if (modal.open) modal.close()
  if (clip) {
    clip.pause()
    clip.onerror=null
    clip.removeAttribute('src')
    clip.load()
  }
  clip=null
  current=route(location.hash,trail.at(-1))
  const {page,id,tour}=current
  sheet.replaceChildren()
  document.body.dataset.page=page
  $('nav').innerHTML=Object.entries(sections).map(([key,label])=>
    `<a href="#${key}" ${key===page?'aria-current="page"':''}>${icon(key,20)}${label}</a>`).join('')
  document.title=(id?cards.get(id).title:sections[page])+' · Detour'
  window.scrollTo(0,0)
  if (page==='discover') {
    if (trail.at(-1)!==id) {
      trail.push(id)
      if (trail.length>300) trail.shift()
      persist('trail',trail)
    }
    history.replaceState(null,'',href(id,tour))
    renderDiscovery(cards.get(id))
    if (started && !reduced.matches && clip && !document.hidden) togglePlay()
  } else if (page==='explore') explore()
  else collection(page)
}
function step(delta) {
  if (current.page!=='discover') return
  const {id,tour}=current
  if(tour && delta>0 && tours[tour].ids.at(-1)===id) {
    notify('Trail complete')
    location.hash='trail'
    return
  }
  if(tour && delta<0 && tours[tour].ids[0]===id) {
    location.hash='explore'
    return
  }
  location.hash=href(neighbor(current,delta),tour)
}
function toggleSaved() {
  const id=current.id
  if (saved.has(id)) saved.delete(id)
  else saved.add(id)
  persist('saved',[...saved])
  document.querySelectorAll('.save').forEach(button=>{
    button.setAttribute('aria-pressed',saved.has(id))
    button.setAttribute('aria-label',saved.has(id)?'Remove from saved':'Save discovery')
  })
  if (!modal.open) notify(saved.has(id)?'Saved to your collection':'Removed from saved')
}
$('.surprise').insertAdjacentHTML('afterbegin',icon('dice',19))
document.addEventListener('click',async e=>{
  if (e.target===modal) return modal.close()
  const b=e.target.closest('button')
  if(!b) return
  if(b.hasAttribute('data-topic')) {topic=b.dataset.topic; renderResults(); return}
  switch (b.dataset.do) {
    case 'save': toggleSaved(); break
    case 'previous': step(-1); break
    case 'next': step(1); break
    case 'surprise': location.hash=href(surprise(current.id,trail)); break
    case 'weird': location.hash=href(surprise(current.id,trail,search('History','').map(d=>d.id))); break
    case 'read': case 'paths': showSheet(b.dataset.do); break
    case 'close': modal.close(); break
    case 'resume': modal.close(); togglePlay(); break
    case 'play': togglePlay(); break
    case 'sound':
      muted=clip.muted=!clip.muted
      b.innerHTML=icon(muted?'muted':'sound',21)
      b.title=muted?'Unmute':'Mute'
      b.setAttribute('aria-label',b.title)
      break
    case 'full':
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else if (clip.webkitEnterFullscreen && !document.fullscreenEnabled) clip.webkitEnterFullscreen()
        else await $('.player').requestFullscreen()
      } catch { notify('Full screen isn’t available in this browser.') }
      break
    case 'clear': term=topic=''; $('.search input').value=''; renderResults()
  }
})
window.addEventListener('hashchange',render)
document.addEventListener('visibilitychange',()=>{if(document.hidden) clip?.pause()})
document.addEventListener('keydown',e=>{
  if (modal.open || current.page!=='discover' || e.target.matches('input') || e.altKey || e.ctrlKey || e.metaKey) return
  if (['ArrowDown','ArrowUp'].includes(e.key)) { e.preventDefault(); step(e.key==='ArrowDown'?1:-1) }
  if (e.code==='Space' && !e.target.closest('button,a')) {e.preventDefault(); togglePlay()}
})
let touch
main.addEventListener('touchstart',e=>{
  touch=e.touches.length===1 && !e.target.closest('input') ? e.touches[0] : null
},{passive:true})
main.addEventListener('touchcancel',()=>{touch=null})
main.addEventListener('touchend',e=>{
  if (!touch || current.page!=='discover' || document.fullscreenElement || modal.open) return
  const dx=e.changedTouches[0].clientX-touch.clientX, dy=e.changedTouches[0].clientY-touch.clientY
  touch=null
  if (Math.abs(dy)>52 && Math.abs(dy)>Math.abs(dx)*1.3) step(dy<0?1:-1)
},{passive:true})
let lastWheel=0
main.addEventListener('wheel',e=>{
  if (current.page!=='discover' || modal.open || e.ctrlKey || document.fullscreenElement || document.body.scrollHeight>innerHeight+2) return
  const now=performance.now(), elapsed=now-lastWheel
  lastWheel=now
  if (elapsed>280 && Math.abs(e.deltaY)>12) step(e.deltaY>0?1:-1)
},{passive:true})
render()
