// Keeps the app available without internet. Runs only when the app is opened; nothing runs in the background.
const CACHE='budget-tracker-v1',ASSETS=['./','./index.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==self.location.origin)return;
 const key=new Request(u.origin+u.pathname); // ignore ?log=...&amt=... so Shortcut links work offline
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  try{ // online: always take the newest copy (3 s limit), then keep it for offline use
   const res=await Promise.race([fetch(r),new Promise((_,j)=>setTimeout(j,3000))]);
   if(res&&res.ok)c.put(key,res.clone());
   return res;
  }catch(_){ // offline or very slow: use the saved copy
   const hit=await c.match(key)||await c.match('./index.html')||await c.match('./');
   return hit||new Response('Offline',{status:503});
  }
 })());
});
