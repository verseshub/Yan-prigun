const CACHE_NAME='yan-prygun-pwa-v2';
const INDEX='./index.html';
const EXTRA=['./manifest.webmanifest','./assets/icon-192.png','./assets/icon-512.png','./assets/apple-touch-icon.png'];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
   const cache=await caches.open(CACHE_NAME);
   // Only the self-contained HTML is essential for successful offline installation.
   await cache.add(new Request(INDEX,{cache:'reload'}));
   const page=await cache.match(INDEX);
   if(!page)throw new Error('Cannot cache game');
   await cache.put('./',page.clone());
   await Promise.allSettled(EXTRA.map(asset=>cache.add(asset)));
   await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
   const keys=await caches.keys();
   await Promise.all(keys.filter(k=>k.startsWith('yan-prygun-pwa-')&&k!==CACHE_NAME).map(k=>caches.delete(k)));
   await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 if(request.mode==='navigate'){
   event.respondWith((async()=>{
     const cache=await caches.open(CACHE_NAME);
     const cached=await cache.match(INDEX);
     if(cached)return cached;
     try{
       const fresh=await fetch(request);
       if(fresh.ok){await cache.put(INDEX,fresh.clone());await cache.put('./',fresh.clone());}
       return fresh;
     }catch{return new Response('<h1>Игра не сохранена для офлайн</h1>',{status:503,headers:{'Content-Type':'text/html;charset=utf-8'}});}
   })());
 }else{
   event.respondWith((async()=>{
     const cache=await caches.open(CACHE_NAME);
     return await cache.match(request,{ignoreSearch:true}) || fetch(request);
   })());
 }
});
