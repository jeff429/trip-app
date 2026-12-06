const CACHE="trip-202612051820";
const ASSETS=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// network first so an updated itinerary shows up when online; saved copy when offline or slow
self.addEventListener("fetch",e=>{
  const req=e.request;
  if(req.method!=="GET"||new URL(req.url).origin!==location.origin) return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const net=fetch(req,{cache:"no-cache"}).then(r=>{if(r&&r.ok)cache.put(req,r.clone());return r});
    try{
      return await Promise.race([net,new Promise((_,rej)=>setTimeout(()=>rej(new Error("slow")),3500))]);
    }catch(err){
      const hit=await cache.match(req,{ignoreSearch:true})||(req.mode==="navigate"?await cache.match("./index.html"):null);
      if(hit) return hit;
      return net;
    }
  })());
});
