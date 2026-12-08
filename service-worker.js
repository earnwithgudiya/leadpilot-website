const CACHE="leadpilot-shell-v1";
const BASE="/leadpilot-website/";
const SHELL=[BASE,BASE+"index.html",BASE+"manifest.webmanifest",BASE+"icons/icon-192.png",BASE+"icons/icon-512.png"];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",event=>{
 const req=event.request; const url=new URL(req.url);
 if(req.method!=="GET" || url.origin!==self.location.origin) return;
 if(url.pathname.includes("/rest/") || url.pathname.includes("/auth/") || url.pathname.includes("/functions/")) return;
 if(req.mode==="navigate"){event.respondWith(fetch(req).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(BASE+"index.html",copy));return res}).catch(()=>caches.match(BASE+"index.html").then(r=>r||caches.match(BASE))));return;}
 if(SHELL.includes(url.pathname)){event.respondWith(caches.match(req).then(c=>c||fetch(req))); }
});
