'use strict';
// Optional real Chromium integration test; app itself has zero external dependencies.
// Run with Playwright available and CHROMIUM_PATH=/usr/bin/chromium if needed.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');const name=url.pathname==='/'?'index.html':url.pathname.slice(1);
 const file=path.resolve(root,name);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:820,height:1180},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const base='http://127.0.0.1:'+server.address().port;
  const snapshot=async name=>{if(process.env.SCREENSHOTS){fs.mkdirSync(process.env.SCREENSHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.SCREENSHOTS,name+'.png')})}};
  const seed={version:1,album:[{kind:'baby',palette:1,crown:true}],egg:{completed:99,max:10},feed:{completed:99,max:10},numbers:Array.from({length:10},()=>({hits:0,misses:0,wrong:0,quick:0,found:0,assisted:0,unanswered:0}))};
  await page.goto(base);
  await page.evaluate(seed=>localStorage.setItem('dinocia.v1',JSON.stringify(seed)),seed);await page.reload();
  await page.evaluate(async()=>{await navigator.serviceWorker.ready});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.locator('#start').tap({force:true});
  await page.locator('#app').waitFor({state:'visible'});
  assert.equal(await page.locator('#eggTarget').textContent(),'5');
  for(let i=0;i<5;i++){await page.locator('#eggButton').tap();if(i<4)await page.waitForTimeout(470)}
  assert.equal(await page.locator('#hatch .hatchling').count(),5);
  await page.waitForTimeout(650);await snapshot('egg-portrait');console.log('PASS: egg taps and migrated difficulty');
  await page.locator('[data-game=feed]').tap();await snapshot('feed-portrait');
  assert.equal(await page.locator('#feedTarget').textContent(),'5');
  assert.equal(await page.locator('#rexArt image').getAttribute('href'),'assets/dino-world.webp');assert.equal(await page.locator('#rexArt image').getAttribute('clip-path'),'url(#atlasCellClip)');
  await page.locator('[data-food=berry]').tap();assert.equal(await page.locator('#feedProgress .done').count(),1);
  await page.locator('[data-game=bubble]').tap();
  assert(await page.locator('.bubble').count()>0);await snapshot('bubble-portrait');
  // Identity and number stay the same even on actual viewport resize.
  const numbersBefore=await page.evaluate(()=>{window.__testBalls=balls.map(b=>b.el);return balls.map(b=>b.n)});
  await page.setViewportSize({width:1180,height:820});
  assert.deepEqual(await page.evaluate(()=>window.__testBalls.filter(e=>e.isConnected).map(e=>Number(e.querySelector('span').textContent))),numbersBefore);
  await snapshot('bubble-landscape');console.log('PASS: feed, bubble render and resize');
  await page.locator('[data-game=pair]').tap();assert.equal(await page.locator('.pairTile').count(),4);await snapshot('pair-landscape');
  let ids=await page.evaluate(()=>{const first=pairTiles[0];return [0,pairTiles.findIndex(t=>t!==first&&t.key===first.key)]});
  await page.locator('.pairTile').nth(ids[0]).tap();await page.locator('.pairTile').nth(ids[1]).tap();
  assert.equal(await page.locator('.pairTile.gone').count(),2);
  await page.setViewportSize({width:820,height:1180});await snapshot('pair-portrait');console.log('PASS: matched cards and viewport rotation');
  // Parent gate via actual mouse hold (touch path separately verified by mock event).
  const pos=await page.locator('#ver').boundingBox();await page.mouse.move(pos.x+pos.width/2,pos.y+pos.height/2);await page.mouse.down();await page.waitForTimeout(3150);await page.mouse.up();
  await page.locator('#parent').waitFor({state:'visible'});await snapshot('parent-portrait');
  await page.locator('#maxSetting').selectOption('3');await page.locator('#voiceSetting').uncheck();
  await page.locator('#exportProgress').click();const backup=JSON.parse(await page.locator('#backupText').inputValue());assert(backup.album.length>=1);
  await page.locator('#backupText').fill('bad json');await page.locator('#importProgress').click();assert.match(await page.locator('#parentStatus').textContent(),/Ungültiger/);
  await page.locator('#parentClose').click();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('dinocia.settings.v1')).max),3);
  assert((await page.evaluate(()=>JSON.parse(localStorage.getItem('dinocia.v1')).album.length))>=1);
  // One-dinosaur size is stable while shell pieces are still in the hatch container.
  await page.locator('[data-game=egg]').tap();
  await page.evaluate(()=>{eggRound=0;newEgg()});await page.locator('#eggButton').tap();await page.waitForTimeout(500);assert.equal(await page.locator('.hatchling.single').count(),1);await snapshot('egg-single-portrait')
  // All art assets cached, then reload true offline and access a query-string asset.
  assert(await page.evaluate(async()=>!!(await caches.match(new URL('assets/dino-world.webp',location.href)))));
  await context.setOffline(true);
  await page.goto(base+'/index.html?offline=1');await page.locator('#start').tap({force:true});await page.locator('[data-game=feed]').tap();
  const assetOK=await page.evaluate(async()=>{const r=await fetch('assets/dino-world.webp?offline=1');return r.ok&&r.headers.get('Content-Type')==='image/webp'});assert(assetOK);
  assert.deepEqual(errors,[]);
  console.log('PASS: Chromium iPad-sized touch layout, actual rendering, resize identity, pair matching, parent gate, settings & invalid import, old album, service worker offline+art cache');
 }finally{if(browser)await browser.close();server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
