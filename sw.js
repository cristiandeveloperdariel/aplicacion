// Cambia VERSION en cada release: el navegador detecta el cambio y actualiza la app solo.
const VERSION='2.5.5';
const CACHE='app-'+VERSION;
const ASSETS=['./','index.html','manifest.webmanifest','icon.svg','strategy.js'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));
  self.skipWaiting();                                       // activa la nueva versiÃ³n ya
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
// Red primero (siempre lo mÃ¡s nuevo), cachÃ© si no hay conexiÃ³n
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{
    const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r;
  }).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    const url=self.registration.scope;
    const client=cs.find(c=>c.url.startsWith(url));
    return client?client.focus():self.clients.openWindow(url);
  }));
});
