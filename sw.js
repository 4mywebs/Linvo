/* Linvo PWA v1.4: caches only same-origin static resources. */
const CACHE="linvo-offline-v14";
const HOME="./index.html";
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const response=await fetch(HOME,{cache:"reload"});
  if(!response.ok)throw Error("Unable to cache Linvo home");
  const html=await response.text();
  const assets=new Set(["./","./index.html","./manifest.webmanifest","./assets/favicon.svg"]);
  const re=/(?:src|href)="(assets\/[^"]+)"/g;
  for(const m of html.matchAll(re))assets.add("./"+m[1]);
  const resources=[...assets];
  await Promise.allSettled(resources.map(url=>cache.add(url)));
  await self.skipWaiting();
 })());
});
self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith("linvo-offline-")&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
 })());
});
self.addEventListener("fetch",event=>{
 const request=event.request, url=new URL(request.url);
 if(request.method!=="GET"||url.origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(request.mode==="navigate"){
   try{const fresh=await fetch(request);if(fresh.ok)cache.put(HOME,fresh.clone());return fresh}
   catch(e){return await cache.match(HOME)||await cache.match("./")||new Response("Linvo is unavailable offline until it is cached.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}})}
  }
  const hit=await cache.match(request);
  if(hit)return hit;
  try{const result=await fetch(request);if(result.ok&&url.pathname.includes("/assets/"))cache.put(request,result.clone());return result}
  catch(e){return new Response("Offline resource not available.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}})}
 })());
});