// Ouvre l'app même sans internet. Pages : réseau d'abord (3 s), sinon la copie gardée.
const C='livreur-3',LIB='https://unpkg.com/leaflet@1.9.4/dist/';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','commande.html','manifest.webmanifest','icon-192.png',LIB+'leaflet.js',LIB+'leaflet.css'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=e.request.url.split(/[?#]/)[0],nav=e.request.mode==='navigate';
  if(e.request.method!=='GET'||!(u.startsWith(self.registration.scope)||u.startsWith(LIB)))return;
  e.respondWith(caches.open(C).then(async c=>{
    const vu=await c.match(u);
    if(vu&&u.startsWith(LIB))return vu;
    const frais=fetch(nav?u:e.request).then(r=>{if(r.ok)c.put(u,r.clone());return r});
    if(!vu)return frais;
    e.waitUntil(frais.catch(()=>{}));
    return nav?Promise.race([frais,new Promise((_,ko)=>setTimeout(ko,3000))]).catch(()=>vu):vu;
  }));
});
