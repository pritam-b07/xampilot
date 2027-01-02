'use strict';
// Keep the authenticated app network-first; cache ONLY the public offline fallback and icon.
const CACHE='xampilot-offline-v1', PUBLIC=['/offline.html','/icons/icon-192.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(PUBLIC)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('xampilot-offline-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/')||url.pathname.startsWith('/.netlify/'))return;
 if(req.mode==='navigate'){event.respondWith(fetch(req).catch(()=>caches.open(CACHE).then(cache=>cache.match('/offline.html'))));return;}
 if(PUBLIC.includes(url.pathname)&&!url.search)event.respondWith(fetch(req).catch(()=>caches.open(CACHE).then(cache=>cache.match(req))));
});
