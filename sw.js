const CACHE='cleran-mobile-v3';
const FILES=['./','./index.html','./manifest.webmanifest','./icon.svg','./apple-touch-icon.png','./icon-192.png','./icon-512.png'];
const urls=new Set(FILES.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('cleran-mobile-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||new URL(request.url).origin!==location.origin||!urls.has(request.url))return;
 event.respondWith(fetch(request,{cache:'no-cache'}).then(async response=>{
   if(response.ok){const cache=await caches.open(CACHE);await cache.put(request,response.clone())}
   return response
 }).catch(async()=>{const cache=await caches.open(CACHE);return (await cache.match(request))||(request.mode==='navigate'?(await cache.match('./index.html')):null)||Response.error()}))
});