// Ouvre l'app même sans internet ; la nouvelle version arrive au lancement suivant.
const C='livreur-1',LIB='https://unpkg.com/leaflet@1.9.4/dist/';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png',LIB+'leaflet.js',LIB+'leaflet.css'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=e.request.url,nav=e.request.mode==='navigate';
  if(e.request.method!=='GET'||!(u.startsWith(self.registration.scope)||u.startsWith(LIB)))return;
  e.respondWith(caches.open(C).then(async c=>{
    const cle=nav?'./':e.request,vu=await c.match(cle);
    if(vu&&u.startsWith(LIB))return vu;
    const frais=fetch(nav?'./':e.request).then(r=>{if(r.ok)c.put(cle,r.clone());return r});
    if(vu){e.waitUntil(frais.catch(()=>{}));return vu}
    return frais;
  }));
});
