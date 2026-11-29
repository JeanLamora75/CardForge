import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { openFreshPreview } from './open-fresh-preview.mjs';

const HOST = 'http://127.0.0.1:4388/';
const vite = spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4388','--strictPort'],{stdio:['ignore','pipe','pipe']});
let output='';
vite.stdout.on('data',chunk=>{output+=String(chunk);});
vite.stderr.on('data',chunk=>{output+=String(chunk);});
let browser;

const tfGeometryByViewport=new WeakMap();
async function thunderScreens(page,label){
 const original=page.viewportSize();
 const {mkdirSync}=await import("node:fs");mkdirSync("ux-screenshots",{recursive:true});
 const failures=[];
 for(const [width,height] of [[320,568],[360,640],[390,844],[412,915],[768,1024],[844,390],[1024,768],[1920,1080]]){
  await page.setViewportSize({width,height});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await page.screenshot({path:'ux-screenshots/tf-v5-'+label+'-'+width+'x'+height+'.png'});
  const result=await page.evaluate(()=>{
   const board=document.querySelector('.thunder-battlefield'),consoleNode=document.querySelector('.thunder-action-zone');
   const r=board.getBoundingClientRect();
   const controls=[...consoleNode.querySelectorAll('button')].filter(n=>n.checkVisibility()&&!n.closest('dialog:not([open])'));
   const clipped=controls.filter(n=>{const b=n.getBoundingClientRect();return b.top<0||b.bottom>innerHeight+1||b.left<0||b.right>innerWidth+1;}).map(n=>n.textContent);
   const arsenal=consoleNode.querySelector('.tf-special-list');
   const hero=consoleNode.querySelector('.tf-hero-card .tf-tactical');
   const slots=[...arsenal.querySelectorAll('[data-equipment-id]')];
   const rows=new Set(slots.map(n=>Math.round(n.getBoundingClientRect().top)));
   const columns=new Set(slots.map(n=>Math.round(n.getBoundingClientRect().left)));
   const heroRect=hero?.getBoundingClientRect();
   const heroPanel=consoleNode.querySelector('.tf-hero-card').getBoundingClientRect();
   const heroFits=!heroRect||heroRect.bottom<=heroPanel.bottom+1&&heroRect.right<=heroPanel.right+1;
   const heroRatio=Math.abs(heroPanel.width/heroPanel.height-2/3)<.03;
   const z=consoleNode.getBoundingClientRect();
   const critical=consoleNode.querySelector('.tf-critical-controls');
   const cancel=critical.querySelector('.tf-critical-cancel'),validate=critical.querySelector('.tf-critical-validate');
   const cr=critical.getBoundingClientRect(),ar=arsenal.getBoundingClientRect(),ca=cancel.getBoundingClientRect(),va=validate.getBoundingClientRect();
   const criticalFits=heroPanel.right<=cr.left+1&&cr.right<=ar.left+1&&ca.bottom<=va.top+1&&va.bottom<=z.bottom+1&&ca.height>0&&va.height>0;
   const criticalState=critical.dataset.selected==='true'? !cancel.disabled||validate.disabled : validate.disabled;
   const radio=document.querySelector('.tf-transmission-band');const radioRect=radio.getBoundingClientRect();
   const radioFits=radioRect.bottom<=z.top+1&&radioRect.top>=0&&radioRect.height<=32&&radio.scrollHeight<=radio.clientHeight+1;
   const track=radio.querySelector('.tf-radio-track');const loop=getComputedStyle(track).animationIterationCount==='infinite'||getComputedStyle(track).animationName==='none';
   const layout=document.querySelector('.tf-combat-layout').getBoundingClientRect();const maxBoard=Math.abs(r.width-Math.min(layout.width,layout.height,550))<=2;
   return {width:r.width,height:r.height,top:r.top,left:r.left,bottom:r.bottom,consoleTop:z.top,consoleHeight:z.height,consoleBottom:z.bottom,criticalFits,criticalState,radioFits,loop,maxBoard,heroRatio,arsenalRows:rows.size,arsenalColumns:columns.size,heroFits,heroWidth:heroRect?.width??0,clipped,scroll:document.documentElement.scrollHeight,viewport:innerHeight};
  });
  const hud=await page.evaluate(()=>{
   const header=document.querySelector('.tf-command-header'),logo=header.querySelector('h1');
   const h=header.getBoundingClientRect(),l=logo.getBoundingClientRect();
   const gauge=document.querySelector('.tf-progress');
   const disabled=[...document.querySelectorAll('.tf-special-use:disabled')];
   const consoleNode=document.querySelector('.thunder-action-zone');
   return {logoOffset:Math.abs((h.left+h.right-l.left-l.right)/2),segments:gauge.children.length,gaugeHeight:gauge.getBoundingClientRect().height,disabledOpaque:disabled.every(n=>getComputedStyle(n).opacity==='1'&&getComputedStyle(n.closest('.tf-special-unit')).opacity==='1'),consoleBackground:getComputedStyle(consoleNode).backgroundImage};
  });
  assert.ok(hud.logoOffset<=2,'centered Thunderfighter logo '+JSON.stringify(hud));
  assert.equal(hud.segments,12);
  assert.ok(hud.gaugeHeight>=7,'readable progress segments');
  assert.ok(hud.disabledOpaque,'disabled controls must remain opaque');
  assert.ok(!hud.consoleBackground.includes('tf-bottom-console'),'console artwork must not run behind controls');
  const key=label.replace(/-confirm$/,'')+'-'+width+'x'+height;
  let matrix=tfGeometryByViewport.get(page);if(!matrix){matrix=new Map();tfGeometryByViewport.set(page,matrix);}
  const geometry=[result.left,result.top,result.width,result.height,result.consoleTop,result.consoleHeight];
  if(matrix.has(key))assert.deepEqual(geometry,matrix.get(key),'stable radar and console '+key);else matrix.set(key,geometry);
  console.log('TF V3.1',label,width,height,JSON.stringify(result));
  if(Math.abs(result.width-result.height)>1||result.top<0||result.bottom>height+1||result.arsenalRows!==2||result.arsenalColumns!==3||!result.criticalFits||!result.criticalState||!result.heroFits||!result.heroRatio||!result.radioFits||!result.loop||!result.maxBoard||result.clipped.length||result.consoleBottom>height+1||result.scroll>height+1)failures.push({width,height,...result});
 }
 await page.setViewportSize(original);
 assert.deepEqual(failures,[],'Thunderfighter V5 viewport matrix '+label);
}

async function waitForServer(){
  for(let i=0;i<100;i++){
    if(vite.exitCode!==null)throw new Error('Preview process exited: '+output);
    try{const r=await fetch(HOST);if(r.ok)return;}catch{}
    await new Promise(r=>setTimeout(r,150));
  }
  throw new Error('Production preview unavailable: '+output);
}
async function readSaved(page,id){
  return page.evaluate(async gameId=>{
    const db=await new Promise((resolve,reject)=>{
      const request=indexedDB.open('cardforge',1);
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    });
    try{return await new Promise((resolve,reject)=>{
      const tx=db.transaction('sessions','readonly');
      const r=tx.objectStore('sessions').get(gameId);
      r.onsuccess=()=>resolve(r.result ?? null);
      r.onerror=()=>reject(r.error);
    });}finally{db.close();}
  },id);
}
async function installSkydeckFixture(page, save, outcome){
  const target=outcome==='win'?'hearts-9':'hearts-13';
  const hand=['hearts-4','hearts-5','clubs-2','spades-3'];
  const old=save.state;
  const ids=[...old.playerDeck,...old.enemyDeck,...old.enemyLine.filter(Boolean),...old.hand,...old.discard,...old.enemyCapture];
  const state={...old,round:2,phase:'capture',outcome:'in-progress',hand,enemyDeck:[],enemyLine:[target,null,null,null],playerDeck:ids.filter(id=>id!==target&&!hand.includes(id)),discard:[],enemyCapture:[]};
  const fixture={...save,sessionId:save.sessionId+'-'+outcome,state};
  await page.evaluate(async fixture=>{
    const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('cardforge',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
    try{await new Promise((resolve,reject)=>{const tx=db.transaction('sessions','readwrite');tx.objectStore('sessions').put(fixture);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);});}finally{db.close();}
  },fixture);
  await page.reload();
  await page.locator('.sd-resumed').waitFor();
  return fixture;
}
async function waitSavedChanged(page,id,before){
  for(let i=0;i<100;i++){
    const current=await readSaved(page,id);
    if(current && JSON.stringify(current.state)!==JSON.stringify(before.state))return current;
    await new Promise(resolve=>setTimeout(resolve,75));
  }
  const notice=await page.locator(id==='gridcannon'?'.thunder-notice':'.grim-notice').allTextContents();
  throw new Error('No persisted engine transition after UI action: '+id+' / notice: '+notice.join(' | '));
}
async function interact(page,locator,mobile,key='Enter'){
  await locator.waitFor({state:'visible',timeout:15000});
  if(mobile)await locator.tap();
  else{
    // Keyboard activation does not auto-wait for enabled controls, unlike click/tap.
    // The real board starts disabled while its asynchronous IndexedDB lookup finishes.
    await locator.click({trial:true,timeout:15000});
    await locator.focus();
    await page.keyboard.press(key);
  }
}
async function ready(page){
  await page.locator('[data-offline-phase="ready"]').waitFor({state:"attached",timeout:30000}).catch(async()=>{
    await page.reload();
    await page.locator('[data-offline-phase="ready"]').waitFor({state:"attached",timeout:30000});
  });
  assert.equal(await page.evaluate(()=>!!navigator.serviceWorker.controller),true,'PWA must be controlled before offline claim');
  const probe=await page.evaluate(async()=>{
    const worker=navigator.serviceWorker.controller;
    return new Promise((resolve,reject)=>{
      const channel=new MessageChannel();
      const timeout=setTimeout(()=>reject(Error('SW probe timeout')),5000);
      channel.port1.onmessage=e=>{clearTimeout(timeout);resolve(e.data);};
      worker.postMessage({type:'CARDFORGE_CHECK_OFFLINE'},[channel.port2]);
    });
  });
  assert.equal(probe.ready,true,'full precache must be ready');
  assert.ok(probe.assetCount>=8);
  assert.match(probe.version,/^[a-f0-9]{8}$/);
  return probe;
}
const GAMES=[{id:'clear-the-dungeon',name:'Grim Delve',root:'.grim-board',actions:'.grim-hand button.grim-card',confirm:false},
 {id:'gridcannon',name:'Thunderfighter',root:'.thunder-board',actions:'.tf-target, .tf-scanner:not(:disabled), .thunder-actions button.secondary-action',confirm:true},
 {id:'loot-the-loop',name:'Midnight Syndicate',root:'.ms-board',actions:'.ms-actions button,.ms-decision-action',confirm:true}];

async function stalePreviewRecovery(){
 const context=await browser.newContext();
 try{
  const page=await context.newPage();
  // Install a deliberately stale worker on the same origin which serves the old launcher.
  writeFileSync('dist/legacy-preview-worker.js', `self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',e=>{if(e.request.mode==='navigate')e.respondWith(new Response('<html><body>OLD LAUNCHER</body></html>',{headers:{'Content-Type':'text/html'}}));});`);
  // Seed an ordinary same-origin page without running the real app registration.
  await page.route(HOST,route=>route.fulfill({contentType:'text/html',body:'<html><body>seed</body></html>'}));
  await page.goto(HOST);
  await page.evaluate(async()=>{await navigator.serviceWorker.register('/legacy-preview-worker.js');await navigator.serviceWorker.ready;});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.unroute(HOST);
  await page.reload();
  await page.getByText('OLD LAUNCHER').waitFor();
  await page.evaluate(()=>localStorage.setItem('preview-preserve','yes'));
  const version=readFileSync('dist/sw.js','utf8').match(/const CACHE_NAME = PREFIX [+] "([a-f0-9]{8})";/)?.[1];
  assert.ok(version);
  await openFreshPreview(context,page,HOST,version);
  assert.equal(await page.evaluate(()=>localStorage.getItem('preview-preserve')),'yes');
  await context.setOffline(true);
  await page.reload();await page.locator('.forge-gallery').waitFor();
 }finally{await context.close();rmSync('dist/legacy-preview-worker.js',{force:true});}
}
async function assertPaintedArt(page,selector,kind){
 const nodes=page.locator(selector);
 assert.ok(await nodes.count()>0,selector);
 for(const node of await nodes.all()){
  const value=await node.evaluate(async img=>{await img.decode();const r=img.getBoundingClientRect();const s=getComputedStyle(img);return {url:img.currentSrc,width:img.naturalWidth,visible:r.width>0&&r.height>0&&s.visibility==="visible"&&s.display!=="none"&&Number(s.opacity)>0};});
  assert.ok(value.visible&&value.width>0&&value.url.includes("/assets/"+kind+"/"),JSON.stringify(value));
 }
}
async function immersiveScreens(){
 for(const locale of ["fr","en"]) for(const viewport of [{width:320,height:568},{width:360,height:640},{width:390,height:844},{width:412,height:915},{width:768,height:1024},{width:844,height:390},{width:1024,height:768},{width:1920,height:1080}]){
  const context=await browser.newContext({viewport,locale:locale==="fr"?"fr-FR":"en-US",reducedMotion:"reduce",hasTouch:viewport.width<900});
  await context.addInitScript(chosen=>{if(location.origin==="http://127.0.0.1:4388")localStorage.setItem("cardforge.language.v1",chosen);},locale);
  try{
   const page=await context.newPage();await page.goto(HOST);await ready(page);
   await page.locator(".forge-grid button").last().waitFor();
   assert.equal(await page.locator(".forge-tile-scene").count(),5);
   assert.equal(await page.locator(".forge-tile-logo").count(),5);
   if(viewport.width<=600&&viewport.width<viewport.height){
     assert.ok(await page.locator(".forge-cover button").evaluateAll(nodes=>nodes.every(n=>n.getBoundingClientRect().width>=innerWidth*.85)),"portrait gallery must fill available width");
     assert.ok(await page.locator(".forge-gallery-header .brand").evaluate(n=>n.getBoundingClientRect().width>=innerWidth*.5),"gallery logo must be readable");
   }
   assert.equal(await page.getByRole("heading",{name:/Choisissez votre univers|Choose your universe/}).count(),0);
   assert.ok(await page.locator(".forge-cover button").evaluateAll(nodes=>nodes.every(n=>{const r=n.getBoundingClientRect();return Math.abs(r.width/r.height-2)<.06;})),"game tiles must be 2:1");
   assert.ok(await page.locator(".forge-settings-tile").evaluate(n=>{const r=n.getBoundingClientRect();return r.height>=44&&r.width/r.height>=2.8;}),"settings tile must be compact and touch accessible");
   await page.locator(".forge-tile-scene,.forge-tile-logo,.forge-settings-art").evaluateAll(nodes=>Promise.all(nodes.map(n=>n.decode())));
   assert.ok(await page.locator(".forge-home .offline-readiness[data-offline-phase=ready]").evaluate(n=>n.getBoundingClientRect().height<=1),"ready status must not occupy visible gallery space");
   assert.ok(await page.locator(".forge-home .offline-readiness").evaluate(n=>{
     const card=document.querySelector(".forge-cover");const before=card.getBoundingClientRect().top;
     const phase=n.dataset.offlinePhase,notice=n.dataset.offlineNotice;
     try{for(const p of ["installing","ready","reload-required","error"]){n.dataset.offlinePhase=p;n.dataset.offlineNotice="hidden";if(n.getBoundingClientRect().height>1||card.getBoundingClientRect().top!==before)return false;}
     for(const p of ["reload-required","error"]){n.dataset.offlinePhase=p;n.dataset.offlineNotice="visible";if(getComputedStyle(n).position!=="fixed"||card.getBoundingClientRect().top!==before)return false;}return true;
     }finally{n.dataset.offlinePhase=phase;n.dataset.offlineNotice=notice;}
   }),"offline status and warning must never shift gallery");
   assert.equal(await page.locator(".forge-home select, .forge-home .settings-button").count(),0);
   assert.equal(await page.locator(".forge-grid > :last-child").getAttribute("class"),"forge-settings-card");
   assert.equal(await page.locator(".forge-grid").evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(" ").length),viewport.width<600?1:viewport.width<1100?2:3);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"gallery must not scroll horizontally");
   await page.keyboard.press("Tab");
   await page.locator(".forge-cover button").first().focus();
   assert.ok(await page.locator(".forge-cover button").first().evaluate(n=>n.matches(":focus-visible")&&getComputedStyle(n).outlineStyle!=="none"),"keyboard focus must be visible");
   await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"}));
   const end=await page.locator(".forge-settings-tile").evaluate(n=>{const r=n.getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:innerHeight,scrollY,scrollHeight:document.documentElement.scrollHeight};});
   assert.ok(end.top>=0&&end.height-end.bottom>=79, "settings must be fully visible with bottom margin: "+JSON.stringify(end));
   assert.ok(await page.locator(".forge-settings-art").evaluate(n=>n.currentSrc.includes("settings-forge")||n.currentSrc.startsWith("data:image/svg+xml")),"dedicated settings art");
   if(viewport.width<600){assert.ok(await page.locator(".forge-cover button").evaluateAll(nodes=>nodes.every(n=>n.getBoundingClientRect().width>=innerWidth*.9)),"full-width portrait cards");}
   if(viewport.width===390){const {mkdirSync}=await import("node:fs");mkdirSync("ux-screenshots",{recursive:true});await page.screenshot({path:"ux-screenshots/cardforge-gallery-end-390-"+locale+".png"});}
   await page.locator(".forge-settings-tile").click();
   await page.locator(".settings-top-back").waitFor();
   assert.equal(await page.locator(".settings-top-back").count(),1);
   assert.equal(await page.locator(".forge-settings-footer").count(),0);
   assert.ok(await page.locator(".forge-settings-heading").evaluate(n=>{const r=n.getBoundingClientRect(),h=n.querySelector("h1").getBoundingClientRect();return Math.abs((h.left+h.right-r.left-r.right)/2)<2;}),"centered settings title");
   await page.locator('[data-settings-category="language"]').click();
   await page.locator("#settings-language").waitFor();
   await page.locator(".settings-top-back").click();
   await page.locator('[data-settings-category="audio"]').click();
   assert.equal(await page.getByRole("slider").count(),3);
   const music=page.locator("#musicVolume"),sounds=page.locator("#soundsVolume"),ambience=page.locator("#ambienceVolume");
   await ambience.fill("25");assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("cardforge.settings.v1")).ambienceVolume),25);await ambience.fill("0");
   await music.fill("0");await sounds.fill("35");
   assert.equal(await sounds.inputValue(),"35");await page.locator(".audio-preview").click();
   await sounds.fill("0");assert.ok(await page.locator(".audio-preview").isDisabled());
   await sounds.focus();await page.keyboard.press("ArrowRight");assert.equal(await sounds.inputValue(),"1");
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("cardforge.settings.v1")).soundsVolume),1);
   await sounds.fill("0");
   assert.equal(await page.locator(".volume-muted").count(),3);
   await sounds.fill("35");
   assert.equal(await page.locator(".volume-muted").count(),2);
   await page.locator(".settings-top-back").click();
   assert.match(await page.locator('[data-settings-category="audio"]').innerText(),/35 %/);
   await page.locator('[data-settings-category="audio"]').click();await page.locator("#soundsVolume").fill("0");await page.locator(".settings-top-back").click();
   await page.locator('[data-settings-category="comfort"]').click();
   await page.locator("#settings-animations").waitFor();
   await page.locator(".settings-top-back").click();
   await page.locator('[data-settings-category="privacy"]').click();
   assert.equal(await page.locator(".privacy-sensitive-zone").count(),1);
   await page.locator(".forge-privacy-details summary").first().click();
   assert.doesNotMatch(await page.locator(".privacy-panel").innerText(),/GitHub|Jira|IndexedDB|localStorage/i);
   await page.locator(".forge-privacy-details summary").first().click();
   assert.equal(await page.locator(".settings-top-back").count(),1);
   await page.locator(".inventory-details summary").click();
   assert.ok(await page.locator(".privacy-inventory li").count()>=7);
   await page.locator("details.privacy-action summary").first().click();
   await page.locator(".privacy-action button").first().click();
   await page.getByRole("alertdialog").waitFor();
   assert.ok(await page.locator(".privacy-confirm-actions button").first().evaluate(n=>document.activeElement===n));
   await page.locator(".privacy-confirm-actions button").first().click();
   assert.equal(await page.getByRole("alertdialog").count(),0);
   await page.locator(".settings-top-back").click();
   await page.locator('[data-settings-category="about"]').click();
   await page.locator(".settings-credits").click();
   await page.locator(".credits-page").waitFor();
   assert.equal(await page.locator("details.credits-item summary img").count(),5);
   await page.locator(".credits-page details").evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
   assert.doesNotMatch(await page.locator(".credits-page").innerText(),/GitHub|Jira|CAR-43|porteur du projet|project owner|jeu CardForge à venir|upcoming CardForge game/i);
   assert.equal(await page.locator('.credits-page a[href*="lmn24.atlassian.net"], .credits-page a[href*="github.com/JeanLamora75/CardForge"]').count(),0);
   assert.equal(await page.locator('.credits-page a[href*="licenses/fonts/"]').count(),5);
   await page.locator(".credits-page details").evaluateAll(nodes=>nodes.forEach(n=>n.open=false));
   await page.locator("details.credits-item summary").first().click();
   assert.ok(await page.locator("details.credits-item").first().getAttribute("open")!==null);
   await page.locator(".credits-page .settings-top-back").click();
   await page.locator('[data-settings-category="language"]').waitFor();
   await page.locator(".settings-top-back").click();
   await page.locator(".forge-gallery").waitFor();
   await assertPaintedArt(page,".forge-home > .forge-world-bg img",viewport.width>viewport.height?"worlds-landscape":"worlds");
   await assertPaintedArt(page,".forge-home > .forge-effect","effects");
   if(viewport.width===390||viewport.width===844) { const {mkdirSync}=await import("node:fs");mkdirSync("ux-screenshots",{recursive:true});await page.screenshot({path:"ux-screenshots/cardforge-"+viewport.width+"-"+locale+".png"}); }
   await page.locator(".forge-tile-scene").evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));});
   assert.ok(await page.locator(".forge-tile-scene").evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)));
   for(const id of ["gridcannon","clear-the-dungeon","loot-the-loop","card-capture","regicide"]){
    await page.goto(HOST+"#game/"+id);await page.locator(".forge-menu").waitFor();
    await page.locator(".forge-title img").evaluate(i=>i.decode());
    const family={"gridcannon":"Rajdhani","clear-the-dungeon":"Cinzel","loot-the-loop":"Josefin Sans","card-capture":"Alegreya SC","regicide":"Kaushan Script"}[id];
    await page.evaluate(async family=>{const node=document.querySelector(".forge-command span");const s=getComputedStyle(node);const faces=await document.fonts.load(s.fontWeight+" "+s.fontSize+' "'+family+'"',"Nouvelle partie Règles Statistiques Reprendre New game");if(!faces.length||faces.some(f=>f.status!=="loaded"))throw Error("font not loaded: "+family);},family);
    assert.ok(await page.locator(".forge-command span").evaluateAll((nodes,family)=>nodes.every(n=>{const s=getComputedStyle(n),r=n.getBoundingClientRect(),b=n.parentElement.getBoundingClientRect();return s.fontFamily.includes(family)&&r.left>=b.left&&r.right<=b.right&&r.top>=b.top&&r.bottom<=b.bottom&&n.scrollWidth<=n.clientWidth+1;}),family),"labels fit with themed font "+family);

    await assertPaintedArt(page,".forge-menu .forge-world-bg img",viewport.width>viewport.height?"worlds-landscape":"worlds");
    await assertPaintedArt(page,".forge-button-art","buttons");
    await assertPaintedArt(page,".forge-menu .forge-effect","effects");
    if(viewport.width===390||viewport.width===844) { const {mkdirSync}=await import("node:fs");mkdirSync("ux-screenshots",{recursive:true});await page.screenshot({path:"ux-screenshots/"+id+"-"+viewport.width+"-"+locale+".png"}); }
    assert.ok(await page.locator(".forge-command").evaluateAll(nodes=>nodes.every(n=>{const r=n.getBoundingClientRect();return r.top>=document.querySelector(".forge-title").getBoundingClientRect().bottom-1&&r.left>=0&&r.bottom<=Math.min(innerHeight,visualViewport?.height??innerHeight)-31&&r.right<=innerWidth+1&&r.height>=44;})),id+" commands fit "+JSON.stringify(viewport));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+2&&document.documentElement.scrollWidth<=innerWidth+2));
    if(viewport.width<viewport.height){
      const geometry=await page.locator(".forge-menu-actions").evaluate(n=>{const r=n.getBoundingClientRect();return {width:r.width,viewport:innerWidth,bottom:r.bottom,height:innerHeight};});
      assert.ok(Math.abs(geometry.width-Math.min(geometry.viewport*.9,540))<=2,JSON.stringify(geometry));
      assert.ok(geometry.bottom<=geometry.height-31,JSON.stringify(geometry));
    }
    assert.ok(await page.locator(".forge-button-art").evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).clipPath!=="none")),"button art must not expose rectangular corners");
    assert.equal(await page.locator(".forge-menu > .forge-return,.forge-menu-foot,.forge-credits").count(),0);
    assert.ok(await page.locator(".forge-title").evaluate((n,{id,portrait})=>{
      const r=n.getBoundingClientRect(),menu=n.closest(".forge-menu").getBoundingClientRect(),img=n.querySelector("img"),image=img.getBoundingClientRect(),style=getComputedStyle(img);
      const offset=r.x+r.width/2-innerWidth/2;
      if(portrait&&id==="loot-the-loop"){
        const safeProbe=document.createElement("div");
        safeProbe.style.paddingRight="env(safe-area-inset-right, 0px)";
        n.append(safeProbe);
        const safeRight=parseFloat(getComputedStyle(safeProbe).paddingRight)||0;
        safeProbe.remove();
        const margin=menu.right-r.right;
        return Math.abs(margin-Math.max(6,safeRight))<=1&&r.left>=menu.left&&image.right<=menu.right&&image.left>=menu.left&&image.top>=menu.top&&image.bottom<=menu.bottom&&img.naturalWidth>0&&img.naturalHeight>0&&style.objectFit==="contain"&&style.objectPosition==="100% 50%";
      }
      if(portrait&&id==="regicide")return Math.abs(offset-Math.min(innerWidth*.16,96))<=2&&r.right<=innerWidth;
      return r.left>=0&&Math.abs(offset)<2;
    },{id,portrait:viewport.width<viewport.height}),"logo placement per world");
    assert.equal(await page.locator(".forge-command").count(),5);
    await assertThreeRowMenu(page);
    assert.deepEqual(await page.locator(".forge-command span").allTextContents(),locale==="fr"?["Nouvelle partie","Apprendre","Règles","Statistiques","Retour"]:["New game","Learn","Rules","Statistics","Back"],"menu labels in selected language");
    await page.keyboard.press("Tab");
    await page.locator(".forge-command").first().focus();
    assert.ok(await page.locator(".forge-command").first().evaluate(n=>n.matches(":focus-visible")&&getComputedStyle(n).outlineStyle==="solid"),"visible keyboard focus");
    assert.match(await page.locator(".forge-command").last().textContent(),/^(Retour|Back)$/);
    assert.equal(await page.locator(".forge-command.primary-action").count(),1);
    if(viewport.width<=600&&viewport.width<viewport.height)assert.ok(await page.locator(".forge-menu-actions").evaluate(n=>n.getBoundingClientRect().width>=innerWidth*.85),"portrait commands must fill available width");
    assert.equal(await page.locator(".forge-command-back").count(),1);
    assert.ok(await page.locator(".forge-command.primary-action .forge-button-art").evaluate(n=>Number(getComputedStyle(n).opacity))>await page.locator(".forge-command-back .forge-button-art").evaluate(n=>Number(getComputedStyle(n).opacity)),"primary action must stand out from return");
    assert.ok(await page.locator(".forge-command").evaluateAll(nodes=>nodes.every(n=>{const r=n.getBoundingClientRect(),l=n.querySelector("span").getBoundingClientRect();return Math.abs((r.top+r.bottom-l.top-l.bottom)/2)<=2;})),"labels must be vertically centered");
    if(viewport.width<viewport.height) assert.ok(await page.locator(".forge-menu-actions").evaluate(n=>n.getBoundingClientRect().bottom<=innerHeight-31),"menu must leave room below commands");
    await page.locator(".forge-command").last().click();
    await page.locator(".forge-gallery").waitFor();
    await page.goto(HOST+"#game/"+id);await page.locator(".forge-menu").waitFor();


    await page.locator(".forge-command").filter({hasText:/Règles|Rules/i}).click();await page.locator(".context-page,.tfm-manual,.sd-manual,.gdm-book,.msm-manual").waitFor();
    if(id==="loot-the-loop"){
      const manual=page.locator(".msm-manual");
      await manual.locator(".msm-cover-copy button").click();
      assert.equal(await manual.locator(".msm-toc section>button").count(),8);
      await manual.locator(".msm-toc section>button").first().click();
      await manual.locator(".msm-page-links button").first().click();
      for(let n=0;n<24;n++){
        assert.equal(await manual.locator(".msm-pagination").textContent(),"Page "+(n+1)+"/24");
        for(const img of await manual.locator(".msm-body img").all())await img.evaluate(i=>i.decode());
        assert.ok(await manual.locator(".msm-nav").evaluate(n=>n.getBoundingClientRect().bottom<=innerHeight+1));
        if(n<23)await manual.locator(".msm-nav button").last().click();
      }
      assert.ok(await manual.locator(".msm-nav button").last().isDisabled());
      await manual.locator(".msm-nav button").nth(1).click();
      assert.equal(await manual.locator(".msm-toc section>button").count(),8);
    }
    if(id==="gridcannon"){
      const manual=page.locator(".tfm-manual"),toggles=manual.locator(".tfm-chapter-toggle");
      assert.equal(await toggles.count(),9);
      assert.equal(await manual.locator(".tfm-page-link:visible").count(),0);
      await toggles.nth(0).click();await toggles.nth(1).click();
      assert.equal(await manual.locator(".tfm-chapter-toggle[aria-expanded=true]").count(),1);
      await toggles.nth(0).click();await manual.locator(".tfm-page-link:visible").first().click();
      for(let n=0;n<33;n++){
        await page.evaluate(()=>document.fonts.ready);
        for(const img of await manual.locator(".tfm-content img").all())await img.evaluate(i=>i.decode());
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        const m=await manual.evaluate(el=>{const content=el.querySelector(".tfm-content"),dock=el.querySelector(".tfm-dock"),r=dock.getBoundingClientRect();return {density:content.dataset.density,overflow:content.dataset.overflow,extra:content.scrollHeight-content.clientHeight,scrollWidth:content.scrollWidth,width:content.clientWidth,bottom:r.bottom,font:parseFloat(getComputedStyle(content).fontSize)};});
        assert.ok(["normal","compact","adjusted"].includes(m.density),JSON.stringify(m));
        assert.ok(m.extra<=1||m.density==="adjusted",JSON.stringify(m));
        assert.ok(m.scrollWidth<=m.width+1&&m.bottom<=viewport.height+1&&m.font>=16,JSON.stringify({viewport,n,locale,m}));
        if(n===8&&viewport.height>=844&&viewport.width>=390)assert.ok(m.extra<=1,"Singularities page must fit on standard portrait");
        assert.match(await manual.locator(".tfm-pagination").textContent(),new RegExp("Page "+(n+1)+"/33"));
        if(n<32)await manual.locator(".tfm-nav button").last().click();
      }
    }

   }
   await context.setOffline(true);
   await page.goto(HOST+"#settings");await page.reload();await page.locator('[data-settings-category="audio"]').click();
   assert.equal(await page.locator("#soundsVolume").inputValue(),"0");
   await page.locator("#soundsVolume").fill("25");assert.equal(await page.locator("#soundsVolume").inputValue(),"25");
   await page.locator("#soundsVolume").fill("0");
   for(const [id,family] of Object.entries({"gridcannon":"Rajdhani","clear-the-dungeon":"Cinzel","loot-the-loop":"Josefin Sans","card-capture":"Alegreya SC","regicide":"Kaushan Script"})){
    await page.goto(HOST+"#game/"+id);await page.reload();await page.locator(".forge-title img").evaluate(i=>i.decode());
    assert.ok(await page.evaluate(async family=>{const s=getComputedStyle(document.querySelector(".forge-command span"));const faces=await document.fonts.load(s.fontWeight+" "+s.fontSize+' "'+family+'"',"Règles New game");return faces.length>0&&faces.every(f=>f.status==="loaded");},family),"offline font "+family);
   }
  }finally{await context.close();}
 }
}

async function assertThreeRowMenu(page){
  const geometry=await page.locator(".forge-menu-actions").evaluate(menu=>{
    const area=menu.getBoundingClientRect(),root=menu.closest(".forge-menu").getBoundingClientRect();
    const buttons=[...menu.querySelectorAll(".forge-command")].map(button=>{
      const r=button.getBoundingClientRect(),label=button.querySelector("span"),l=label.getBoundingClientRect();
      return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height,labelFits:l.left>=r.left-1&&l.right<=r.right+1&&l.top>=r.top-1&&l.bottom<=r.bottom+1&&label.scrollWidth<=label.clientWidth+1};
    });
    return {area:{x:area.x,right:area.right,width:area.width,bottom:area.bottom},bottom:root.bottom,buttons};
  });
  const {area,bottom,buttons:b}=geometry;
  const near=(a,b)=>Math.abs(a-b)<=1;
  assert.equal(b.length,5);
  assert.ok(near(b[0].x,area.x)&&near(b[0].right,area.right),"primary spans both columns");
  assert.ok(near(b[1].y,b[2].y)&&near(b[3].y,b[4].y)&&b[1].y>=b[0].bottom&&b[3].y>=b[1].bottom,"exactly three rows");
  assert.ok(near(b[1].x,b[3].x)&&near(b[2].x,b[4].x)&&b[2].x>b[1].right&&near(b[1].width,b[2].width),"two equal secondary columns");
  assert.ok(b.every(r=>r.height>=44&&near(r.height,b[0].height)&&r.labelFits),"equal accessible targets and unclipped labels");
  assert.ok(bottom-area.bottom>=31,"32px bottom safety margin");
}
async function journey(locale,mobile){
  const context=await browser.newContext({
    locale:locale==='fr'?'fr-FR':'en-US',
    viewport:mobile?{width:390,height:844}:{width:1365,height:850},
    ...(mobile?{hasTouch:true,isMobile:true,deviceScaleFactor:2}:{}),
  });
  // Persist the choice before React renders, but exercise the visible locale selector too.
  await context.addInitScript(chosen=>{
    if(location.origin==='http://127.0.0.1:4388')
      localStorage.setItem('cardforge.language.v1',chosen);
  },locale);
  const page=await context.newPage();
  const label=locale+(mobile?'/touch':'/keyboard');
  try{
    await page.goto(HOST);
    const probe=await ready(page);
    assert.equal(await page.locator('.forge-home select').count(),0);
    await interact(page,page.locator('.forge-settings-tile'),mobile);
    await page.locator('[data-settings-category="language"]').click();
    const select=page.locator('#settings-language');
    await select.selectOption(locale);
    await page.locator('.settings-top-back').click();
    await page.locator('.settings-top-back').click();
    await page.locator('.forge-gallery').waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'),locale);
    assert.equal(await page.getByRole('heading',{name:/Choisissez votre univers|Choose your universe/}).count(),0);
    assert.equal(await page.locator('.forge-gallery').getAttribute('aria-label'),locale==='fr'?'Galerie des jeux':'Game gallery');
    if(!mobile){
      await page.locator('.forge-gallery button').first().focus();
      await page.keyboard.press('Tab');
      assert.equal(await page.locator('.forge-gallery button').nth(1).evaluate(n=>document.activeElement===n),true,'Tab must advance to the next gallery control');
    }
    const saved={};
    for(const game of GAMES){
      await page.goto(HOST);
      const card=page.locator('.game-card').filter({has:page.getByRole('heading',{name:game.name})});
      await interact(page,card.getByRole('button'),mobile,'Enter');
      await interact(page,page.locator('.context-actions button.primary-action').first(),mobile,'Space');
      if(game.id!=='gridcannon'){
        await page.locator('.learning-intro').waitFor({state:'visible',timeout:15000});
        await interact(page,page.locator('.learning-intro button.secondary-action').first(),mobile);
      }
      await page.locator(game.root).waitFor({state:'visible',timeout:20000});
      const first=page.locator(game.root+' button.primary-action').filter({hasText:/Commencer une partie|Start a game|Start playing/}).first();
      await interact(page,first,mobile);
      await page.locator(game.actions).first().waitFor({state:'visible',timeout:15000}).catch(async error=>{
        const diagnostic=await page.evaluate(()=>({
          url:location.href,
          thunderNotice:document.querySelector('.thunder-notice')?.textContent,
          grimNotice:document.querySelector('.grim-notice')?.textContent,
          thunderMetrics:document.querySelector('.thunder-metrics')?.textContent,
          startButtons:[...document.querySelectorAll('button.primary-action')].map(b=>b.textContent?.trim()),
          visibleActions:document.querySelectorAll('.thunder-actions button').length,
          intro:document.querySelector('.learning-intro')?.textContent,
          mode:document.querySelector('.learning-mode')?.textContent,
        }));
        throw new Error('No executable UI actions for '+game.name+': '+JSON.stringify(diagnostic),{cause:error});
      });
      if(game.id==='gridcannon'){
        assert.equal(await page.locator('.thunder-grid .thunder-pile').count(),9);
        assert.equal(await page.locator('.thunder-battlefield .thunder-slot').count(),12);
        assert.equal(await page.locator('.thunder-metrics>span').count(),3);
        assert.equal(await page.locator('.tf-command-header').count(),1);
        assert.equal(await page.locator('.topbar').count(),0);
        assert.ok(await page.locator('.thunder-pile,.thunder-slot').evaluateAll(nodes=>Math.max(...nodes.map(n=>n.getBoundingClientRect().height))-Math.min(...nodes.map(n=>n.getBoundingClientRect().height))<=1),'stable board cells');
        assert.equal(await page.locator('.thunder-id,.thunder-command-page .status').count(),0);
        assert.doesNotMatch(await page.locator('.thunder-metrics').innerText(),/Cartes physiques|physical cards/i);
        assert.ok(await page.locator('.thunder-battlefield').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&document.documentElement.scrollWidth<=innerWidth+2;}));
        assert.ok(await page.locator('.thunder-battlefield').evaluate(n=>{const r=n.getBoundingClientRect(),c=document.querySelector('.thunder-action-zone').getBoundingClientRect();return r.bottom<=c.top||r.right<=c.left;}));
      }
      const before=await readSaved(page,game.id);
      assert.ok(before,'start must persist '+game.name);
      if(game.id==='gridcannon'){
        const card=page.locator('.thunder-grid .tf-tactical').first();
        const id=await card.getAttribute('data-card-id');
        assert.ok(await card.locator('img.tf-ship').evaluate(img=>img.complete&&img.naturalWidth>0));
        const artwork=await card.locator('img.tf-ship').getAttribute('src');
        assert.match(artwork,/art\/thunderfighter\/ships\/.*\.webp$/);
        assert.equal(await card.locator('.tf-alliance').count(),1);
        await interact(page,card,mobile);
        const detail=page.locator('.tf-card-detail[open]');await detail.waitFor();
        assert.equal(await detail.getAttribute('data-card-id'),id);
        assert.equal(await detail.locator('img.tf-ship').getAttribute('src'),artwork);
        assert.equal(await detail.locator('.tf-alliance').count(),1);
        assert.equal(await detail.getByRole('button',{name:locale==='fr'?'Fermer la carte':'Close card'}).count(),1);
        assert.deepEqual(await readSaved(page,game.id),before,'inspection must not write');
        if(mobile)await detail.getByRole('button').click();else await page.keyboard.press('Escape');
        await detail.waitFor({state:'detached'});
        await page.waitForFunction(id=>document.activeElement?.getAttribute('data-card-id')===id,id);
        assert.deepEqual(await readSaved(page,game.id),before);
      }
      if(game.id==='loot-the-loop'){
        assert.equal(await page.locator('.ms-top .ms-hidden').count(),2);
         assert.equal(await page.locator('.ms-header').count(),1);
         assert.equal(await page.locator('.topbar').count(),0);
         const originalViewport=page.viewportSize();
         for(const viewport of [{width:320,height:568},{width:360,height:640},{width:390,height:844},{width:412,height:915},{width:768,height:1024},{width:844,height:390},{width:1024,height:768},{width:1920,height:1080}]){
           await page.setViewportSize(viewport);
           assert.ok(await page.evaluate(()=>{
             const route=document.querySelector('.ms-route');
             const controls=[...document.querySelectorAll('.ms-actions button,.ms-counter-link,.ms-header button')];
             return document.documentElement.scrollHeight<=innerHeight+2&&document.documentElement.scrollWidth<=innerWidth+2&&route.scrollHeight>route.clientHeight&&controls.every(n=>{const r=n.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1&&r.height>=44;});
           }), 'Midnight Syndicate: viewport fits and only route scrolls '+JSON.stringify(viewport));
           await page.locator('.ms-top img').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));});
           assert.equal(await page.locator('.ms-hidden .ms-card-art').count(),0);
           assert.equal(await page.locator('.ms-notes .ms-card').count(),3);
           assert.equal(await page.locator('.ms-footer').count(),0);
           assert.equal(await page.locator('.ms-counter-link').count(),3);
           assert.ok(await page.evaluate(()=>{
             const rect=n=>n.getBoundingClientRect(),layout=document.querySelector('[data-ms-zone="layout"]'),route=document.querySelector('.ms-route-niche'),play=document.querySelector('[data-ms-zone="play"]');
             const within=(a,b)=>a.left>=b.left-1&&a.top>=b.top-1&&a.right<=b.right+1&&a.bottom<=b.bottom+1;
             const l=rect(layout),r=rect(route),p=rect(play);
             return within(r,l)&&within(p,l)&&Math.abs(r.top-p.top)<=1&&Math.abs(r.bottom-p.bottom)<=1&&r.right<=p.left+1&&[...play.querySelectorAll('.ms-exploration,.ms-controls,.ms-decision,.ms-decision-action,.ms-notes .ms-card')].every(n=>within(rect(n),p))&&play.scrollHeight<=play.clientHeight+1;
           }),'Midnight modular niches must share height and contain all controls');
           const {mkdirSync}=await import("node:fs");mkdirSync("ux-screenshots/midnight-layout",{recursive:true});
           const board=page.locator('.ms-board');await board.evaluate(n=>n.setAttribute('data-ms-debug','true'));
           await page.screenshot({path:"ux-screenshots/midnight-layout/"+locale+"-"+(mobile?"touch":"desktop")+"-"+viewport.width+"x"+viewport.height+"-zones.png"});
           await board.evaluate(n=>n.removeAttribute('data-ms-debug'));
           assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.ms-route-niche,.ms-play-niche,.ms-counters')].every(n=>getComputedStyle(n).borderImageSource==='none')));
           assert.equal(await page.locator('.ms-frame-corner').count(),8);
           const frameGeometry=()=>page.locator('.ms-route-niche,.ms-play-niche,.ms-counters').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return [r.x,r.y,r.width,r.height,getComputedStyle(n).borderImageSource];}));
           const stable=await frameGeometry();
           await page.locator('.ms-route').evaluate(n=>n.scrollTop=200);
           await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
           assert.deepEqual(await frameGeometry(),stable,'frames must not move during route scroll');
           await page.locator('.ms-route').evaluate(n=>n.scrollTop=0);
           await page.screenshot({path:"ux-screenshots/midnight-layout/"+locale+"-"+(mobile?"touch":"desktop")+"-"+viewport.width+"x"+viewport.height+"-clean.png"});


           for(const target of ['route','loot','evidence']){
             await page.locator('.ms-counter-link[data-inspection="'+target+'"]').click();
             const dossier=page.locator('.ms-dossier[open]');await dossier.waitFor();
             const {mkdirSync}=await import("node:fs");mkdirSync("ux-screenshots/midnight-navigation",{recursive:true});await page.screenshot({path:"ux-screenshots/midnight-navigation/"+locale+"-"+viewport.width+"-"+target+".png"});
             assert.equal(await dossier.locator('.ms-hidden .ms-card-art').count(),0);
             await dossier.locator('.ms-dossier-close').click();await dossier.waitFor({state:"hidden"});
           }
           assert.ok(await page.locator('.ms-notes .ms-card').evaluateAll(cards=>cards.every(c=>{const r=c.getBoundingClientRect();return r.width>=20&&r.height>=35&&r.bottom<=innerHeight;})), 'All three notes must retain visible dimensions');
           assert.ok(await page.evaluate(()=>{const nodes=['.ms-top','.ms-notes','.ms-actions','.ms-footer'].map(s=>document.querySelector(s)).filter(Boolean).map(n=>n.getBoundingClientRect());return nodes.every((a,i)=>nodes.slice(i+1).every(b=>a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1));}), 'Board regions must not overlap');
           await page.locator('.ms-header img,.ms-counter img').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));});
           await page.locator('.ms-board-picture img,.ms-panel-skin,.ms-heading-skin,.ms-button-skin,.ms-action-icon,.ms-route-link').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));if(imgs.some(i=>!i.naturalWidth))throw Error('Missing board artwork');});
           assert.ok(await page.locator('.ms-counter span').first().evaluate(n=>getComputedStyle(n).backgroundColor==='rgba(0, 0, 0, 0)'));
           await page.screenshot({path:'ux-screenshots/ms-'+locale+'-'+(mobile?'touch':'desktop')+'-'+viewport.width+'-hidden.png'});
           await page.locator('.ms-route').evaluate(n=>n.scrollTop=n.scrollHeight);
           assert.ok(await page.locator('.ms-route').evaluate(n=>n.scrollTop>0));
           await page.locator('.ms-route').evaluate(n=>n.scrollTop=0);
         }
         if(originalViewport)await page.setViewportSize(originalViewport);
        const msAction=page.locator(game.actions).first();
        await interact(page,msAction,mobile);
        await waitSavedChanged(page,game.id,before);
        assert.equal(await page.locator('.ms-confirm-overlay').count(),0,'ordinary actions must not request confirmation');
      }else if(game.confirm){
        await page.evaluate(()=>localStorage.setItem('cardforge.learning.v1.gridcannon',JSON.stringify({choice:'learn',hintsEnabled:true})));
        await page.reload();await page.locator('.thunder-board.tf-live:not(.tf-training)').waitFor();
        assert.deepEqual(await readSaved(page,game.id),before,'remembered tutorial must not override resume');
        const help=page.locator('.tf-help-toggle');
        const dialog=page.locator('.tf-game-help');
        await interact(page,help,mobile);await dialog.waitFor({state:'visible'});
        await dialog.locator('.tfm-manual').waitFor({state:'visible'});
        await dialog.locator('.tfm-chapter-toggle').first().click();
        await dialog.locator('.tfm-page-link:visible').first().click();
        assert.match(await dialog.locator('.tfm-pagination').textContent(),/Page 1\/33/);
        await interact(page,dialog.locator('.tf-dialog-close'),mobile);
        await dialog.waitFor({state:'hidden'});
        assert.deepEqual(await readSaved(page,game.id),before,'closing help must not change save');
        await interact(page,help,mobile);await dialog.waitFor({state:'visible'});
        await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
        assert.deepEqual(await readSaved(page,game.id),before,'Escape must preserve save');
        await interact(page,help,mobile);await dialog.waitFor({state:'visible'});
        await interact(page,dialog.getByRole('button',{name:/^Tutoriel$|^Tutorial$/}),mobile);
        await page.locator('.thunder-board.tf-training .tf-training-guide').waitFor();
        await thunderScreens(page,label+'-tutorial');
        assert.deepEqual(await readSaved(page,game.id),before,'tutorial must not alter ordinary save');
        await interact(page,help,mobile);await dialog.waitFor({state:'visible'});
        await interact(page,dialog.getByRole('button',{name:/Jouer librement|Play freely/}),mobile);
        await page.locator('.thunder-board.tf-live:not(.tf-training)').waitFor();
        assert.deepEqual(await readSaved(page,game.id),before,'exit tutorial restores ordinary save');
        assert.equal(await page.locator('.tf-special-console').count(),1);
        const target=page.locator('.tf-target').first();
        const direct=await target.count()>0;
        const action=direct?target:page.locator(game.actions).first();
        const source=page.locator('.tf-current-card .tf-tactical').first();
        const geometry=()=>page.locator('.thunder-battlefield').evaluate(n=>{const r=n.getBoundingClientRect(),c=document.querySelector('.thunder-confirm')?.getBoundingClientRect(),cells=[...n.querySelectorAll('.thunder-slot,.thunder-pile')].map(e=>{const b=e.getBoundingClientRect();return [b.width,b.height]});return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,confirm:c?.bottom??0,scroll:document.documentElement.scrollHeight,viewport:innerHeight,cells};});
        await thunderScreens(page,label+'-initial');
        assert.equal(await page.locator('.tf-console-scroll').count(),0);
        assert.ok(await page.locator('.thunder-action-zone').evaluate(n=>getComputedStyle(n).overflowY==='visible'),'console must not clip');
        const original=await geometry();
        assert.equal(await page.locator('[data-equipment-id]').count(),6,'six stable tactical equipment slots');
        if(before.state.pendingFigures.length||before.state.phase==='replacement-offer'||before.state.pendingNumeric&&direct&&await target.getAttribute('data-target-kind')==='pile'||!direct){
          await interact(page,action,mobile);
          if(before.state.phase==='replacement-offer'&&direct){
            await page.locator('.thunder-confirm[data-selected=true]').waitFor();
            await interact(page,page.locator('.thunder-confirm button.primary-action'),mobile);
          }else{
            await waitSavedChanged(page,game.id,before);
            assert.equal(await page.locator('.thunder-confirm[data-selected=true]').count(),0,'routine action commits directly');
          }
        }else{
        if(direct&&await source.count()){
          const src=await source.boundingBox(),dest=await target.boundingBox();
          assert.ok(src&&dest);
          const dragTo=async(x,y)=>{
            const sx=src.x+src.width/2,sy=src.y+src.height/2;
            if(mobile){const cdp=await page.context().newCDPSession(page);try{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:sx,y:sy}]});for(let i=1;i<=24;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:sx+(x-sx)*i/24,y:sy+(y-sy)*i/24}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}finally{await cdp.detach();}}
            else{await page.mouse.move(sx,sy);await page.mouse.down();await page.mouse.move(x,y,{steps:24});await page.mouse.up();}
          };
          await dragTo(2,2);
          assert.equal(await page.locator('.thunder-confirm[data-selected=true]').count(),0);
          assert.deepEqual(await readSaved(page,game.id),before,'invalid drop must not write');
          const currentDest=await target.boundingBox();assert.ok(currentDest);
          await dragTo(currentDest.x+currentDest.width/2,currentDest.y+currentDest.height/2);
          try{await page.locator('.thunder-confirm[data-selected=true]').waitFor({timeout:10000});}catch(error){await page.screenshot({path:'ux-screenshots/tf-drag-failure-'+locale+'-'+(mobile?'touch':'mouse')+'.png'});throw error;}
          assert.equal(await page.locator('.tf-card-detail[open]').count(),0,'drag must not open card details');
          assert.deepEqual(await readSaved(page,game.id),before,'drop must not write');
        }else await interact(page,action,mobile);
        if(direct)assert.equal(await target.getAttribute('aria-pressed'),'true');
        if(direct&&before.state.pendingNumeric){const projected=page.locator('.tf-drop-preview');if(await projected.count()){assert.equal(await projected.getAttribute('data-preview-id'),before.state.pendingNumeric);assert.ok(await projected.locator('.tf-card-corner strong').innerText());}}
        await thunderScreens(page,label+'-confirm');
        const selectedGeometry=await geometry();
        assert.ok(Math.abs(original.w-original.h)<=1,'square board');
        assert.equal(original.cells.length,21);
        assert.ok(original.cells.every(([w,h])=>Math.abs(w-h)<=1&&Math.abs(w-original.cells[0][0])<=1),'identical square cells');
        assert.deepEqual([selectedGeometry.x,selectedGeometry.y,selectedGeometry.w,selectedGeometry.h],[original.x,original.y,original.w,original.h],'board must not move during preview');
        assert.ok(selectedGeometry.scroll<=selectedGeometry.viewport+1,'no document scrolling');
        await page.locator('.thunder-confirm[data-selected=true]').waitFor({state:'visible'});
        if(mobile){assert.ok(await page.locator('.thunder-battlefield').evaluate(n=>{const r=n.getBoundingClientRect(),c=document.querySelector('.thunder-confirm').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&c.top>=0&&c.bottom<=innerHeight+1;}),'board and confirmation visible together');}
        const onCancel=await readSaved(page,game.id);
        assert.deepEqual(onCancel,before,'Thunderfighter preview must not write');
        await interact(page,page.locator('.thunder-confirm button.back-link'),mobile);
        assert.deepEqual(await readSaved(page,game.id),before,'cancel must not write');
        if(direct)assert.equal(await target.getAttribute('aria-pressed'),'false');
        await interact(page,action,mobile);
        await interact(page,page.locator('.thunder-confirm button.primary-action'),mobile);
        }
      }else{
        await interact(page,page.locator(game.actions).first(),mobile);
        await page.locator('.grim-actions button.secondary-action').first().waitFor({state:'visible'});
        const discard=page.locator('.gd-footer button.secondary-action');
        await interact(page,discard,mobile);
        await interact(page,page.locator('.gd-discard-dialog button.primary-action'),mobile);
        assert.deepEqual(await readSaved(page,game.id),before,'discard cancellation must preserve the saved state');
        await interact(page,discard,mobile);
        await interact(page,page.locator('.gd-discard-dialog button.secondary-action'),mobile);
      }
      let after=await waitSavedChanged(page,game.id,before);
      if(game.id==='gridcannon'){
        const draw=page.locator('.tf-scanner:not(:disabled)').filter({hasText:/Révéler la prochaine carte|Reveal next card/});
        if(await draw.count()===1){
          const bounds=()=>page.locator('.thunder-battlefield').evaluate(n=>{const r=n.getBoundingClientRect();return [r.x,r.y,r.width,r.height];});
          const drawBounds=await bounds();
          await interact(page,draw,mobile);
          after=await waitSavedChanged(page,game.id,after);
          assert.equal(await page.locator('.thunder-confirm[data-selected=true]').count(),0,'ordinary draw requires one interaction');
          assert.deepEqual(await bounds(),drawBounds,'draw must not resize or shift board');
        }
      }
      assert.ok(after,'action must leave a saved game');
      assert.notDeepEqual(after.state,before.state,'UI action must persist a different real-engine state for '+game.name);
      saved[game.id]=after;
      await page.goto(HOST+'#game/'+game.id);
      await page.locator('.forge-menu[data-saved="yes"]').waitFor();
      assert.equal(await page.locator('.forge-command').count(),5);
      await assertThreeRowMenu(page);
      assert.ok(await page.locator('.forge-command').evaluateAll(nodes=>nodes.every(n=>{const r=n.getBoundingClientRect();const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.top>=document.querySelector(".forge-title").getBoundingClientRect().bottom-1&&r.bottom<=Math.min(innerHeight,visualViewport?.height??innerHeight)-31&&r.height>=44&&!!e&&n.contains(e);})), 'saved menu: all five commands must fit and be clickable');
      if(mobile){const {mkdirSync}=await import('node:fs');mkdirSync('ux-screenshots',{recursive:true});await page.screenshot({path:'ux-screenshots/'+game.id+'-saved-'+locale+'.png'});}
      await page.goto(HOST+'#game/'+game.id+'/board');
      await page.locator(game.root).waitFor();

      if(game.id==='loot-the-loop'){
        assert.deepEqual(after.state.deck.map(c=>c.id),before.state.deck.map(c=>c.id));
        assert.ok(after.state.deck.slice(0,2).every(c=>c.faceUp));
        await page.locator('.ms-board').getByText(/Partie reprise · sauvegarde locale|Game resumed · local save/).waitFor();
        assert.deepEqual(await readSaved(page,game.id),after,'Midnight Syndicate resume must preserve the committed action');
        // Install a deterministic legal board, exercise real pointer gestures, then restore the original save.
        const msViewport=page.viewportSize();
        const fixture={...after,state:{...after.state,deck:[...['hearts-2','clubs-3'].map(id=>({id,faceUp:true})),...after.state.deck.filter(c=>!['hearts-2','clubs-3'].includes(c.id)).map(c=>({...c,faceUp:false}))]}};
        async function writeMsSave(save){
          await page.evaluate(async save=>{const db=await new Promise((resolve,reject)=>{const q=indexedDB.open('cardforge',1);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});try{await new Promise((resolve,reject)=>{const tx=db.transaction('sessions','readwrite');tx.objectStore('sessions').put(save);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);});}finally{db.close();}},save);
          await page.reload();await page.locator('.ms-top .ms-visible').first().waitFor();
        }
        async function msDrag(source,target){
          const a=await source.boundingBox(),b=await target.boundingBox();assert.ok(a&&b);
          const x=a.x+a.width/2,y=a.y+a.height/2,xx=b.x+b.width/2,yy=b.y+b.height/2;
          if(mobile){
            const cdp=await page.context().newCDPSession(page);
            try{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
              for(let n=1;n<=8;n++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(xx-x)*n/8,y:y+(yy-y)*n/8}]});
              await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
            }finally{await cdp.detach();}
          }else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(xx,yy,{steps:8});await page.mouse.up();}
        }
        await page.setViewportSize({width:390,height:844});
        await writeMsSave(fixture);
        for(const viewport of [{width:390,height:844},{width:844,height:390},{width:360,height:640}]){
          await page.setViewportSize(viewport);
          assert.equal(await page.locator('.ms-top .ms-card-frame').count(),0);
          assert.ok(await page.locator('.ms-decision-copy,.ms-decision-effect,.ms-decision-action').evaluateAll(nodes=>nodes.every(n=>{const r=n.getBoundingClientRect(),p=n.closest('.ms-decision').getBoundingClientRect();return n.scrollHeight<=n.clientHeight+1&&n.scrollWidth<=n.clientWidth+1&&r.bottom<=p.bottom+1&&getComputedStyle(n).overflowY!=='auto';})), 'decision text must fit without scrolling '+JSON.stringify(viewport));
          await page.screenshot({path:'ux-screenshots/ms-decision-'+locale+'-'+(mobile?'touch':'desktop')+'-'+viewport.width+'.png'});
        }
        await page.setViewportSize({width:390,height:844});
        await page.locator('.ms-route').evaluate(n=>n.scrollTop=400);
        await page.reload();await page.locator('.ms-decision-action').first().waitFor();
        assert.equal(await page.locator('.ms-route').evaluate(n=>n.scrollTop),0,'resume must show current position');
        assert.equal(await page.locator('.ms-decision-action').count(),2);
        assert.equal(await page.locator('.ms-route-action').count(),2);
        assert.equal(await page.locator('.ms-decision-medallion').count(),0);
        assert.deepEqual(await page.locator('.ms-decision-action').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.distance))),[2,3]);
        assert.equal(await page.locator('.ms-actions [data-action="look-around"]').count(),0);
        for(const [width,height] of [[320,568],[360,640],[390,844],[412,915],[768,1024],[844,390],[1024,768],[1920,1080]]){
          await page.setViewportSize({width,height});
          await page.locator('.ms-advance-car').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
          for(const selector of ['.ms-decision-identity','.ms-decision-title','.ms-decision-copy>.ms-panel-icon','.ms-narrative']){
            const boxes=await page.locator(selector).evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return [r.top,r.bottom];}));
            assert.equal(boxes.length,2);
            assert.ok(boxes[0].every((x,i)=>Math.abs(x-boxes[1][i])<=1)||selector==='.ms-decision-title'||selector==='.ms-narrative','shared row bounds '+selector);
            assert.ok(Math.abs(boxes[0][0]-boxes[1][0])<=1,'shared row start '+selector);
          }
          await page.screenshot({path:'ux-screenshots/ms-panel-aligned-'+locale+'-'+(mobile?'touch':'desktop')+'-'+width+'x'+height+'.png'});
          await interact(page,page.locator('.ms-route-action').first(),mobile);
          await page.locator('.ms-route-preview[data-ready=true]').waitFor();
          assert.deepEqual(await readSaved(page,game.id),fixture,'preview cannot mutate save');
          assert.equal(await page.locator('.ms-route-stop.ms-destination').getAttribute('data-route-position'),'2');
          assert.equal(await page.locator('.ms-route-stop.ms-hidden .ms-card-art').count(),0);
          assert.ok(await page.locator('.ms-route-preview').evaluate(n=>{const r=n.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&document.documentElement.scrollHeight<=innerHeight+2;}));
          await page.screenshot({path:'ux-screenshots/ms-route-'+locale+'-'+(mobile?'touch':'desktop')+'-'+width+'x'+height+'.png'});
          await page.locator('.ms-route-preview button').click();
          await page.locator('.ms-route-preview').waitFor({state:'detached'});
          assert.equal(await page.locator('.ms-route').evaluate(n=>n.scrollTop),0);
        }
        await page.setViewportSize({width:390,height:844});
        await msDrag(page.locator('.ms-top .ms-draggable').first(),page.locator('.ms-header h1'));
        await page.locator('.ms-drag-ghost').waitFor({state:'detached'});
        assert.deepEqual(await readSaved(page,game.id),fixture,'invalid drop must preserve saved state');
        await msDrag(page.locator('.ms-top .ms-draggable').first(),page.locator('.ms-notes .ms-empty').first());
        const marked=await waitSavedChanged(page,game.id,fixture);
        assert.equal(marked.state.notes.length,fixture.state.notes.length+1);
        assert.equal(marked.state.notes.at(-1).id,'hearts-2');
        assert.equal(await page.locator('.ms-confirm-overlay').count(),0);
        await page.locator('.ms-notes .ms-draggable').first().waitFor();
        await page.screenshot({path:'ux-screenshots/ms-direct-'+locale+'-'+(mobile?'touch':'desktop')+'.png'});
        await page.waitForTimeout(320);
        await msDrag(page.locator('.ms-notes .ms-draggable').first(),page.locator('.ms-top .ms-decision-identity').first());
        const returned=await waitSavedChanged(page,game.id,marked);
        assert.equal(returned.state.notes.length,fixture.state.notes.length);
        assert.equal(returned.state.deck[0].id,'hearts-2');
        assert.equal(await page.locator('.ms-confirm-overlay').count(),0);
        assert.equal(await page.locator('.ms-actions [data-action="mark-path"],.ms-actions [data-action="return-to-path"]').count(),0);
        await writeMsSave(fixture);
        const keyboardCard=page.locator('.ms-top .ms-draggable').first();
        assert.equal(await keyboardCard.getAttribute('aria-keyshortcuts'),'Shift+Enter');
        await keyboardCard.focus();await page.keyboard.press('Shift+Enter');
        const keyboardMarked=await waitSavedChanged(page,game.id,fixture);
        assert.equal(keyboardMarked.state.notes.at(-1).id,'hearts-2');
        await page.waitForTimeout(320);
        await page.locator('.ms-notes .ms-draggable').first().focus();await page.keyboard.press('Shift+Enter');
        const keyboardReturned=await waitSavedChanged(page,game.id,keyboardMarked);
        assert.equal(keyboardReturned.state.deck[0].id,'hearts-2');
        assert.equal(keyboardReturned.state.notes.length,fixture.state.notes.length);
        await writeMsSave(after);
        if(msViewport)await page.setViewportSize(msViewport);
        await page.locator('.ms-header .settings-button').click();
        await page.locator('[data-settings-category="language"]').click();
        await select.selectOption(locale==='fr'?'en':'fr');
        assert.equal(await page.locator('html').getAttribute('lang'),locale==='fr'?'en':'fr');
        assert.deepEqual(await readSaved(page,game.id),after,'switching language must not alter game state');
        await select.selectOption(locale);
        await page.locator('.settings-top-back').click();
        await page.locator('.settings-top-back').click();
      }
      await page.goto(HOST+'#game/'+game.id+'/rules');
      await page.getByRole('heading',{name:game.id==='gridcannon'?/Manuel de l’Amiral|Admiral’s manual/:game.id==='loot-the-loop'?/Dossier d’enquête|Investigation dossier/:/Règles et mécanismes|Rules and mechanics/}).waitFor();
      assert.equal(await page.locator('html').getAttribute('lang'),locale);
    }
    // Grim Delve inspection must not change the saved game or reveal hidden monsters.
    await page.goto(HOST+'#game/clear-the-dungeon/board');
    const gd=page.locator('.grim-board');
    await gd.locator('.gd-monster-stack .grim-card').first().waitFor();
    const gdBefore=await readSaved(page,'clear-the-dungeon');
    const gdViewport=page.viewportSize();
    for(const viewport of [{width:590,height:890},{width:390,height:844}]){
      await page.setViewportSize(viewport);
      await gd.locator('.grim-hand .grim-card').first().waitFor();
      const measure=()=>gd.locator('.gd-footer').evaluate(n=>({height:n.getBoundingClientRect().height,bottom:n.getBoundingClientRect().bottom,scroll:document.documentElement.scrollHeight,viewport:innerHeight}));
      const before=await measure();
      assert.ok(before.scroll<=before.viewport+2&&before.bottom<=before.viewport+1,JSON.stringify({viewport,before}));
      await interact(page,gd.locator('.grim-hand .grim-card').first(),mobile);
      await gd.locator('.gd-footer[data-contextual=true]').waitFor();
      const after=await measure();
      assert.ok(after.scroll<=after.viewport+2&&after.bottom<=after.viewport+1,JSON.stringify({viewport,after}));
      assert.ok(Math.abs(before.height-after.height)<=1,'contextual footer height');
      await interact(page,gd.locator('.gd-footer button.primary-action'),mobile);
      assert.deepEqual(await readSaved(page,'clear-the-dungeon'),gdBefore);
      assert.ok(await gd.locator('.grim-card .gd-card-suit').evaluateAll(nodes=>nodes.every(n=>!/[♥♦♣♠]/u.test(n.textContent??''))));
      assert.ok(await gd.locator('.grim-card:not([data-faction="joker"]) .gd-card-suit img').count()>0);
    }
    if(gdViewport)await page.setViewportSize(gdViewport);

    assert.equal(await gd.locator('.gd-inspect-button').count(),0,'no visible inspection controls');
    const inspectCard=gd.locator('.gd-monster-stack .grim-card').first();
    await inspectCard.focus();
    await page.keyboard.press('i');
    await gd.locator('dialog[open]').waitFor();
    assert.equal(await gd.locator('dialog .gd-inspection-art img').count(),2);
    assert.deepEqual(await readSaved(page,'clear-the-dungeon'),gdBefore);
    await interact(page,gd.locator('dialog header button'),mobile);
    await gd.locator('dialog').waitFor({state:'detached'});
    assert.deepEqual(await readSaved(page,'clear-the-dungeon'),gdBefore);
    assert.equal(await gd.locator('.gd-hidden-cards button').count(),0);
    await inspectCard.click({button:'right',force:true});
    await gd.locator('dialog[open]').waitFor();
    await page.keyboard.press('Escape');
    await gd.locator('dialog').waitFor({state:'detached'});
    assert.deepEqual(await readSaved(page,'clear-the-dungeon'),gdBefore);
    assert.equal(await gd.locator('.grim-hand').evaluate(node=>getComputedStyle(node).justifyContent),'center');
    assert.ok(await gd.locator('.grim-card .gd-card-art img').evaluateAll(nodes=>nodes.every(n=>n.complete&&n.naturalWidth>0)));
    // Skydeck normal play: persistence and exact offline resume.
    await page.goto(HOST+'#game/card-capture/board');
    const sd=page.locator('.sd-board');
    await sd.waitFor();
    assert.equal(await page.locator('.sd-command-header').count(),1);
    assert.equal(await page.locator('.topbar').count(),0);
    assert.equal(await page.locator('.learning-intro').count(),0);
    await sd.locator('.sd-line:not(.sd-hand) button[data-position="1"]').waitFor();
    assert.deepEqual(await sd.locator('.sd-line:not(.sd-hand) button').evaluateAll(nodes=>nodes.map(n=>n.dataset.position)),['4','3','2','1']);
    assert.equal(await sd.locator('.sd-position,.sd-direction').count(),0,'no visible technical position markers');
    assert.equal(await sd.locator('.sd-hand .sd-card').count(),4);
    for(const img of await page.locator('.sd-command-header img,.sd-deck-backdrop img,.sd-phases img,.sd-counts img').all()){await img.evaluate(n=>n.decode());assert.ok(await img.evaluate(n=>n.naturalWidth>0));}
    await sd.locator('.sd-actions').waitFor();
    assert.equal(await sd.locator('.sd-hand button').count(),4);
    assert.equal(await sd.locator('.sd-preview span').evaluate(n=>getComputedStyle(n).backgroundColor),'rgba(0, 0, 0, 0)');
    const assertSkyPhaseFits=async()=>{const r=await sd.evaluate(n=>({bottom:n.querySelector('.sd-console').getBoundingClientRect().bottom,height:innerHeight,scroll:document.documentElement.scrollHeight}));assert.ok(r.bottom<=r.height+2&&r.scroll<=r.height+2,JSON.stringify(r));};
    await assertSkyPhaseFits();
    assert.equal(await sd.locator('.sd-slot-label,.sd-console .sd-menu-toggle').count(),0);
    assert.match(await sd.locator('.sd-round').textContent(),locale==='fr'?/^Manche \d+$/:/^Round \d+$/);
    const topMenu=page.locator('.sd-command-header .sd-menu-toggle');
    await interact(page,topMenu,mobile);
    await page.locator('.sd-header-menu .sd-game-options').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('.sd-header-menu .sd-game-options').waitFor({state:'hidden'});
    await interact(page,topMenu,mobile);
    await interact(page,sd.locator('.sd-round'),mobile);
    await page.locator('.sd-header-menu .sd-game-options').waitFor({state:'hidden'});

    assert.ok(await sd.locator('.sd-counter strong,.sd-counter small').evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).backgroundColor==='rgba(0, 0, 0, 0)')),'counter text must be integrated without background');
    assert.equal((await readSaved(page,'card-capture')).state.phase,'capture','opening mandatory actions complete without clicks');
    assert.deepEqual(await sd.locator('.sd-phase-label').allTextContents(),locale==='fr'?['Déploiement','Réorganisation','Renforts','Combat']:['Deployment','Reorganization','Reinforcements','Combat']);
    assert.match(await sd.locator('.sd-console h3').textContent(),locale==='fr'?/^Commandement$/:/^Command$/);
    await assertSkyPhaseFits();
    await sd.getByRole('button',{name:locale==='fr'?'B · Sacrifier':'B · Sacrifice',exact:true}).waitFor();
    assert.equal(await sd.locator('.sd-hand button').count(),4);
    const sdActionB=sd.getByRole('button',{name:locale==='fr'?'B · Sacrifier':'B · Sacrifice',exact:true});
    if(await sdActionB.count()&&await sdActionB.isEnabled()){
      await interact(page,sdActionB,mobile);
      assert.equal(await sd.locator('.sd-forced-target').count(),1);
      assert.equal(await sd.locator('.sd-forced-target').getAttribute('data-position'),'1');
      assert.equal(await sd.locator('.sd-forced-target').getAttribute('aria-pressed'),'true');
      const actionA=sd.getByRole('button',{name:locale==='fr'?'A · Capturer':'A · Capture',exact:true});
      if(await actionA.isEnabled()){await interact(page,actionA,mobile);assert.equal(await sd.locator('.sd-forced-target').count(),0);}
    }
    await sd.locator('.sd-hand .sd-illustration').first().waitFor({state:'visible'});
    assert.equal(await sd.locator('.sd-hand .sd-illustration').count(),4);
    for(const face of await sd.locator('.sd-face').all()){
      const dimensions=await face.evaluate(async node=>{
        const imgs=Array.from(node.querySelectorAll('img'));await Promise.all(imgs.map(img=>img.decode()));
        const r=node.getBoundingClientRect(),card=node.closest('.sd-card').getBoundingClientRect(),power=node.querySelector('.sd-power').getBoundingClientRect();
        return {w:r.width,h:r.height,cw:card.width,ch:card.height,pw:power.width,ph:power.height,images:imgs.map(img=>({w:img.naturalWidth,h:img.naturalHeight,paint:img.getBoundingClientRect().height}))};
      });
      assert.ok(dimensions.w>0&&dimensions.h>0&&dimensions.h>=dimensions.ch-4&&dimensions.w>=dimensions.cw-4&&dimensions.pw>0&&dimensions.ph>0,JSON.stringify(dimensions));
      assert.equal(dimensions.images.length,2);assert.ok(dimensions.images.every(img=>img.w>0&&img.h>0&&img.paint>0),JSON.stringify(dimensions));
    }
    await page.locator('.sd-command-header').getByRole('button',{name:locale==='fr'?'Aide':'Help',exact:true}).click();
    await page.locator('dialog[open] .sd-manual').waitFor();
    const manual=page.locator('dialog[open] .sd-manual');
    const beforeManual=await readSaved(page,'card-capture');
    assert.match(await manual.locator('h2').textContent(),/^A ·/);
    await manual.locator('.sd-manual-nav button').nth(1).click();
    assert.equal(await manual.locator('.sd-manual-toc button').count(),7);
    await manual.locator('.sd-manual-toc button').nth(1).click();
    assert.equal(await manual.locator('.sd-manual-card').count(),2);
    assert.equal(await manual.locator('.sd-manual-faction').count(),2);
    for(const img of await manual.locator('.sd-manual-card img').all())await img.evaluate(n=>n.decode());
    assert.deepEqual(await readSaved(page,'card-capture'),beforeManual);
    await page.keyboard.press('Escape');await page.locator('dialog[open]').waitFor({state:'hidden'});
    await sd.getByRole('button',{name:locale==='fr'?'B · Sacrifier':'B · Sacrifice',exact:true}).waitFor();
    const sdOriginalViewport=page.viewportSize();
    for(const viewport of [{width:320,height:568},{width:360,height:640},{width:390,height:844},{width:412,height:915},{width:768,height:1024},{width:844,height:390},{width:1024,height:768},{width:1920,height:1080}]){
      await page.setViewportSize(viewport);
      const layout=await sd.evaluate(node=>{const consoleRect=node.querySelector('.sd-console').getBoundingClientRect();const cards=[...node.querySelectorAll('.sd-card')].map(c=>{const r=c.getBoundingClientRect();return {w:r.width,h:r.height,top:r.top,bottom:r.bottom,left:r.left,right:r.right}});return {bottom:consoleRect.bottom,scroll:document.documentElement.scrollHeight,width:innerWidth,height:innerHeight,cards};});
      assert.ok(layout.bottom<=layout.height+2&&layout.scroll<=layout.height+2,JSON.stringify({viewport,layout}));
      assert.ok(await sd.locator('.sd-hint,.sd-tactical').count()<=1,'tactical guidance replaces the hint');
      assert.ok(layout.cards.every(c=>c.w>0&&c.h>0&&Math.abs(c.w/c.h-2/3)<.05&&c.left>=-1&&c.right<=layout.width+1&&c.bottom<=layout.height+1),JSON.stringify({viewport,layout}));
      const powers=await sd.locator('.sd-face .sd-power').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect(),f=n.closest('.sd-face').getBoundingClientRect(),s=getComputedStyle(n);const range=document.createRange();range.selectNodeContents(n);const t=range.getBoundingClientRect();return {value:n.textContent,transparent:s.backgroundColor==='rgba(0, 0, 0, 0)',border:s.borderTopWidth,font:s.fontFamily,color:s.color,inside:t.left>=r.left-1&&t.right<=r.right+1&&t.top>=r.top-1&&t.bottom<=r.bottom+1,upperLeft:r.left>=f.left&&r.right<=f.left+f.width*.4&&r.top>=f.top&&r.bottom<=f.top+f.height*.3};}));
      assert.ok(powers.length>0&&powers.every(p=>/^(?:[2-9]|1[0-4]|★)$/.test(p.value)&&p.transparent&&p.border==='0px'&&p.font.includes('Alegreya SC')&&p.color==='rgb(255, 233, 180)'&&p.inside&&p.upperLeft),JSON.stringify({viewport,powers}));
      for(const img of await sd.locator('.sd-counter-art,.sd-heading-art,.sd-slot-art,.sd-button-art').all()){const painted=await img.evaluate(async n=>{await n.decode();const r=n.getBoundingClientRect();return n.naturalWidth>0&&r.width>0&&r.height>0&&getComputedStyle(n).visibility==='visible';});assert.ok(painted,'Skydeck board art must decode and occupy a visible rectangle');}
    }
    await assertSkydeckFraming(page);
    await page.setViewportSize(sdOriginalViewport);
    await assertSkydeckFraming(page);
    const sdScreen=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
    assert.ok(sdScreen.scroll<=sdScreen.width+4,JSON.stringify({label,sdScreen}));
    saved['card-capture']=await readSaved(page,'card-capture');
    assert.ok(saved['card-capture']);
    assert.equal(saved['card-capture'].state.phase,'capture');
    // CAR-78 internal Regicide board: keyboard/touch, bilingual, preview cancellation.
    await page.goto(HOST+'#game/regicide/board');
    const ldt=page.locator('.ldt-board');
    await interact(page,ldt.getByRole('button',{name:locale==='fr'?'Commencer une partie':'Start a game'}),mobile);
    await ldt.locator('.ldt-hand button').first().waitFor();
    assert.equal(await ldt.locator('.ldt-hand button').count(),8);
    const original=await ldt.locator('.ldt-status').textContent();
    await interact(page,ldt.locator('.ldt-hand button').first(),mobile);
    await interact(page,ldt.locator('.ldt-preview'),mobile);
    await ldt.locator('.ldt-confirm').waitFor();
    assert.equal(await ldt.locator('.ldt-status').textContent(),original);
    await interact(page,ldt.locator('.ldt-confirm .secondary-action'),mobile);
    assert.equal(await ldt.locator('.ldt-status').textContent(),original);
    await interact(page,ldt.locator('.ldt-preview'),mobile);
    await interact(page,ldt.locator('.ldt-confirm .primary-action'),mobile);
    await ldt.locator('.ldt-next').waitFor();
    assert.equal(await ldt.locator('.ldt-hand button').count(),7);
    assert.match(await ldt.locator('.ldt-status').textContent(),/Pouvoirs|Powers/);
    await interact(page,ldt.locator('.ldt-next'),mobile);
    await interact(page,ldt.locator('.ldt-confirm .primary-action'),mobile);
    await ldt.getByRole('button',{name:locale==='fr'?'Résoudre les dégâts':'Resolve damage'}).waitFor();
    assert.match(await ldt.locator('.ldt-status').textContent(),/Dégâts|Damage/);
    await interact(page,ldt.locator('.ldt-next'),mobile);
    await interact(page,ldt.locator('.ldt-confirm .primary-action'),mobile);
    await ldt.locator('.ldt-confirm').waitFor({state:'hidden'});
    assert.match(await ldt.locator('.ldt-status').textContent(),/Riposte|Retaliation|Attaque|Attack/);
    const regicideSave=await readSaved(page,'regicide');
    assert.ok(regicideSave);
    assert.equal(regicideSave.formatVersion,1);
    await page.reload();
    await ldt.locator('.ldt-resumed').waitFor();
    assert.deepEqual(await readSaved(page,'regicide'),regicideSave);
    saved.regicide=regicideSave;
    await interact(page,page.getByRole('button',{name:locale==='fr'?'Recrutement exact':'Exact recruitment'}),mobile);
    await ldt.locator('.ldt-hand button').first().waitFor();
    await interact(page,ldt.locator('.ldt-hand button').first(),mobile);
    await interact(page,ldt.locator('.ldt-preview'),mobile);
    await interact(page,ldt.locator('.ldt-confirm .primary-action'),mobile);
    await ldt.locator('.ldt-next').waitFor();
    assert.deepEqual(await readSaved(page,'regicide'),regicideSave);
    await interact(page,page.getByRole('button',{name:locale==='fr'?'Partie normale':'Normal game',exact:true}),mobile);
    await ldt.locator('.ldt-resumed').waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+4));
    await page.close();
    await context.setOffline(true);
    const offline=await context.newPage();
    const browserErrors=[];
    offline.on('requestfailed',request=>browserErrors.push('request '+request.url()+': '+request.failure()?.errorText));
    offline.on('pageerror',error=>browserErrors.push('page '+error.message));
    offline.on('console',message=>{if(message.type()==='error')browserErrors.push('console '+message.text());});
    try{
      await offline.goto(HOST,{waitUntil:'domcontentloaded',timeout:15000});
      await offline.locator('[data-offline-phase="ready"]').waitFor({state:"attached",timeout:20000}).catch(async error=>{
        const diagnostic=await offline.evaluate(async()=>{
          const scripts=[...document.scripts].map(x=>({url:x.src,type:x.type}));
          const keys=await caches.keys();
          const cached=await Promise.all(scripts.filter(x=>x.url).map(async item=>({
            url:item.url,match:!!(await caches.match(item.url)),
          })));
          return {
            controller:!!navigator.serviceWorker?.controller,
            online:navigator.onLine,
            visiblePhase:document.querySelector('[data-offline-phase]')?.getAttribute('data-offline-phase') ?? null,
            root:document.querySelector('#root')?.textContent?.slice(0,120)??null,
            scripts,cached,cacheKeys:keys,
          };
        });
        throw new Error('Offline cold restart did not become ready: '+JSON.stringify({diagnostic,browserErrors}),{cause:error});
      });
      await offline.locator('.offline-readiness small').getByText(locale==='fr'?'Hors connexion':'Offline',{exact:true}).waitFor({state:"attached"});
      for(const game of GAMES){
        await offline.goto(HOST+'#game/'+game.id+'/board',{waitUntil:'domcontentloaded',timeout:15000});
        await offline.locator(game.root).waitFor({state:'visible',timeout:15000});
        const restored=await readSaved(offline,game.id);
        assert.deepEqual(restored,saved[game.id],game.name+' must survive offline cold tab reopen without shuffling');
        if(game.id==='gridcannon'){
          await offline.locator('.thunder-battlefield[data-ready=true]').waitFor();
          assert.deepEqual(await readSaved(offline,game.id),saved[game.id]);
          const tops=saved[game.id].state.grid.flatMap(p=>p.length?[p.at(-1)]:[]);
          assert.deepEqual(await offline.locator('.thunder-grid .tf-tactical').evaluateAll(nodes=>nodes.map(n=>n.dataset.cardId)),tops);
          assert.ok(await offline.locator('.thunder-grid img.tf-ship').evaluateAll(nodes=>nodes.every(n=>n.complete&&n.naturalWidth>0)));
        }else await offline.getByText(/Partie locale restaurée|Partie restaurée sans remélange|Partie reprise · sauvegarde locale|Game resumed · local save|Game restored|restored without/).first().waitFor({timeout:10000});
        await offline.goto(HOST+'#game/'+game.id+'/rules',{waitUntil:'domcontentloaded'});
        await offline.getByRole('heading',{name:game.id==='gridcannon'?/Manuel de l’Amiral|Admiral’s manual/:game.id==='loot-the-loop'?/Dossier d’enquête|Investigation dossier/:/Règles et mécanismes|Rules and mechanics/}).waitFor();
      }
      // Prepared valid snapshots exercise special actions on the actual offline production board.
      await offline.goto(HOST+'#game/gridcannon/board');
      const tf=offline.locator('.thunder-board');
      const tfSave=saved.gridcannon;
      const ids=[...['hearts','diamonds','clubs','spades'].flatMap(s=>Array.from({length:13},(_,i)=>s+'-'+(i+1))),'joker-1','joker-2'];
      for(const scenario of ['extract','reassign','armor','search','replacement','aim-fail','aim-success']){
        const grid=Array.from({length:9},(_,i)=>['hearts-'+(i+2)]);
        const aimingScenario=scenario.startsWith('aim-');
        if(aimingScenario){grid[1]=['diamonds-7'];grid[4]=[scenario==='aim-success'?'hearts-6':'clubs-10'];grid[7]=['clubs-6'];if(scenario==='aim-success')grid[4]=['diamonds-6'];}
        const enemy=aimingScenario?'diamonds-12':'spades-11',reserve=scenario==='extract'?['clubs-1']:scenario==='reassign'?['joker-1']:[];
        const figureSlots=Array(12).fill(null);figureSlots[aimingScenario?1:0]=enemy;
        const pendingNumeric=aimingScenario?'diamonds-8':scenario==='armor'?'spades-2':null;
        if(scenario==='armor')grid[0]=['diamonds-10'];
        const phase=scenario==='search'?'searching':scenario==='replacement'?'replacement-offer':'playing';
        const defeatedFigures=scenario==='search'?[enemy]:[];
        const used=new Set([...grid.flat(),enemy,...reserve,...(pendingNumeric?[pendingNumeric]:[])]);
        const remaining=ids.filter(id=>!used.has(id));
        const drawPile=scenario==='search'?['clubs-2',...remaining.filter(id=>id!=='clubs-2')]:remaining;
        const state={...tfSave.state,phase,outcome:'in-progress',grid,figureSlots,defeatedFigures,drawPile,pendingNumeric,pendingFigures:[],specialReserve:reserve,spentSpecials:[],armorCards:[],lastShot:[],searchBuffer:[],placingFromSearch:false,replacementSlot:null,replacementUsed:false,victoryScore:null,lossReason:null};
        // Armor requires a value strictly below all exposed piles.
        if(scenario==='armor'){state.grid[0]=['diamonds-10'];}
        const fixture={...tfSave,sessionId:tfSave.sessionId+'-'+scenario,state};
        await offline.evaluate(async fixture=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('cardforge',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});try{await new Promise((resolve,reject)=>{const tx=db.transaction('sessions','readwrite');tx.objectStore('sessions').put(fixture);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);});}finally{db.close();}},fixture);
        await offline.reload();await tf.locator('.thunder-battlefield[data-ready=true]').waitFor();
        const target=(kind,index)=>tf.locator('.tf-target[data-target-kind="'+kind+'"][data-target-index="'+index+'"]');
        async function selectSpecial(){await interact(offline,tf.locator('.tf-special-use').first(),mobile);await thunderScreens(offline,label+'-'+scenario);if(scenario==='extract')await interact(offline,target('pile',0),mobile);else{await interact(offline,target('pile',8),mobile);await interact(offline,target('pile',0),mobile);}}
        async function selectAction(){if(scenario==='extract'||scenario==='reassign')await selectSpecial();else if(scenario==='armor')await interact(offline,target('sector',0),mobile);else if(scenario==='replacement')await interact(offline,target('pile',0),mobile);else await interact(offline,tf.getByRole('button',{name:locale==='fr'?'Révéler la prochaine carte':'Reveal next card',exact:true}),mobile);}
        await thunderScreens(offline,label+'-'+scenario);
        assert.equal(await tf.locator('[data-equipment-id]').count(),6);
        assert.equal(await tf.locator('[data-equipment-status="ready"]').count(),reserve.length);
        if(aimingScenario){
          const destination=target('pile',7);
          // Focus exercises the keyboard path on both viewport types without committing.
          await destination.focus();
          const prediction=tf.locator('.tf-shot-preview[data-figure="diamonds-12"]');
          await prediction.waitFor();
          assert.equal(await prediction.getAttribute('data-success'),String(scenario==='aim-success'));
          assert.ok((await prediction.textContent()).includes(scenario==='aim-success'?'13/12':'7/12'));
          assert.deepEqual(await readSaved(offline,'gridcannon'),fixture);
          await destination.evaluate(el=>el.blur());
          await prediction.waitFor({state:'detached'});
          if(!mobile){await destination.hover();await prediction.waitFor();await tf.locator('.tf-console-heading').hover();await prediction.waitFor({state:'detached'});}
          await interact(offline,destination,mobile);
          const after=await waitSavedChanged(offline,'gridcannon',fixture);
          assert.equal(after.state.defeatedFigures.includes(enemy),scenario==='aim-success');
          assert.equal(await tf.locator('.thunder-confirm[data-selected=true]').count(),0);
          assert.ok(await tf.locator('.tf-critical-cancel').isEnabled());
          await interact(offline,tf.locator('.tf-critical-cancel'),mobile);
          await waitSavedChanged(offline,'gridcannon',after);
          assert.deepEqual(await readSaved(offline,'gridcannon'),fixture);
          continue;
        }
        if(scenario==='search'){
          assert.equal(await tf.locator('[data-card-id="clubs-2"]').count(),0);
          await selectAction();const after=await waitSavedChanged(offline,'gridcannon',fixture);
          assert.deepEqual(after.state.searchBuffer,['clubs-2']);
          assert.equal(await tf.locator('.thunder-confirm[data-selected=true]').count(),0);
          continue;
        }
        assert.ok(await tf.locator('.tf-critical-validate').isDisabled());
        await selectAction();await tf.locator('.thunder-confirm[data-selected=true]').waitFor();
        assert.ok(await tf.locator('.tf-critical-cancel').isEnabled());
        assert.ok(await tf.locator('.tf-critical-validate').isEnabled());
        await thunderScreens(offline,label+'-'+scenario+'-confirm');
        assert.deepEqual(await readSaved(offline,'gridcannon'),fixture);
        if(scenario==='search')assert.equal(await tf.locator('[data-card-id="clubs-2"]').count(),0);
        await interact(offline,tf.locator('.thunder-confirm .back-link'),mobile);
        assert.deepEqual(await readSaved(offline,'gridcannon'),fixture);
        await selectAction();await interact(offline,tf.locator('.thunder-confirm .primary-action'),mobile);
        const after=await waitSavedChanged(offline,'gridcannon',fixture);
        if(scenario==='extract'){assert.deepEqual(after.state.grid[0],[]);assert.ok(after.state.spentSpecials.includes('clubs-1'));}
        if(scenario==='reassign'){assert.deepEqual(after.state.grid[8],[]);assert.equal(after.state.grid[0].at(-1),'hearts-10');assert.ok(after.state.spentSpecials.includes('joker-1'));
          await tf.locator('[data-singularity-transfer]').first().waitFor({state:'hidden'});
          await tf.locator('.thunder-pile[data-tf-index="0"] .tf-tactical[data-card-id="hearts-10"]').waitFor();
          await interact(offline,tf.locator('.tf-critical-cancel'),mobile);
          await tf.locator('.thunder-pile[data-tf-index="8"] .tf-tactical[data-card-id="hearts-10"]').waitFor();
          assert.deepEqual((await readSaved(offline,'gridcannon')).state,fixture.state);
          await selectAction();await interact(offline,tf.locator('.thunder-confirm .primary-action'),mobile);
          await tf.locator('.thunder-pile[data-tf-index="0"] .tf-tactical[data-card-id="hearts-10"]').waitFor();
          assert.deepEqual((await readSaved(offline,'gridcannon')).state,after.state);
        }
        if(scenario==='armor')assert.deepEqual(after.state.armorCards,[{figureId:enemy,cardId:'spades-2'}]);
        if(scenario==='search')assert.deepEqual(after.state.searchBuffer,['clubs-2']);
        if(scenario==='replacement')assert.equal(after.state.phase,'replacement-draw');
        await offline.reload();await tf.locator('.thunder-battlefield[data-ready=true]').waitFor();assert.deepEqual(await readSaved(offline,'gridcannon'),after);
      }
      // A unique officer destination is automatic, but Undo restores manual control.
      {
        const grid=[['hearts-2'],['spades-10'],['hearts-4'],['hearts-5'],['hearts-6'],['hearts-7'],['hearts-8'],['hearts-9'],['diamonds-10']];
        const officer='spades-11',used=new Set([...grid.flat(),officer]);
        const fixture={...tfSave,sessionId:tfSave.sessionId+'-auto-officer',state:{...tfSave.state,phase:'initial-figures',outcome:'in-progress',grid,figureSlots:Array(12).fill(null),pendingNumeric:null,pendingFigures:[officer],defeatedFigures:[],drawPile:ids.filter(id=>!used.has(id)),specialReserve:[],spentSpecials:[],armorCards:[],lastShot:[],searchBuffer:[],placingFromSearch:false,replacementSlot:null,replacementUsed:false,victoryScore:null,lossReason:null}};
        await offline.evaluate(async fixture=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('cardforge',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});try{await new Promise((resolve,reject)=>{const tx=db.transaction('sessions','readwrite');tx.objectStore('sessions').put(fixture);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);});}finally{db.close();}},fixture);
        await offline.reload();
        await tf.locator('.thunder-slot[data-tf-index="1"] .tf-tactical[data-card-id="spades-11"]').waitFor();
        const after=await readSaved(offline,'gridcannon');assert.equal(after.state.figureSlots[1],officer);assert.equal(after.state.pendingFigures.length,0);
        await interact(offline,tf.locator('.tf-critical-cancel'),mobile);
        await tf.locator('.tf-current-card .tf-tactical[data-card-id="spades-11"]').waitFor();
        await offline.waitForTimeout(1000);assert.deepEqual((await readSaved(offline,'gridcannon')).state,fixture.state);
        await interact(offline,tf.locator('.tf-target[data-target-kind="sector"][data-target-index="1"]'),mobile);
        await tf.locator('.thunder-slot[data-tf-index="1"] .tf-tactical[data-card-id="spades-11"]').waitFor();
      }
      // A saturated grid without tactical equipment must still allow withdrawal.
      {
        const grid=Array.from({length:9},(_,i)=>['hearts-'+(i+2)]);
        grid[0]=['diamonds-10'];
        const figureSlots=Array(12).fill(null);figureSlots[0]='spades-11';
        const pendingNumeric='spades-2',used=new Set([...grid.flat(),figureSlots[0],pendingNumeric]);
        const fixture={...tfSave,sessionId:tfSave.sessionId+'-mission-withdrawal',state:{...tfSave.state,phase:'playing',outcome:'in-progress',grid,figureSlots,pendingNumeric,pendingFigures:[],defeatedFigures:[],drawPile:ids.filter(id=>!used.has(id)),specialReserve:[],spentSpecials:[],armorCards:[],lastShot:[],searchBuffer:[],placingFromSearch:false,replacementSlot:null,replacementUsed:false,victoryScore:null,lossReason:null}};
        await offline.evaluate(async fixture=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('cardforge',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});try{await new Promise((resolve,reject)=>{const tx=db.transaction('sessions','readwrite');tx.objectStore('sessions').put(fixture);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);});}finally{db.close();}},fixture);
        await offline.reload();await tf.locator('.thunder-battlefield[data-ready=true]').waitFor();
        const menu=offline.locator('.tf-header-back'),dialog=offline.locator('.tf-mission-dialog');
        const stats=()=>offline.evaluate(async()=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('cardforge',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});try{return await new Promise((resolve,reject)=>{const r=db.transaction('statistics','readonly').objectStore('statistics').get('gridcannon');r.onsuccess=()=>resolve(r.result??{played:0,won:0,lost:0,abandoned:0});r.onerror=()=>reject(r.error);});}finally{db.close();}});
        const before=await stats();
        assert.equal(await tf.locator('[data-equipment-status="ready"]').count(),0);
        await interact(offline,menu,mobile);await dialog.waitFor({state:'visible'});
        await interact(offline,dialog.getByRole('button',{name:/^Abandonner la mission$|^Abandon mission$/}),mobile);
        await interact(offline,dialog.getByRole('button',{name:/^Annuler$|^Cancel$/}),mobile);
        assert.deepEqual(await readSaved(offline,'gridcannon'),fixture);
        await interact(offline,dialog.getByRole('button',{name:/^Reprendre la mission$|^Resume mission$/}),mobile);
        await dialog.waitFor({state:'hidden'});
        await interact(offline,menu,mobile);await dialog.waitFor({state:'visible'});
        await interact(offline,dialog.getByRole('button',{name:/^Abandonner la mission$|^Abandon mission$/}),mobile);
        await interact(offline,dialog.getByRole('button',{name:/^Confirmer l’abandon$|^Confirm abandonment$/}),mobile);
        await offline.locator('.tf-ending').waitFor();
        const result=await readSaved(offline,'gridcannon');assert.equal(result.state.outcome,'abandoned');
        assert.deepEqual(result.state,{...fixture.state,outcome:'abandoned'});
        const after=await stats();assert.equal(after.abandoned,before.abandoned+1);assert.equal(after.lost,before.lost);assert.equal(after.won,before.won);
        await offline.reload();await offline.locator('.tf-ending').waitFor();assert.deepEqual(await stats(),after);
      }
      await offline.goto(HOST+'#game/regicide/board');
      await offline.locator('.ldt-resumed').waitFor();
      assert.deepEqual(await readSaved(offline,'regicide'),saved.regicide);
      // CAR-81: real terminal transitions on prepared snapshots; not a natural full playthrough.
      const reg=offline.locator('.ldt-board');
      for(const scenario of ['joker','win','loss','abandoned']){
        const base=saved.regicide.state;
        const ids=[base.activeEnemy,...base.castle,...base.hand,...base.tavern,...base.discard,...base.combat,...base.pending].filter(Boolean);
        const enemy=scenario==='win'?'spades-13':'spades-11';
        const castle=scenario==='win'?[]:ids.filter(id=>Number(id.split('-')[1])>=11&&id!==enemy).sort((a,b)=>Number(a.split('-')[1])-Number(b.split('-')[1]));
        const hand=scenario==='win'?['clubs-10']:scenario==='loss'?[]:['hearts-1'];
        const state={...base,turn:12,phase:scenario==='loss'?'retaliation':'play',outcome:'in-progress',activeEnemy:enemy,castle,hand,discard:[],combat:[],pending:[],shield:0,enemyHealth:scenario==='win'?20:20,enemyAttack:scenario==='win'?20:10,tavern:ids.filter(id=>id!==enemy&&!castle.includes(id)&&!hand.includes(id)),jokers:base.jokers.map(j=>({...j,used:scenario==='loss'}))};
        const fixture={...saved.regicide,sessionId:saved.regicide.sessionId+'-'+scenario,state};
        await offline.evaluate(async fixture=>{
          const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('cardforge',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
          try{await new Promise((resolve,reject)=>{const tx=db.transaction('sessions','readwrite');tx.objectStore('sessions').put(fixture);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);});}finally{db.close();}
        },fixture);
        await offline.reload();await reg.locator('.ldt-resumed').waitFor();
        const confirm=async()=>{await interact(offline,reg.locator('.ldt-confirm .primary-action'),mobile);await reg.locator('.ldt-confirm').waitFor({state:'hidden'});};
        if(scenario==='joker'){await interact(offline,reg.locator('.ldt-jokers button').first(),mobile);await confirm();assert.equal((await readSaved(offline,'regicide')).state.jokers[0].used,true);}
        else if(scenario==='win'){await interact(offline,reg.locator('.ldt-hand button').first(),mobile);await interact(offline,reg.locator('.ldt-preview'),mobile);await confirm();for(let i=0;i<2;i++){await interact(offline,reg.locator('.ldt-next'),mobile);await confirm();}}
        else {await interact(offline,reg.getByRole('button',{name:scenario==='loss'?(locale==='fr'?'Accepter la défaite':'Accept defeat'):(locale==='fr'?'Abandonner':'Abandon'),exact:true}),mobile);await confirm();}
        const durable=await readSaved(offline,'regicide');assert.equal(durable.state.outcome,scenario==='joker'?'in-progress':scenario);await offline.reload();await reg.locator('.ldt-resumed').waitFor();assert.deepEqual(await readSaved(offline,'regicide'),durable);
      }
      await offline.goto(HOST+'#game/regicide/rules');
      await offline.getByRole('heading',{name:locale==='fr'?'Règles des Douze Tyrans':'Twelve Tyrants rules'}).waitFor();
      await offline.goto(HOST+'#game/card-capture/board',{waitUntil:'domcontentloaded'});
      await offline.locator('.sd-resumed').waitFor();
      assert.deepEqual(await readSaved(offline,'card-capture'),saved['card-capture']);
      // Prepared late-game snapshots exercise real UI transitions, not a full natural playthrough.
      const sd=offline.locator('.sd-board');
      for(const outcome of ['win','loss','abandoned']){
        const fixture=await installSkydeckFixture(offline,saved['card-capture'],outcome);
        if(outcome==='abandoned'){
          await interact(offline,offline.locator('.sd-command-header .sd-menu-toggle'),mobile);
          await interact(offline,offline.locator('.sd-header-menu').getByRole('button',{name:locale==='fr'?'Abandonner':'Abandon',exact:true}),mobile);
        }else{
          if(outcome==='loss')await interact(offline,sd.getByRole('button',{name:locale==='fr'?'B · Sacrifier':'B · Sacrifice',exact:true}),mobile);
          else await interact(offline,sd.locator('[data-position="1"]'),mobile);
          await interact(offline,sd.locator('.sd-hand button').nth(outcome==='win'?0:2),mobile);
          if(outcome==='win')await interact(offline,sd.locator('.sd-hand button').nth(1),mobile);
          await interact(offline,sd.locator('.sd-preview'),mobile);
        }
        if(outcome==='abandoned')await interact(offline,sd.locator('.sd-confirm button.primary-action'),mobile);
        await sd.getByRole('link',{name:locale==='fr'?'Retour à Skydeck':'Back to Skydeck'}).waitFor();
        assert.equal((await readSaved(offline,'card-capture')).state.outcome,outcome);
        const end=offline.locator('.sd-end-screen');
        assert.equal(await end.getAttribute('data-outcome'),outcome);
        const narratives={
          fr:{win:['Votre flotte a triomphé de tous ses ennemis.','Les cieux sont à vous !'],loss:['Votre flotte a perdu un navire stratégique.','La bataille pour les cieux est perdue.'],abandoned:['Votre flotte se retire du champ de bataille.','Les cieux attendront votre retour.']},
          en:{win:['Your fleet has overcome every enemy.','The skies are yours!'],loss:['Your fleet has lost a strategic ship.','The battle for the skies is lost.'],abandoned:['Your fleet withdraws from the battlefield.','The skies await your return.']}
        };
        assert.deepEqual(await end.locator('.sd-end-narrative span').allTextContents(),narratives[locale][outcome]);

        assert.equal(await offline.locator('.sd-fleets,.sd-console').count(),0);
        const originalViewport=offline.viewportSize();
        for(const viewport of [{width:320,height:568},{width:360,height:640},{width:390,height:844},{width:412,height:915},{width:768,height:1024},{width:844,height:390},{width:1024,height:768},{width:1920,height:1080}]){
          await offline.setViewportSize(viewport);
          const detail=end.getByRole('button',{name:locale==='fr'?'Rapport détaillé':'Detailed report'});
          await detail.click();
          assert.equal(await end.locator('.sd-end-rule').count(),0);
          assert.equal(await end.getByText(locale==='fr'?'Une figure ou un As a été perdu.':'A face card or an ace was lost.',{exact:true}).count(),0);
          const narrativeLayout=await end.locator('.sd-end-narrative').evaluate(n=>{const r=n.getBoundingClientRect();const lines=[...n.children].map(x=>{const range=document.createRange();range.selectNodeContents(x);return [...range.getClientRects()].filter(t=>t.width>0&&t.height>0).length;});return {width:r.width,scroll:n.scrollWidth,lines};});
          assert.ok(narrativeLayout.width+1>=narrativeLayout.scroll&&narrativeLayout.lines.every(n=>n<=2),JSON.stringify({viewport,narrativeLayout}));

          const result=await end.evaluate(async n=>{const image=n.querySelector('.sd-end-backdrop img');await image.decode();const r=n.querySelector('.sd-end-content').getBoundingClientRect();const buttons=[...n.querySelectorAll('.sd-end-buttons>*')].map(x=>x.getBoundingClientRect());return {source:image.currentSrc,decoded:image.naturalWidth>0,top:r.top,bottom:r.bottom,h:innerHeight,scroll:document.documentElement.scrollHeight,buttons:buttons.every(b=>b.top>=0&&b.bottom<=innerHeight+1)};});
          const name=outcome==='win'?'victory-':outcome==='loss'?'defeat-':'';
          assert.ok(result.decoded&&result.source.endsWith(name+(viewport.width>viewport.height?'landscape':'portrait')+'.webp')&&result.top>=-1&&result.bottom<=result.h+1&&result.scroll<=result.h+1&&result.buttons,JSON.stringify({outcome,viewport,result}));
          await end.getByRole('button',{name:locale==='fr'?'Résumé':'Summary'}).click();
        }
        await offline.setViewportSize(originalViewport);

        await offline.reload();
        await sd.getByRole('link',{name:locale==='fr'?'Retour à Skydeck':'Back to Skydeck'}).waitFor();
        assert.equal((await readSaved(offline,'card-capture')).sessionId,fixture.sessionId);
        await offline.evaluate(()=>{const range=document.createRange();range.selectNodeContents(document.querySelector('.sd-end-content'));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);});
        await interact(offline,sd.getByRole('link',{name:locale==='fr'?'Retour à Skydeck':'Back to Skydeck'}),mobile);
        const menu=offline.locator('.forge-menu[data-world="skydeck"]');
        await menu.waitFor();
        assert.equal(await menu.evaluate(n=>({collapsed:getSelection().isCollapsed,transition:n.classList.contains('forge-transition'),select:getComputedStyle(n).userSelect}).collapsed),true);
        assert.equal(await menu.evaluate(n=>n.classList.contains('forge-transition')),false);
        assert.equal(await menu.evaluate(n=>getComputedStyle(n).userSelect),'none');
        assert.equal((await readSaved(offline,'card-capture')).sessionId,fixture.sessionId);
        await offline.goto(HOST+'#game/card-capture/board');
        await sd.getByRole('link',{name:locale==='fr'?'Retour à Skydeck':'Back to Skydeck'}).waitFor();

        await interact(offline,sd.getByRole('button',{name:locale==='fr'?'Rejouer':'Replay',exact:true}),mobile);
        await offline.locator('.sd-live').waitFor();
        assert.equal(await offline.locator('.sd-end-dialog,.sd-confirm').count(),0,'terminal replay needs no extra confirmation');
        const replayed=await readSaved(offline,'card-capture');
        assert.notEqual(replayed.sessionId,fixture.sessionId);
        assert.equal(replayed.state.outcome,'in-progress');

      }
      await offline.goto(HOST+'#game/gridcannon/rules');
      const tfBook=offline.locator('.tfm-manual');
      await tfBook.waitFor();
      assert.equal(await tfBook.locator('.tfm-chapter-toggle').count(),9);
      assert.equal(await tfBook.locator('.tfm-page-link').count(),33);
      await tfBook.locator('.tfm-chapter-toggle').first().click();
      await tfBook.locator('.tfm-page-link:visible').first().click();
      for(let n=0;n<33;n++){
        for(const img of await tfBook.locator('img').all())await img.evaluate(i=>i.decode());
        assert.match(await tfBook.locator('.tfm-pagination').textContent(),new RegExp('Page '+(n+1)+'/33'));
        assert.ok(await tfBook.evaluate(el=>{const r=el.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.right<=innerWidth+1;}),'Thunderfighter manual stays in viewport');
        assert.ok(await tfBook.locator('.tfm-tip').count());
        if(n<32)await tfBook.locator('.tfm-nav button').last().click();
      }
      await offline.goto(HOST+'#game/card-capture/rules');
      await offline.getByRole('heading',{name:locale==='fr'?'Manuel de l’Amiral':'Admiral’s manual'}).waitFor();
      assert.equal(await offline.locator('html').getAttribute('lang'),locale);
      const book=offline.locator('.sd-manual');
      await book.locator('.sd-manual-toc button').first().click();
      for(let n=0;n<20;n++){
        for(const img of await book.locator('img').all())await img.evaluate(i=>i.decode());
        assert.match(await book.locator('.sd-manual-page-number').textContent(),new RegExp('Page '+(n+1)+'/20'));
        assert.ok(await book.evaluate(el=>{const r=el.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.right<=innerWidth+1;}),'manual stays in viewport');
        assert.ok(await book.locator('.sd-manual-safe').evaluate(el=>{const r=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();return r.top>p.top&&r.bottom<p.bottom&&r.left>p.left&&r.right<p.right;}),'reading aperture is inside the frame');
        assert.ok(await book.locator('.sd-manual-page-number').isVisible(),'pagination remains visible');
        if(n<19)await book.locator('.sd-manual-nav button').last().click();
      }
      // Mobile browser uses real touch events, no desktop-only hover action.
      await offline.goto(HOST+'#game/loot-the-loop/board',{waitUntil:'domcontentloaded'});
      await offline.locator('.ms-board .ms-top').waitFor();
      const msScreen=await offline.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
      assert.ok(msScreen.scroll<=msScreen.width+4,JSON.stringify({label,msScreen}));
      const screen=await offline.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
      assert.ok(screen.scroll<=screen.width+4,JSON.stringify({label,screen}));
      console.log('CAR-42 production:',label,'four games played and resumed offline, rules and localization verified; cache '+probe.version);
    }finally{await offline.close();}
  }finally{await context.close();}
}
async function skydeckStatisticsScreens(){
 const scenarios=[[0,0,0,0,"—"],[1,0,0,1,"100 %"],[0,1,0,1,"0 %"],[0,0,1,1,"—"],[1,7,2,10,"13 %"],[5,5,10,20,"50 %"],[100,0,50,150,"100 %"],[999,999,999,2997,"50 %"]];
 const sizes=[[320,568],[360,640],[390,844],[412,915],[768,1024],[844,390],[1024,768],[1920,1080]];
 for(const locale of ["fr","en"]){
  const context=await browser.newContext({locale:locale==="fr"?"fr-FR":"en-US",reducedMotion:"reduce",viewport:{width:390,height:844}});
  try{
   await context.addInitScript(lang=>localStorage.setItem("cardforge.language.v1",lang),locale);
   const page=await context.newPage();
   await page.goto(HOST+"#game/card-capture/statistics");
   await page.locator(".sd-log-paper").waitFor();
   const before=await readSaved(page,"card-capture");
   for(const [won,lost,abandoned,total,rate] of scenarios){
    const fixture={gameId:"card-capture",played:total,won,lost,abandoned};
    await page.evaluate(async fixture=>{
     const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("cardforge",1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
     try{await new Promise((resolve,reject)=>{const tx=db.transaction("statistics","readwrite");tx.objectStore("statistics").put(fixture);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);});}finally{db.close();}
    },fixture);
    await page.reload();await page.locator(".sd-log-paper").waitFor();
    assert.equal(await page.locator('[data-stat="rate"]').textContent(),rate);
    const needle=page.locator(".sd-log-needle");
    assert.equal(await needle.count(),won+lost?1:0);
    if(won+lost){assert.equal(Number(await needle.getAttribute("data-rate")),won/(won+lost));assert.equal(await needle.getAttribute("transform"),"rotate("+(won/(won+lost)*180)+" 130 127)");}
    assert.equal(await page.locator('[data-stat="ratio"]').textContent(),won+lost?(locale==="fr"?new Intl.NumberFormat(locale).format(won)+(won===1?" victoire sur ":" victoires sur ")+new Intl.NumberFormat(locale).format(won+lost):new Intl.NumberFormat(locale).format(won)+(won===1?" victory out of ":" victories out of ")+new Intl.NumberFormat(locale).format(won+lost)):(locale==="fr"?"Aucune campagne achevée":"No completed campaigns"));
    assert.equal(await page.locator(".sd-log-distribution-title").textContent(),locale==="fr"?"Répartition des campagnes":"Campaign distribution");
    for(const [key,value] of Object.entries({won,lost,abandoned,total}))assert.equal(await page.locator('[data-stat="'+key+'"]').textContent(),new Intl.NumberFormat(locale).format(value));
    assert.equal(await page.locator(".sd-log-total span").textContent(),locale==="fr"?"Campagnes clôturées":"Closed campaigns");
    assert.equal(await page.locator(".sd-log-total small").textContent(),locale==="fr"?"Terminées ou abandonnées":"Finished or abandoned");
    assert.equal(await page.locator(".sd-log-compass").count(),1);
    assert.equal(await page.locator(".sd-log-abandon-medallion").count(),1);
    assert.equal(await page.locator(".sd-log-rivet").count(),2);
    assert.equal(await page.locator(".sd-log-total p").count(),total===0?1:0);
    assert.deepEqual(await readSaved(page,"card-capture"),before);
   }
   for(const [width,height] of sizes){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>document.fonts.ready);
    await page.locator(".sd-log-header img,.sd-log h1 img,.sd-log-result img,.sd-log-total img").evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
    const fits=await page.locator(".sd-log").evaluate(node=>({height:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth,clipped:[...node.querySelectorAll("button,h1,dt,dd,.sd-log-legend li,.sd-log-legend b,.sd-log-gauge,.sd-log-ratio,.sd-log-distribution-title,.sd-log-total small,.sd-log-compass,.sd-log-abandon-medallion")].filter(el=>{const r=el.getBoundingClientRect();return r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+1}).map(el=>el.textContent)}));
    assert.ok(fits.height<=height+1&&fits.width<=width+1&&!fits.clipped.length,JSON.stringify({locale,width,height,fits}));
   }
   assert.equal(await page.locator("#game-title").textContent(),locale==="fr"?"Journal de bord":"Captain’s Log");
   await page.getByRole("button",{name:locale==="fr"?"Paramètres":"Settings",exact:true}).click();
   await page.waitForURL("**/#settings");
   await page.keyboard.press("Escape");await page.locator(".sd-log-paper").waitFor();
   await ready(page);
   await context.setOffline(true);await page.reload();await page.locator(".sd-log-paper").waitFor();
   assert.equal(await page.locator('[data-stat="rate"]').textContent(),"50 %");
   await page.getByRole("button",{name:locale==="fr"?"Retour à Skydeck":"Back to Skydeck"}).click();
   await page.locator('.forge-menu[data-world="skydeck"]').waitFor();
  }finally{await context.close();}
 }
 console.log("Skydeck statistics: 8 scenarios, 8 viewports, FR/EN, offline and navigation");
}

async function thunderfighterStatisticsScreens(){
 const scenarios=[[0,0,0,"—"],[1,0,0,"100 %"],[0,1,0,"0 %"],[0,0,1,"—"],[1,7,2,"13 %"],[5,5,10,"50 %"],[100,0,50,"100 %"],[999,999,999,"50 %"]];
 const sizes=[[320,568],[360,640],[390,844],[412,915],[768,1024],[844,390],[1024,768],[1920,1080]];
 for(const locale of ["fr","en"]){
  const context=await browser.newContext({locale:locale==="fr"?"fr-FR":"en-US",reducedMotion:"reduce",viewport:{width:390,height:844}});
  try{
   await context.addInitScript(lang=>localStorage.setItem("cardforge.language.v1",lang),locale);
   const page=await context.newPage();
   await page.goto(HOST+"#game/gridcannon/statistics");
   await page.locator(".tf-stat-panel").waitFor();
   const snapshot=()=>page.evaluate(async()=>{
    const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("cardforge",1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
    try{return await Promise.all(["sessions","results","statistics"].map(name=>new Promise((resolve,reject)=>{const r=db.transaction(name,"readonly").objectStore(name).getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);})))}finally{db.close();}
   });
   for(const [won,lost,abandoned,rate] of scenarios){
    const total=won+lost+abandoned;
    const fixture={gameId:"gridcannon",played:total,won,lost,abandoned};
    await page.evaluate(async fixture=>{
     const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("cardforge",1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
     try{await new Promise((resolve,reject)=>{const tx=db.transaction("statistics","readwrite");tx.objectStore("statistics").put(fixture);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);});}finally{db.close();}
    },fixture);
    const before=await snapshot();
    await page.reload();await page.locator(".tf-stat-panel").waitFor();
    assert.equal(await page.locator('[data-stat="rate"]').textContent(),rate);
    const needle=page.locator(".tf-stat-needle");
    assert.equal(await needle.count(),won+lost?1:0);
    if(won+lost)assert.equal(Number(await needle.getAttribute("data-rate")),won/(won+lost));
    for(const [key,value] of Object.entries({won,lost,abandoned,total}))assert.equal(await page.locator('[data-stat="'+key+'"]').textContent(),new Intl.NumberFormat(locale).format(value));
    assert.deepEqual(await page.locator(".tf-stat-distribution li b").allTextContents(),[won,lost,abandoned].map(n=>total?new Intl.NumberFormat(locale).format(Math.round(n/total*100))+" %":"—"));
    for(const [width,height] of sizes){
     await page.setViewportSize({width,height});await page.evaluate(()=>document.fonts.ready);
     await page.locator(".tf-stat img").evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
     const fits=await page.locator(".tf-stat").evaluate(node=>({height:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth,clipped:[...node.querySelectorAll("button,h1,h2,dt,dd,.tf-stat-distribution li,.tf-stat-gauge,.tf-stat-total small")].filter(el=>{const r=el.getBoundingClientRect();return r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+1}).map(el=>el.textContent)}));
     assert.ok(fits.height<=height+1&&fits.width<=width+1&&!fits.clipped.length,JSON.stringify({locale,width,height,fixture,fits}));
    }
    assert.deepEqual(await snapshot(),before);
   }
   assert.equal(await page.locator("#game-title").textContent(),locale==="fr"?"Bilan opérationnel":"Operational report");
   await page.getByRole("button",{name:locale==="fr"?"Paramètres":"Settings",exact:true}).click();
   await page.waitForURL("**/#settings");await page.keyboard.press("Escape");await page.locator(".tf-stat-panel").waitFor();
   await ready(page);const beforeOffline=await snapshot();await context.setOffline(true);await page.reload();await page.locator(".tf-stat-panel").waitFor();
   assert.equal(await page.locator('[data-stat="rate"]').textContent(),"50 %");assert.deepEqual(await snapshot(),beforeOffline);
   await page.getByRole("button",{name:locale==="fr"?"Retour à Thunderfighter":"Back to Thunderfighter"}).click();
   await page.locator('.forge-menu[data-world="thunderfighter"]').waitFor();
  }finally{await context.close();}
 }
 console.log("Thunderfighter statistics: 8 scenarios, 8 viewports, FR/EN, offline and read-only navigation");
}

async function midnightBackNavigation(){
 for(const locale of ["fr","en"]){
  const context=await browser.newContext({locale:locale==="fr"?"fr-FR":"en-US",viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  try{
   await context.addInitScript(lang=>localStorage.setItem("cardforge.language.v1",lang),locale);
   const page=await context.newPage();
   await page.goto(HOST+"#game/loot-the-loop/board");
   await page.locator(".learning-intro").waitFor();
   await page.locator('[data-ms-back]').click();
   await page.locator('.forge-menu[data-world="midnight-syndicate"]').waitFor();
   for(const mode of ["play","learn"]){
    await page.evaluate(mode=>localStorage.setItem("cardforge.learning.v1.loot-the-loop",JSON.stringify({choice:mode,hintsEnabled:true})),mode);
    await page.goto(HOST+"#game/loot-the-loop/board");await page.reload();
    await page.locator(".ms-board").waitFor();
    if(mode==="play"){
     await page.locator(".ms-start").waitFor();
     await page.locator('[data-ms-back]').click();
     await page.locator('.forge-menu[data-world="midnight-syndicate"]').waitFor();
     await page.goto(HOST+"#game/loot-the-loop/board");
     await page.locator(".ms-start").click();
    }
    await page.locator(".ms-counters").waitFor();
    await page.waitForFunction(()=>document.querySelector(".ms-board")?.getAttribute("aria-busy")==="false");
    assert.equal(await page.locator(".ms-status").count(),0);
    for(const activation of ["click","keyboard"]){
     const back=page.locator("[data-ms-back]");
     if(activation==="click")await back.click();else{await back.focus();await back.press("Enter");}
     const menu=page.locator(".ms-dossier[open] .ms-mission-options");await menu.waitFor();
     assert.equal(await menu.locator("button").count(),3);
     await menu.locator("button").first().click();
     await page.locator(".ms-dossier[open]").waitFor({state:"hidden"});
    }
    await page.locator("[data-ms-back]").click();
    const menu=page.locator(".ms-dossier[open] .ms-mission-options");await menu.waitFor();
    await menu.locator("button").nth(1).click();
    await page.locator('.forge-menu[data-world="midnight-syndicate"]').waitFor();
   }
  }finally{await context.close();}
 }
}

async function midnightEndingReplay(){
 for(const locale of ["fr","en"]){
  const context=await browser.newContext({locale:locale==="fr"?"fr-FR":"en-US",viewport:{width:390,height:844}});
  try{
   await context.addInitScript(lang=>{localStorage.setItem("cardforge.language.v1",lang);localStorage.setItem("cardforge.learning.v1.loot-the-loop",JSON.stringify({choice:"play",hintsEnabled:true}));},locale);
   const page=await context.newPage();await page.goto(HOST+"#game/loot-the-loop/board");await page.locator(".ms-start").click();await page.locator(".ms-counters").waitFor();
   await page.evaluate(async()=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("cardforge",1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});try{await new Promise((resolve,reject)=>{const tx=db.transaction(["sessions","results","statistics"],"readwrite"),sessions=tx.objectStore("sessions");const r=sessions.get("loot-the-loop");r.onsuccess=()=>{const s=r.result;s.state={...s.state,phase:"finished",outcome:"loss",lossCause:null};sessions.put(s);tx.objectStore("results").put({id:JSON.stringify([s.gameId,s.sessionId]),gameId:s.gameId,sessionId:s.sessionId,outcome:"loss"});tx.objectStore("statistics").put({gameId:s.gameId,played:1,won:0,lost:1,abandoned:0});};tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);});}finally{db.close();}});
   await page.reload();await page.locator(".ms-ending").waitFor();
   for(const [width,height] of [[320,568],[360,640],[390,844],[412,915],[768,1024],[844,390],[1024,768],[1920,1080]]){await page.setViewportSize({width,height});await page.locator(".ms-ending img").evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));const {mkdirSync}=await import("node:fs");mkdirSync("ux-screenshots/midnight-ending",{recursive:true});await page.screenshot({path:"ux-screenshots/midnight-ending/"+locale+"-"+width+"x"+height+".png"});assert.ok(await page.locator(".ms-ending-actions button").evaluateAll(nodes=>nodes.every(n=>{const r=n.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.height>=44;})));}
   await ready(page);await context.setOffline(true);await page.locator(".ms-replay").click();await page.locator(".ms-counters").waitFor();assert.equal(await page.locator(".ms-confirm-overlay").count(),0);assert.equal(await page.locator(".ms-ending").count(),0);
  }finally{await context.close();}
 }
}
async function midnightStatisticsScreens(){
 const sizes=[[320,568],[360,640],[390,844],[412,915],[768,1024],[844,390],[1024,768],[1920,1080]];
 for(const locale of ["fr","en"]){
  const context=await browser.newContext({locale:locale==="fr"?"fr-FR":"en-US",viewport:{width:390,height:844}});
  try{
   await context.addInitScript(lang=>localStorage.setItem("cardforge.language.v1",lang),locale);
   const page=await context.newPage();await page.goto(HOST+"#game/loot-the-loop/statistics");await page.locator(".msc-edition").waitFor();
   assert.equal(await page.locator('[data-stat="rate"]').textContent(),"—");
   await page.evaluate(async()=>{
    const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("cardforge",1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
    try{await new Promise((resolve,reject)=>{const tx=db.transaction(["statistics","results"],"readwrite");
     tx.objectStore("statistics").put({gameId:"loot-the-loop",played:48,won:26,lost:17,abandoned:5});
     tx.objectStore("results").put({id:'["loot-the-loop","fixture"]',gameId:"loot-the-loop",sessionId:"fixture",outcome:"win",score:12});
     tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);});}finally{db.close();}
   });
   await page.reload();await page.locator(".msc-edition[data-edition='5']").waitFor();await page.waitForFunction(()=>document.querySelector('.msc-record [data-stat="best"]')?.textContent==="12");
   assert.equal(await page.locator('[data-stat="rate"]').textContent(),locale==="fr"?"60,5 %":"60.5 %");
   for(const [width,height] of sizes){
    await page.setViewportSize({width,height});await page.evaluate(()=>document.fonts.ready);
    await page.locator(".msc-chronicle img").evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
    const layout=await page.locator(".msc-paper").evaluate(el=>{const footer=el.querySelector(".msc-footer").getBoundingClientRect(),edition=el.querySelector(".msc-edition").getBoundingClientRect();return {extra:el.scrollHeight-el.clientHeight,width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,bottom:el.getBoundingClientRect().bottom,collision:edition.bottom>footer.top+1};});
    const {mkdirSync}=await import("node:fs");mkdirSync("ux-screenshots/midnight-statistics-v2",{recursive:true});await page.screenshot({path:"ux-screenshots/midnight-statistics-v2/"+locale+"-"+width+"x"+height+".png",animations:"disabled"});
    assert.ok(layout.extra<=1&&layout.width<=width+1&&layout.height<=height+1&&layout.bottom<=height+1&&!layout.collision,JSON.stringify({locale,width,height,layout}));
   }
   await ready(page);await context.setOffline(true);await page.reload();await page.locator(".msc-edition").waitFor();await page.waitForFunction(()=>document.querySelector('.msc-record [data-stat="best"]')?.textContent==="12");
   await page.getByRole("button",{name:locale==="fr"?"Retour à Midnight Syndicate":"Back to Midnight Syndicate"}).click();await page.locator('.forge-menu[data-world="midnight-syndicate"]').waitFor();
  }finally{await context.close();}
 }
}

async function coldOfflineGameChunks(){
 const context=await browser.newContext({locale:"fr-FR",viewport:{width:390,height:844},reducedMotion:"reduce"});
 try{
  const page=await context.newPage();
  const report=JSON.parse(readFileSync("dist/build-report.json","utf8"));
  const boards=[["clear-the-dungeon","GrimDelveBoard",".grim-board"],["gridcannon","ThunderfighterBoard",".thunder-board"],["loot-the-loop","MidnightSyndicateBoard",".ms-board"],["card-capture","SkydeckBoard",".sd-board"],["regicide","RegicideBoard",".ldt-board"]];
  const boardFiles=boards.map(([,name])=>report.chunks.find(c=>c.modules.includes("components/"+name+".tsx")).file);
  const requested=new Set();
  page.on("request",request=>{if(request.resourceType()==="script")requested.add(new URL(request.url()).pathname);});
  await page.goto(HOST);await page.locator(".forge-gallery").waitFor();await ready(page);
  for(const file of boardFiles)assert.ok(!requested.has("/"+file),"gallery fetched game script "+file);
  const initialMs=await page.evaluate(()=>performance.getEntriesByType("navigation")[0]?.domContentLoadedEventEnd??0);
  console.log("Cold gallery DOMContentLoaded: "+Math.round(initialMs)+" ms");
  await context.setOffline(true);
  const offline=await context.newPage();
  try{
   await offline.goto(HOST);await offline.locator(".forge-gallery").waitFor();
   for(const [id,name,root] of boards){
    const started=Date.now();
    await offline.goto(HOST+"#game/"+id+"/board");
    const choice=offline.locator(".learning-intro button.secondary-action");
    await Promise.race([choice.waitFor({state:"visible",timeout:15000}),offline.locator(root).waitFor({state:"visible",timeout:15000})]);
    if(await choice.isVisible())await choice.click();
    await offline.locator(root).waitFor({state:"visible",timeout:20000});
    console.log("Cold offline game "+name+": "+(Date.now()-started)+" ms");
   }
  }finally{await offline.close();}
 }finally{await context.close();}
}

async function assertSkydeckFraming(page){
 const data=await page.locator('.sd-board .sd-face').evaluateAll(nodes=>nodes.map(face=>{
  const art=face.querySelector('.sd-illustration'),frame=face.querySelector('.sd-frame');
  const a=art.getBoundingClientRect(),f=frame.getBoundingClientRect(),r=face.getBoundingClientRect();
  const style=getComputedStyle(art),id=face.closest('[data-card-id]').dataset.cardId;
  return {id,fit:style.objectFit,inset:parseFloat(style.getPropertyValue('--card-art-inset')),offset:parseFloat(style.getPropertyValue('--card-art-offset-y')),frameFits:Math.abs(f.width-r.width)<1&&Math.abs(f.height-r.height)<1,artFits:a.width>0&&a.height>0&&a.left>=r.left-1&&a.right<=r.right+1,clipped:getComputedStyle(face).overflow==='hidden'};
 }));
 assert.ok(data.length>0);
 for(const card of data){
  assert.equal(card.fit,'cover');
  assert.ok(card.frameFits&&card.artFits&&card.clipped,JSON.stringify(card));
  assert.ok(card.id.startsWith('joker-')||Number(card.id.split('-')[1])>=11?card.offset>0:card.offset===0);
  assert.ok(card.inset>=2&&card.inset<=5);
 }
}

async function skydeckLearningParity(){
 for(const locale of ['fr','en']){
  const context=await browser.newContext({locale:locale==='fr'?'fr-FR':'en-US',viewport:{width:390,height:844},reducedMotion:'reduce'});
  try{
   await context.addInitScript(lang=>{localStorage.setItem('cardforge.language.v1',lang);localStorage.setItem('cardforge.settings.v1',JSON.stringify({hints:false,animations:'off',musicVolume:0,soundsVolume:0,ambienceVolume:0}));},locale);
   const page=await context.newPage();await page.goto(HOST);await ready(page);
   await page.goto(HOST+'#game/card-capture/board');
   await page.locator('.sd-console[data-phase="capture"]').waitFor();
   const snapshot=()=>page.evaluate(async()=>{
    const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('cardforge',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
    try{return await Promise.all(['sessions','results','statistics'].map(name=>new Promise((resolve,reject)=>{const r=db.transaction(name,'readonly').objectStore(name).getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);})))}finally{db.close();}
   });
   const durable=await snapshot();
   const enterTraining=async()=>{
    await page.goto(HOST+'#game/card-capture');
    await page.getByRole('button',{name:locale==='fr'?'Apprendre':'Learn',exact:true}).click();
    await page.locator('.sd-training').waitFor();
    await page.locator('.sd-console[data-phase="capture"]').waitFor();
   };
   const cards=()=>page.locator('.sd-board [data-card-id]').evaluateAll(nodes=>nodes.map(n=>n.dataset.cardId));
   await enterTraining();
   const initial=await cards();
   await assertSkydeckFraming(page);
   assert.equal(await page.locator('.sd-hand button').count(),4);
   await page.locator('.sd-hint').waitFor();
   assert.equal(await page.locator('.sd-preview').isDisabled(),true,'combat remains a player choice');
   assert.deepEqual(await snapshot(),durable);
   await page.locator('.sd-command-header').getByRole('button',{name:locale==='fr'?'Aide':'Help',exact:true}).click();
   await page.locator('dialog[open] .sd-manual').waitFor();
   assert.deepEqual(await cards(),initial);
   await page.keyboard.press('Escape');
   await page.locator('dialog[open]').waitFor({state:'hidden'});
   await page.locator('.sd-command-header .sd-menu-toggle').click();
   await page.getByRole('button',{name:locale==='fr'?'Recommencer l’entraînement':'Restart training',exact:true}).click();
   await page.locator('.sd-confirm .primary-action').click();
   await page.locator('.sd-console[data-phase="capture"]').waitFor();
   assert.deepEqual(await cards(),initial);
   for(const viewport of [{width:320,height:568},{width:360,height:640},{width:390,height:844},{width:412,height:915},{width:768,height:1024},{width:844,height:390},{width:1024,height:768},{width:1920,height:1080}]){
    await page.setViewportSize(viewport);
    await assertSkydeckFraming(page);
    const layout=await page.locator('.sd-board').evaluate(node=>({bottom:node.querySelector('.sd-console').getBoundingClientRect().bottom,height:innerHeight,scroll:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth,viewport:innerWidth}));
    assert.ok(layout.bottom<=layout.height+2&&layout.scroll<=layout.height+2&&layout.width<=layout.viewport+2,JSON.stringify({locale,viewport,layout}));
   }
   assert.deepEqual(await snapshot(),durable);
   await context.setOffline(true);await enterTraining();
   assert.deepEqual(await cards(),initial);
   assert.deepEqual(await snapshot(),durable);
  }finally{await context.close();}
 }
 console.log('Skydeck learning: automatic opening, strategic choice, forced hints, deterministic restart, FR/EN, 8 viewports, offline, durable data unchanged');
}

async function grimSanctuaryScreens(){
 const sizes=[[320,568],[360,640],[390,844],[412,915],[768,1024],[844,390],[1024,768],[1920,1080]];
 for(const locale of ["fr","en"]){
  const context=await browser.newContext({locale:locale==="fr"?"fr-FR":"en-US",viewport:{width:390,height:844},reducedMotion:"reduce"});
  try{
   await context.addInitScript(lang=>{localStorage.setItem("cardforge.language.v1",lang);},locale);
   const page=await context.newPage();await page.goto(HOST+"#game/clear-the-dungeon/statistics");
   await page.locator(".gds-content[data-ready=true]").waitFor();
   const before=await readSaved(page,"clear-the-dungeon");
   for(const [won,lost,abandoned] of [[0,0,0],[0,0,3],[0,4,0],[1,3,2],[2,2,0],[3,1,0],[4,0,0],[999,1000,10000]]){
    await page.evaluate(async fixture=>{
     const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("cardforge",1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
     try{await new Promise((resolve,reject)=>{const tx=db.transaction("statistics","readwrite");tx.objectStore("statistics").put(fixture);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);});}finally{db.close();}
    },{gameId:"clear-the-dungeon",played:won+lost+abandoned,won,lost,abandoned});
    await page.reload();await page.locator(".gds-content[data-ready=true]").waitFor();
    const rate=won+lost?won/(won+lost):null;
    assert.equal(await page.locator('[data-stat="rate"]').textContent(),rate===null?"—":new Intl.NumberFormat(locale,{style:"percent",maximumFractionDigits:1}).format(rate));
    assert.equal(Number(await page.locator(".gds-gem").getAttribute("data-fill")),rate??0);
    assert.equal(await page.locator(".gds-gem-lit").count(),rate>0?1:0);
    if(rate>0)assert.ok(Math.abs(await page.locator(".gds-gem-lit").evaluate(n=>parseFloat(n.style.clipPath.slice(6)))-(100-rate*100))<0.001,'CSSOM percent serialization tolerance');
    for(const [key,value] of Object.entries({won,lost,abandoned,total:won+lost+abandoned}))assert.equal(await page.locator('[data-stat="'+key+'"]').textContent(),new Intl.NumberFormat(locale).format(value));
   }
   const {mkdirSync}=await import("node:fs");mkdirSync("ux-screenshots",{recursive:true});
   for(const [width,height] of sizes){
    await page.setViewportSize({width,height});await page.evaluate(()=>document.fonts.ready);
    const images=page.locator(".gds-relic-art img");assert.equal(await images.count(),3);
    await images.evaluateAll(nodes=>Promise.all(nodes.map(n=>n.decode())));
    const geometry=await images.evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect(),p=n.parentElement.getBoundingClientRect(),label=n.closest(".gds-relic").querySelector(".gds-altar").getBoundingClientRect(),s=getComputedStyle(n);return {src:n.currentSrc,w:r.width,h:r.height,visible:n.naturalWidth>0&&s.visibility==="visible"&&s.display!=="none"&&Number(s.opacity)>0,inside:r.left>=p.left-1&&r.right<=p.right+1&&r.top>=p.top-1&&r.bottom<=label.top+1&&r.bottom<=innerHeight+1,hit:document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===n};}));
    assert.ok(geometry.every(g=>g.visible&&g.inside&&g.hit&&g.w>=32&&g.h>=32),JSON.stringify({locale,width,height,geometry}));
    assert.ok(await page.locator(".gds-altar").evaluateAll(nodes=>nodes.every(n=>Array.from(n.children).every(x=>{const a=x.getBoundingClientRect(),b=n.getBoundingClientRect();return a.top>=b.top+3&&a.bottom<=b.bottom-3&&a.left>=b.left+3&&a.right<=b.right-3&&x.scrollWidth<=x.clientWidth+1;}))));
    assert.ok(await images.evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).animationName==="none")));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+2&&document.documentElement.scrollWidth<=innerWidth+2),"sanctuary must fit viewport");
    await page.screenshot({path:"ux-screenshots/grim-statistics-"+locale+"-"+width+"x"+height+".png",animations:"disabled"});
   }
   for(const mode of ["off","on"]){
    await page.evaluate(mode=>document.documentElement.dataset.motion=mode,mode);
    const animation=await page.locator(".gds-torchlight").evaluate(n=>getComputedStyle(n).animationName);
    assert.equal(animation,mode==="off"?"none":"gds-torch");
   }
   assert.deepEqual(await readSaved(page,"clear-the-dungeon"),before);
   await ready(page);await context.setOffline(true);await page.reload();
   await page.locator(".gds-content[data-ready=true]").waitFor();await page.locator(".gds-relic-art img").evaluateAll(nodes=>Promise.all(nodes.map(n=>n.decode())));
  }finally{await context.close();}
 }
 console.log("Grim Delve sanctuary: rates, 8 viewports, FR/EN, relic geometry, motion and offline");
}

async function grimManualMatrix(){
 const sizes=[[320,568],[360,640],[390,844],[412,915],[768,1024],[844,390],[1024,768],[1920,1080]];
 const {mkdirSync}=await import("node:fs");mkdirSync("ux-screenshots/grim-manual",{recursive:true});
 const failures=[];
 for(const locale of ["fr","en"])for(const [width,height] of sizes){
  const context=await browser.newContext({locale:locale==="fr"?"fr-FR":"en-US",viewport:{width,height},reducedMotion:"reduce"});
  try{
   await context.addInitScript(lang=>localStorage.setItem("cardforge.language.v1",lang),locale);
   const page=await context.newPage();await page.goto(HOST+"#game/clear-the-dungeon/rules");
   const book=page.locator(".gdm-book");await book.waitFor();await page.evaluate(()=>document.fonts.ready);
   assert.equal(await book.locator(".gdm-toc button").count(),8);
   if(height>width)assert.ok(Math.abs(await book.locator(".gdm-paper").evaluate(n=>n.getBoundingClientRect().width/n.closest(".gdm-book").clientWidth)-.8)<.04);
   assert.ok(await book.locator(".gdm-toc").evaluate(n=>Array.from(n.children).every(x=>x.getBoundingClientRect().bottom<=n.getBoundingClientRect().bottom+1&&x.getBoundingClientRect().right<=n.getBoundingClientRect().right+1)));
   await page.screenshot({path:"ux-screenshots/grim-manual/"+locale+"-"+width+"x"+height+"-toc.png",animations:"disabled"});
   await book.locator(".gdm-toc button").first().click();
   for(let n=1;n<=24;n++){
    await book.locator('.gdm-page-body[data-page="'+n+'"]').waitFor();
    try{
     await book.locator("img").evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
     const issues=await book.evaluate(root=>{
      const result=[],rect=n=>n.getBoundingClientRect(),within=(a,b)=>a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1;
      const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
      const paper=root.querySelector(".gdm-paper"),visual=root.querySelector(".gdm-visual"),copy=root.querySelector(".gdm-copy"),title=root.querySelector("h2"),pageNo=root.querySelector(".gdm-page-no");
      if(overlap(rect(visual),rect(copy)))result.push("visual/copy overlap");
      for(const el of visual.querySelectorAll("figure,.gdm-diagram-label,.gdm-good,.gdm-bad,.gdm-placeholder,.gdm-flow,.gdm-diagram>small")){
       if(!within(rect(el),rect(visual)))result.push("visual overflow: "+el.textContent);
       if(overlap(rect(el),rect(copy))||overlap(rect(el),rect(title)))result.push("content overlap: "+el.textContent);
      }
      for(const el of root.querySelectorAll("h2,.gdm-rule,.gdm-tip,.gdm-takeaway,figcaption,.gdm-page-no,.gdm-nav button")){
       if(el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2)result.push("text overflow: "+el.textContent);
       if(el.closest(".gdm-paper")&&!within(rect(el),rect(paper)))result.push("paper overflow: "+el.textContent);
       if(!within(rect(el),{left:0,top:0,right:innerWidth,bottom:innerHeight}))result.push("viewport overflow: "+el.textContent);
      }
      if(overlap(rect(copy),rect(pageNo)))result.push("copy/pagination overlap");
      for(const el of root.querySelectorAll(".gdm-card-picture"))if(rect(el).width<30||rect(el).height<40)result.push("card too small");
      if(document.documentElement.scrollHeight>innerHeight+2||document.documentElement.scrollWidth>innerWidth+2)result.push("document scroll");
      return result;
     });
     assert.deepEqual(issues,[]);
    }catch(error){failures.push({locale,width,height,page:n,error:String(error)});}
    await page.screenshot({path:"ux-screenshots/grim-manual/"+locale+"-"+width+"x"+height+"-"+String(n).padStart(2,"0")+".png",animations:"disabled"});
    if(n<24)await book.locator(".gdm-nav button").last().click();
   }
  }finally{await context.close();}
 }
 assert.deepEqual(failures,[],"Grim Delve manual matrix: 384 configurations");
}

try{
  await waitForServer();
  browser=await chromium.launch({headless:true});
  await coldOfflineGameChunks();
  await grimSanctuaryScreens();
  await grimManualMatrix();
  await skydeckStatisticsScreens();
  await thunderfighterStatisticsScreens();
  await midnightBackNavigation();
  await midnightEndingReplay();
  await midnightStatisticsScreens();
  await skydeckLearningParity();
  await immersiveScreens();
  await stalePreviewRecovery();
  for(const locale of ['fr','en'])
    for(const mobile of [false,true])
      await journey(locale,mobile);
  console.log('CAR-42 PRODUCTION E2E PASS — FR/EN desktop keyboard and touch-emulated mobile, four games, offline service worker.');
}finally{
  if(browser)await browser.close();
  vite.kill('SIGTERM');
}
