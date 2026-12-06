'use strict';
// Đổi số phiên bản ở index.html (APP_VERSION) và sw.js (CACHE) cùng nhau.
// Tăng version mỗi lần cập nhật HTML hoặc manifest.
const CACHE='dino-cia-v1.8.0';
const PREFIX='dino-cia-';
const INDEX=new URL('./index.html',self.registration.scope).href;
const MANIFEST=new URL('./manifest.json',self.registration.scope).href;
const ICON=new URL('./icon-180.png',self.registration.scope).href;
const CORE=[INDEX,MANIFEST,ICON];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(CORE.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 const path=new URL(self.registration.scope).pathname;
 const isHome=req.mode==='navigate'&&(url.pathname===path||url.pathname===new URL(INDEX).pathname);
 const key=isHome?INDEX:CORE.includes(url.href)?url.href:null;
 if(!key)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const hit=await cache.match(key);
  if(hit)return hit;
  const res=await fetch(key);
  if(res.ok)await cache.put(key,res.clone());
  return res;
 })());
});