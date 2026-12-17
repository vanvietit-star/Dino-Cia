'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8'),handlers={},stores=new Map();
const scope='https://example.test/Dino-Cia/';
let online=true,requested=[];
const caches={
 async open(name){if(!stores.has(name))stores.set(name,new Map());const map=stores.get(name);return {
  async addAll(reqs){for(const req of reqs){requested.push(req.url);map.set(req.url,new Response(req.url))}},
  async match(key){return map.get(key)},async put(key,res){map.set(key,res)}
 }},
 async keys(){return [...stores.keys()]},async delete(key){return stores.delete(key)}
};
const self={registration:{scope},location:new URL(scope),addEventListener:(type,fn)=>handlers[type]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}};
const fetcher=async url=>{if(!online)throw Error('offline');return new Response(url)};
new Function('self','caches','fetch',src)(self,caches,fetcher);
async function lifecycle(type){let pending;handlers[type]({waitUntil(p){pending=p}});await pending}
async function request(path,mode='cors'){let result;handlers.fetch({request:{method:'GET',url:new URL(path,scope).href,mode},respondWith(p){result=p}});return result&&await result}
(async()=>{
 await caches.open('dino-cia-v1.8.1');await caches.open('unrelated');
 await lifecycle('install');assert.equal(requested.length,6);
 await lifecycle('activate');assert(!(await caches.keys()).includes('dino-cia-v1.8.1'));assert((await caches.keys()).includes('unrelated'));
 online=false;
 assert.equal(await (await request('./?v=1','navigate')).text(),scope+'index.html');
 for(const name of ['manifest.json','icon-192.png','icon-512.png','assets/dino-world.webp'])assert.equal(await (await request(name+'?v=1')).text(),scope+name);
 const cache=stores.get(src.match(/const CACHE='([^']+)'/)[1]);cache.delete(scope+'assets/dino-world.webp');const miss=await request('assets/dino-world.webp');assert.equal(miss.status,503);assert.equal(miss.headers.get('Content-Type'),'text/plain');
 assert.equal(await request('unrelated.png'),undefined);
 console.log('PASS: service worker install/core cache, version cleanup, query normalization, offline cache hit and safe miss');
})().catch(err=>{console.error(err);process.exitCode=1});
