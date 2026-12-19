'use strict';
const scope=self.registration.scope,prefix='kf:'+scope+':',cacheName=prefix+'5539d168a72958b8';
const shell=["index.html","style.css","app.js","content/catalog.json","js/account.js","js/catalog.js","js/content.js","js/design.js","js/labs.js","js/lesson.js","js/models.js","js/state.js","js/study.js","assets/400Regular.woff","assets/700Bold.woff","assets/earth.webp","assets/emblem.webp","assets/mark.svg","assets/stages.webp"],lessons=["content/additions.json","content/algebra.json","content/appliedcourses.json","content/arithmetic.json","content/computing.json","content/core.json","content/equations.json","content/frontier.json","content/futurecourses.json","content/humanities.json","content/inquiry.json","content/life.json","content/literacy.json","content/math2.json","content/projects.json","content/science2.json","content/sciences.json","content/space2.json"];
const url=path=>new URL(path,scope);
const preload=files=>files.map(f=>new Request(url(f),{cache:'reload'}));
// Keep copies previously requested by this learner through upgrades. Fetch new
// revisions before replacing a usable cache. An interrupted install leaves it intact.
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName),wanted=new Set(shell);
 for(const k of await caches.keys()){
  if(!k.startsWith(prefix)||k===cacheName)continue;
  const old=await caches.open(k);
  for(const req of await old.keys()){
   const item=req.url.slice(scope.length);
   if(lessons.includes(item))wanted.add(item);
  }
 }
 await cache.addAll(preload([...wanted]));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url);
 if(event.request.method!=='GET'||!u.href.startsWith(scope)||u.search)return;
 const path=u.href.slice(scope.length)||'index.html';
 if(!shell.includes(path)&&!lessons.includes(path))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName),hit=await cache.match(url(path));
  if(hit)return hit;
  const response=await fetch(event.request);
  if(lessons.includes(path)&&response.ok&&!response.redirected){
   try{await cache.put(url(path),response.clone())}catch{/* Reading still works with a full cache. */}
  }
  return response;
 })());
});
self.addEventListener('message',event=>{
 if(event.data==='apply-update'){event.waitUntil(self.skipWaiting());return}
 const reply=event.ports[0];
 if(!reply||!['check','download'].includes(event.data))return;
 event.waitUntil((async()=>{
  try{
   const cache=await caches.open(cacheName);
   if(event.data==='download')await cache.addAll(preload(lessons));
   const saved=await Promise.all(lessons.map(f=>cache.match(url(f))));
   reply.postMessage({count:saved.filter(Boolean).length,total:lessons.length});
  }catch{reply.postMessage({error:true})}
 })());
});
