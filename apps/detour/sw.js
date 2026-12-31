const edition='detour-v0.1.0'
const files=['./','index.html','atlas.json','engine.mjs','detour.mjs','style.css','icon.svg','app.webmanifest','DMSans_400Regular.ttf','DMSans_700Bold.ttf','Lora_400Regular.ttf',...[...'spbnfhgarcme'].map(k=>k+'.webp')]
const urls=files.map(url=>new URL(url,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(edition).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('detour-v0.')&&k!==edition).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!urls.includes(e.request.url))return
 e.respondWith(fetch(e.request).catch(()=>caches.open(edition).then(cache=>cache.match(e.request))))
})
