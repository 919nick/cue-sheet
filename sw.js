const C='cuesheet-v4',TILEC='cuesheet-tiles-v1',TILEMAX=1200,A=['./','index.html','manifest.webmanifest','icon.png','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==TILEC).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
async function putTile(req,res){const c=await caches.open(TILEC);await c.put(req,res);const k=await c.keys();if(k.length>TILEMAX)await Promise.all(k.slice(0,k.length-TILEMAX).map(x=>c.delete(x)))}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method!=='GET'||!(u.origin===location.origin||u.hostname==='cdnjs.cloudflare.com'||u.hostname==='tile.openstreetmap.org'))return;
 if(u.hostname==='tile.openstreetmap.org'){
  e.respondWith(caches.match(e.request,{cacheName:TILEC}).then(h=>{
    if(h)return h;
    return fetch(e.request).then(r=>{if(r.ok)putTile(e.request,r.clone());return r}).catch(()=>caches.match(e.request,{cacheName:TILEC}));
  }));
  return;
 }
 if(u.origin===location.origin){
  e.respondWith(fetch(e.request).then(r=>{if(r.ok)caches.open(C).then(c=>c.put(e.request,r.clone()));return r}).catch(()=>caches.match(e.request)));
 } else {
  e.respondWith(caches.match(e.request).then(h=>{const n=fetch(e.request).then(r=>{if(r.ok)caches.open(C).then(c=>c.put(e.request,r.clone()));return r}).catch(()=>h);return h||n}));
 }});
