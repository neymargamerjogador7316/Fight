const C='fia-v6';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(!/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.test(u.host)&&u.origin!==location.origin)return;
  e.respondWith(fetch(e.request,u.origin===location.origin?{cache:'no-cache'}:undefined).then(n=>{
    if(n.ok){const k=n.clone();caches.open(C).then(c=>c.put(e.request,k));}
    return n;
  }).catch(()=>caches.match(e.request)));
});
