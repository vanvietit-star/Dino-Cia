'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
const script=html.split('<script>')[1].split('</script>')[0];
new Function(script);new Function(sw);
assert.equal(html.match(/APP_VERSION='([^']+)'/)[1],sw.match(/CACHE='dino-cia-v([^']+)'/)[1]);
assert(!/\b(?:eggBusy|feedBusy|bubbleBusy|speakNumber)\b/.test(script));
function setup(blocked=false,initial=null,settings=null,voiceList=[{lang:"de-DE",name:"Anna"}]){
 let now=0,id=0,q=new Map(),frames=new Map(),spoken=[],db=initial,events={},wevents={};
 function tick(ms){let end=now+ms;while(true){let a=[...q].filter(x=>x[1].at<=end).sort((a,b)=>a[1].at-b[1].at||a[0]-b[0])[0];if(!a)break;now=a[1].at;q.delete(a[0]);a[1].fn()}now=end}
 class E{constructor(){this.handlers={};this.children=[];this.style={setProperty(){}};this.dataset={};this.classList={names:new Set(),add(...x){x.forEach(v=>this.names.add(v))},remove(...x){x.forEach(v=>this.names.delete(v))},toggle(x,v){if(v===undefined)v=!this.names.has(x);v?this.names.add(x):this.names.delete(x);return v},contains(x){return this.names.has(x)}};this.clientWidth=900;this.clientHeight=600;this.paused=true;this.anim=0}addEventListener(t,f){this.handlers[t]=f}append(n){this.children.push(n);n.parent=this}replaceChildren(){this.children=[]}remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}querySelector(s){return this[s]??(this[s]=new E())}getBoundingClientRect(){return {left:0,top:0,width:100,height:100}}animate(){this.anim++;return {playState:"running",cancel(){this.playState="idle"},pause(){this.playState="paused"},play(){this.playState="running"}}}setAttribute(){}getScreenCTM(){return null}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}closest(){return null}}
 const dom=new Map(),get=k=>{if(!dom.has(k))dom.set(k,new E());return dom.get(k)};const nav=["egg","feed","bubble","pair"].map(game=>Object.assign(new E(),{dataset:{game}})),food=["berry","melon","donut"].map(food=>Object.assign(new E(),{dataset:{food}})),cracks=Array.from({length:10},()=>new E());
 const doc={getElementById:get,querySelectorAll:s=>s==="nav button"?[...nav,get('albumOpen')]:s==="nav button[data-game]"?nav:s==="#foods button"?food:s===".crack"?cracks:s==="#hatch .hatchling"?get("hatch").children.filter(x=>x.className==="hatchling"):s==="#hatch .shell"?get("hatch").children.filter(x=>x.className?.startsWith("shell")):[],createElement:()=>new E(),addEventListener(t,f){(events[t]??=[]).push(f)},hidden:false};
 const synth={speaking:false,pending:false,getVoices:()=>voiceList,addEventListener(){},cancel(){this.speaking=false},speak(u){spoken.push(u.text);this.speaking=true}};class U{constructor(t){this.text=t}}
 const win={confirm:()=>true,speechSynthesis:synth,SpeechSynthesisUtterance:U,addEventListener(t,f){wevents[t]=f}};
 const extra=`return {pair:()=>pairTiles.map(t=>({key:t.key,gone:t.gone,selected:t===pairSelected})),pairTap:(i,primary=true)=>pairTiles[i].el.handlers.pointerdown({button:0,isPrimary:primary,clientX:50,clientY:50}),pairRemaining:()=>pairRemaining,pairCompleted:()=>pairCompleted,catalog:()=>catalog,choose:chooseDino,collect:Progress.collect,paint:paintDino,page:()=>albumPage,start:()=> $('start').handlers.pointerup({button:0}),go:switchGame,round:n=>{eggRound=n;newEgg()},egg:(primary=true)=>{if(!$('eggButton').hidden)$('eggButton').handlers.pointerdown({button:0,isPrimary:primary});else $('eggArea').handlers.pointerdown({button:0,target:$('eggArea'),clientX:50,clientY:50})},feed:(primary=true)=>all('#foods button')[0].handlers.pointerdown({button:0,isPrimary:primary}),pop:()=>tapBall(balls[0]),find:startFind,wrong:()=>tapBall(balls.find(b=>b.n!==findTarget)),right:()=>tapBall(balls.find(b=>b.n===findTarget)),open:openAlbum,close:closeAlbum,settings:Settings.data,setSettings:Settings.save,selectedVoice:germanVoice,restore:Progress.restore,backupValid:Progress.validBackup,reset:Progress.reset,record:Progress.record,weight:Progress.weight,save:Progress.save,get:()=>({eggTarget,eggCount,hatched:$('eggButton').hidden,feedTarget,feedCount,popped,findTarget,liveSparks,flights:flights.size,albumOpen,tiles:$('albumGrid').children.length,albumTimers:[...timers.values()].filter(t=>t.scope==='album').length,balls:balls.map(b=>({n:b.n,y:b.y,size:b.size})),progress:JSON.parse(JSON.stringify(Progress.data))})};`;
 const api=new Function("document","window","navigator","SpeechSynthesisUtterance","setTimeout","clearTimeout","requestAnimationFrame","cancelAnimationFrame","btoa","Date","localStorage",script+extra)(doc,win,{},U,(fn,ms)=>{q.set(++id,{fn,at:now+ms});return id},k=>q.delete(k),fn=>{frames.set(++id,fn);return id},k=>frames.delete(k),()=>"mock",{now:()=>now},{getItem(k){if(blocked)throw Error('denied');return k==='dinocia.settings.v1'?settings:db},setItem(k,v){if(blocked)throw Error('denied');if(k==='dinocia.settings.v1')settings=v;else db=v}});
 return {api,tick,spoken,frames,get,db:()=>db,settings:()=>settings,resize(w,h){get('bubbles').clientWidth=w;get('bubbles').clientHeight=h;wevents.resize()},hide(v){doc.hidden=v;for(const f of events.visibilitychange||[])f()}};
}
function run(){const t=setup(),a=t.api;a.start();a.round(4);let count=0;for(let i=0;i<9;i++){const old=a.get();a.egg();assert(a.get().liveSparks>0);if(a.get().eggCount===old.eggCount+1)count++;t.tick(450)}assert.equal(count,5);
 a.go('feed');for(let i=0;i<5;i++){const old=a.get();a.feed();assert.equal(a.get().feedCount,old.feedCount===old.feedTarget?1:old.feedCount+1);t.tick(450)}
 a.go('egg');t.tick(450);a.round(3);a.egg();a.go('feed');a.go('egg');assert.equal(a.get().eggCount,1);assert.equal(a.get().eggTarget,4);
 a.go('bubble');const p=a.get().popped;for(let i=0;i<8;i++){a.pop();t.tick(150)}assert.equal(a.get().popped-p,8);
 t.tick(800);const balls=JSON.stringify(a.get().balls);for(let i=0;i<10;i++){a.open();t.tick(1000);a.close();assert.equal(t.frames.size,1);assert.equal(a.get().albumTimers,0);assert.equal(JSON.stringify(a.get().balls),balls)}
 a.find();assert(a.get().findTarget);a.wrong();t.tick(100);a.wrong();t.tick(100);a.wrong();assert.equal(a.get().findTarget,0);
 a.find();t.tick(30);t.hide(true);const before=t.spoken.length;t.tick(40000);assert.equal(t.spoken.length,before);assert.equal(t.frames.size,0);assert(a.get().findTarget);t.hide(false);assert.equal(t.frames.size,1);a.right();assert.equal(a.get().findTarget,0);
 a.find();a.go('egg');const n=t.spoken.length;t.tick(1600);assert.equal(t.spoken.length,n);
 const d=setup(true);d.api.start();d.api.egg();d.tick(600);assert(d.api.get().hatched);
 const w=a.weight(5);for(let i=0;i<20;i++)a.record(5,'misses');assert.equal(a.weight(5),w);for(let i=0;i<20;i++)a.record(5,'wrong');assert(a.weight(5)>w&&a.weight(5)<=3);
 a.save();assert(setup(false,t.db()).api.get().progress.album.length>0);
 return 'PASS: syntax/version, 9 egg touches, 5 foods, 8 bubbles, round preservation, album x10, bounded find, background, storage fallback, adaptive weighting';
}
if(typeof module!=='undefined')module.exports={setup,run};
if(typeof require!=='undefined'&&require.main===module)console.log(run());

// Dino World compatibility / catalog coverage
function worldTests(){const old={version:1,album:[{kind:'baby',palette:1,crown:true},{kind:'trike',palette:2,crown:false}],egg:{completed:12,max:7},feed:{completed:8,max:5},numbers:[]};const t=setup(false,JSON.stringify(old)),a=t.api;assert.equal(a.get().progress.album.length,2);assert.equal(a.get().progress.egg.max,7);assert.equal(a.catalog().length,24);assert.equal(new Set(a.catalog().map(d=>d.kind+':'+d.palette+':'+d.crown)).size,24);for(let i=0;i<30;i++)a.collect(a.choose(false));for(let i=0;i<5;i++)a.collect(a.choose(true));assert.equal(a.get().progress.album.length,24);a.save();assert.equal(setup(false,t.db()).api.get().progress.album.length,24);a.start();a.open();assert.equal(a.get().tiles,12);t.get('albumNext').handlers.pointerdown({button:0});assert.equal(a.page(),1);assert.equal(a.get().tiles,12);a.close();assert.equal(a.get().albumTimers,0);return 'PASS: Dino World catalog/migration/paging'}
if(require.main===module)console.log(worldTests());

function pairTests(){
 const t=setup(),a=t.api;a.setSettings({max:10});a.start();a.go('pair');assert.equal(a.pair().length,4);
 const checkBoard=n=>{const x=a.pair(),keys=new Set(x.map(t=>t.key));assert.equal(x.length,n*2);assert.equal(keys.size,n);for(const k of keys)assert.equal(x.filter(t=>t.key===k).length,2)};
 checkBoard(2);
 let tiles=a.pair(),different=tiles.findIndex(x=>x.key!==tiles[0].key),same=tiles.findIndex((x,i)=>i!==0&&x.key===tiles[0].key);
 a.pairTap(0);a.pairTap(0);assert.equal(a.pairRemaining(),4);
 a.pairTap(different);assert.equal(a.pairRemaining(),4);assert(a.pair()[different].selected);
 a.pairTap(0);a.pairTap(same);assert.equal(a.pairRemaining(),2);assert(a.pair()[0].gone&&a.pair()[same].gone);
 a.pairTap(0);assert.equal(a.pairRemaining(),2);
 const left=a.pair().map((x,i)=>x.gone?-1:i).filter(i=>i>=0);
 a.pairTap(left[0]);a.open();t.tick(1000);a.close();assert(a.pair()[left[0]].selected);
 a.go('egg');a.go('pair');assert.equal(a.pairRemaining(),2);assert(a.pair()[left[0]].selected);
 a.pairTap(left[1]);assert.equal(a.pairRemaining(),0);assert.equal(a.pairCompleted(),1);
 t.hide(true);t.tick(5000);assert.equal(a.pairRemaining(),0);t.hide(false);t.tick(1100);checkBoard(2);
 function finish(){const keys=[...new Set(a.pair().filter(x=>!x.gone).map(x=>x.key))];for(const k of keys){const ids=a.pair().map((x,i)=>x.key===k&&!x.gone?i:-1).filter(i=>i>=0);a.pairTap(ids[0]);a.pairTap(ids[1]);assert(a.get().liveSparks<=24)}assert.equal(a.pairRemaining(),0)}
 finish();a.go('feed');t.tick(1200);a.go('pair');checkBoard(2);
 finish();t.tick(1100);checkBoard(3);
 for(let i=0;i<3;i++){finish();t.tick(1100)}checkBoard(4);
 finish();assert.equal(a.pairCompleted(),7);
 return 'PASS: face-up pairs, exact identity, wrong/repeated touch, instant removal, rapid input, album/switch/background, 2–4 pairs, effect cap';
}
if(require.main===module)console.log(pairTests());

function auditTests(){
 const old={version:1,album:[{kind:'baby',palette:1,crown:true}],egg:{completed:99,max:10},feed:{completed:99,max:10},numbers:[]};
 const t=setup(false,JSON.stringify(old)),a=t.api;
 assert.equal(a.settings.max,5);assert.equal(a.settings.quiz,false);a.start();a.round(4);assert.equal(a.get().eggTarget,5);
 a.egg(false);assert.equal(a.get().eggCount,0);a.egg();a.egg();assert.equal(a.get().eggCount,1);t.tick(449);a.egg();assert.equal(a.get().eggCount,1);t.tick(1);a.egg();assert.equal(a.get().eggCount,2);
 a.go('feed');a.feed(false);assert.equal(a.get().feedCount,0);a.feed();a.feed();assert.equal(a.get().feedCount,1);t.tick(25);assert(t.spoken.some(x=>x.includes('Erdbeere')));
 a.go('bubble');assert(a.get().balls.every(b=>b.n<=5));for(let i=0;i<30;i++){a.pop();t.tick(120)}assert.equal(a.get().findTarget,0);
 const before=a.get().balls.map(b=>b.n);t.resize(650,800);assert.deepEqual(a.get().balls.map(b=>b.n),before);
 a.go('pair');assert.equal(a.pair().length,4);a.pairTap(0,false);assert.equal(a.pair()[0].selected,false);
 for(let i=0;i<7;i++){const keys=[...new Set(a.pair().map(x=>x.key))];for(const k of keys){const [x,y]=a.pair().map((v,i)=>v.key===k?i:-1).filter(i=>i>=0);a.pairTap(x);a.pairTap(y)}t.tick(1100);assert(a.pair().length<=6)}
 assert.equal(a.get().progress.album.length,1);const snapshot=a.get().progress;
 assert(a.backupValid(snapshot));assert.equal(a.restore({version:1,album:[]}),false);assert.equal(a.get().progress.album.length,1);
 a.setSettings({max:3,voice:false,volume:0,quiz:false});a.save();assert.equal(setup(false,t.db(),t.settings()).api.settings.max,3);assert.equal(a.get().progress.album.length,1);
 const v=setup(false,null,null,[{lang:'de-AT',name:'German Austria'},{lang:'en-US',name:'Other'}]);assert.equal(v.api.selectedVoice().lang,'de-AT');assert.equal(setup(false,null,null,[{lang:'de',name:'German'}]).api.selectedVoice().lang,'de');assert.equal(setup(false,null,null,[{lang:'en-US',name:'English'}]).api.selectedVoice(),null);
 const h=setup(),b=h.api;b.start();b.egg();assert(h.get('hatch').children[0].classList.contains('single'));
 assert(sw.includes('assets/dino-world.webp'));assert(html.includes('Tippe auf die Blasen!'));
 const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../manifest.json'),'utf8'));
 for(const size of [180,192,512])assert(manifest.icons.some(i=>i.sizes===size+'x'+size));
 return 'PASS: input debounce/secondary pointer, toddler cap, free bubbles, resize identity, pair cap, backup validation/settings isolation, German fallback, hatch size, offline assets/icons';
}
if(require.main===module)console.log(auditTests());
