const C='fia-v8';
const CDN=/(^|\.)(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)$/;
self.addEventListener('install',()=>{self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())
));
const guardar=(c,req,res)=>{if(res&&res.ok&&res.status===200&&res.type!=='opaque')c.put(req,res.clone()).catch(()=>{})};
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||r.headers.has('range'))return;
  const u=new URL(r.url),mesma=u.origin===location.origin,cdn=CDN.test(u.host);
  if(!mesma&&!cdn)return;
  if(cdn){
    // bibliotecas com versão fixa (three r128, peerjs 1.5.4): cache primeiro, sem esperar rede
    e.respondWith(caches.open(C).then(async c=>{
      const h=await c.match(r);
      if(h)return h;
      const n=await fetch(r);guardar(c,r,n);return n;
    }));
    return;
  }
  // arquivos do jogo: rede primeiro, ignorando o cache HTTP do navegador, com limite de 4s
  e.respondWith((async()=>{
    const c=await caches.open(C);
    const rede=fetch(new Request(r.url,{cache:'no-cache',credentials:'same-origin'})).then(n=>{guardar(c,r,n);return n});
    try{return await Promise.race([rede,new Promise((_,j)=>setTimeout(j,4000))])}
    catch(_){const h=await c.match(r);return h||rede}
  })());
});
