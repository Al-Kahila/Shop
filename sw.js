const V='alkahila-v1';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET')return;
 const u=new URL(r.url);
 // Never touch live data/auth traffic
 if(/firestore\.googleapis\.com|identitytoolkit|securetoken|googleapis\.com\/identitytoolkit/.test(u.host+u.pathname))return;
 const own=u.origin===location.origin;
 const lib=/(^|\.)gstatic\.com$/.test(u.host)||u.host==='fonts.googleapis.com';
 if(!own&&!lib)return;
 if(own&&(r.mode==='navigate'||u.pathname.endsWith('.html'))){
  // network first so updates arrive, cache fallback for offline
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));
  return;
 }
 // cache first, refresh in background
 e.respondWith(caches.match(r).then(m=>{
  const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>m);
  return m||net;
 }));
});
