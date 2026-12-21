import {chromium} from '@playwright/test';import {spawn} from 'node:child_process';
import {routeKeys} from './hannover-driver.mjs';
import {setHamburg} from '../web/src/geography.js';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';
import fs from 'node:fs/promises';import assert from 'node:assert/strict';
await fs.mkdir('test-results',{recursive:true});
const staticColliders=createHamburgColliders(setHamburg(JSON.parse(await fs.readFile('public/maps/bremen.json','utf8'))));
const origin=process.env.BREMEN_TEST_ORIGIN||'http://127.0.0.1:4205',prefix=process.env.BREMEN_TEST_ORIGIN?'bremen-live':'bremen';
const server=process.env.BREMEN_TEST_ORIGIN?null:spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4205','--strictPort'],{stdio:'ignore'});
let browser;const receipt={origin,checks:[],errors:[]};
try {
 if(server)for(let i=0;i<100;i++){try{if((await fetch(origin)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const transport=process.env.BREMEN_TEST_TRANSPORT?await import(process.env.BREMEN_TEST_TRANSPORT):null;
 async function page(mobile=false,clocked=false) {
  const c=await browser.newContext({viewport:mobile?{width:390,height:844}:clocked?{width:720,height:450}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,acceptDownloads:true});
  if(transport)await transport.configure(c,origin);const p=await c.newPage();if(clocked){const fixed=new Date('2026-12-17T00:00:00Z');await p.clock.install({time:fixed});await p.clock.pauseAt(new Date(fixed.valueOf()+10));}p.setDefaultTimeout(60000);p.on('pageerror',e=>{receipt.errors.push(e.message);console.log('PAGE ERROR',e.message);});return p;
 }
 const diag=p=>p.evaluate(()=>window.__ADIGUN_REGION__());async function until(page,condition){const start=Date.now();while(!await page.evaluate(condition)){assert.ok(Date.now()-start<60000,'Page bootstrap timed out');await new Promise(r=>setTimeout(r,100));}}
 console.log('Browser ready');const nav=await page();await nav.goto(origin+'/');console.log('Landing loaded');await nav.locator('#console-play').click();await nav.locator('a[href="./bremen.html"]').click();await nav.waitForFunction(()=>window.__ADIGUN_REGION__?.().region==='bremen');console.log('Native landing navigation passed');await nav.locator('#enter').click();for(const lang of ['en','de']){await nav.selectOption('#spoken-language',lang);await nav.locator('#speak').click();await nav.waitForFunction(()=>window.__ADIGUN_REGION__().voice.time>.2);assert.ok((await diag(nav)).voice.src.includes('bremen-'+lang+'.mp3'));}await nav.screenshot({path:`test-results/${prefix}-briefing.png`});console.log('Native audio playback passed');await nav.context().close();const p=await page(false,true);await p.goto(origin+'/bremen.html');console.log('Clocked Bremen document loaded');
 await until(p,()=>window.__ADIGUN_REGION__?.().region==='bremen');console.log('Bremen renderer ready');assert.equal((await diag(p)).render.region,'Bremen Altstadt OSM district');assert.equal((await diag(p)).render.buildings,7316);await p.locator('#enter').click();
 console.log('Briefing opened');const briefs=[];for(const lang of ['en','de','yo','pcm']){await p.selectOption('#language',lang);const text=await p.locator('.region-brief').innerText();assert.ok(text.includes('Oluwole'));briefs.push(text);}
 assert.equal(new Set(briefs).size,4);console.log('Four briefings passed');
 assert.equal(await p.locator('#spoken-language option').count(),2);
 await p.selectOption('#language','en');await p.locator('#begin').click();console.log('Starting drive under paused clock');
 let held=new Set();async function input(keys,ms=100){const next=new Set(keys);for(const k of held)if(!next.has(k))await p.keyboard.up(k);for(const k of next)if(!held.has(k))await p.keyboard.down(k);held=next;await p.clock.fastForward(ms);}
 const routeCadence=Number(process.env.BREMEN_TEST_DRIVE_MS||100);assert.ok([100,150].includes(routeCadence),'Unsupported native driver cadence');const start=Date.now();receipt.drivingViewport={width:720,height:450};receipt.legs=[];receipt.routeCadenceMs=routeCadence;
 for(let stage=0;stage<3;stage++) {
  let observation=await diag(p),s=observation.state;const memory={clear:p=>!staticColliders.some(c=>c.hit(p,1.25))};
  for(let i=0;s.expedition.phase==='route';i++){
   if(i%20===0)console.log('DRIVE',stage,i,JSON.stringify({x:s.x,z:s.z,speed:s.speed,vehicle:s.vehicle,heading:s.heading,remaining:s.expedition.remaining,index:s.mission?.index,target:s.mission?.points[s.mission.index]}));assert.ok(i<4200&&i*routeCadence<420000&&Date.now()-start<1800000,'Browser route driver exceeded allowance');
   assert.equal(s.expedition.active,true);assert.ok(!s.result||s.result.won);
   memory.life={cars:observation.render.ambient.carsSample,people:observation.render.ambient.peopleSample};
   const keys=routeKeys(s,memory.life.cars,memory);
   await input(keys,routeCadence);observation=await diag(p);s=observation.state;
  }
  await input([],0);assert.equal(s.expedition.phase,'inspect');
  for(let i=0;i<25;i++)await input([' ']);await input([],0);await p.keyboard.press('f');assert.equal((await diag(p)).state.inCar,false);
  for(let i=0;i<10;i++)await input(['e']);assert.ok((await diag(p)).state.expedition.progress>.8);
  await input([],100);assert.equal((await diag(p)).state.expedition.progress,0);
  for(let i=0;i<32;i++)await input(['e']);await input([],0);s=(await diag(p)).state;assert.equal(s.expedition.inspected.length,stage+1);
  receipt.legs.push({stage:stage+1,remaining:s.expedition.remaining,vehicle:s.vehicle});console.log('Bremen inspection complete',stage+1);
  if(stage<2)await p.keyboard.press('f');
 }
 let s=(await diag(p)).state;assert.equal(s.result.won,true);assert.equal(s.result.reward,1600);assert.equal(s.cash,3100);await p.setViewportSize({width:1280,height:800});await p.clock.fastForward(20);await p.screenshot({path:`test-results/${prefix}-won.png`});receipt.resultCaptureViewport={width:1280,height:800};await fs.writeFile(`test-results/${prefix}-driving-evidence.json`,JSON.stringify({...receipt,scope:'Keyboard-driven three-stop success; subsequent lifecycle checks are recorded separately',cash:s.cash,result:s.result,checkedAt:new Date().toISOString()},null,2)+'\n');
 await p.locator('#close').click();await p.clock.fastForward(20);await p.screenshot({path:`test-results/${prefix}-studio.png`});
 await p.reload();await until(p,()=>window.__ADIGUN_REGION__?.().region==='bremen');await p.locator('#enter').click();assert.equal((await diag(p)).state.expedition.completed,true);assert.equal((await diag(p)).state.cash,3100);await p.locator('#begin').click();assert.equal((await diag(p)).state.expedition.inspected.length,0);assert.equal((await diag(p)).state.expedition.completed,true);
 await p.keyboard.press('Escape');await p.locator('#world-travel').click();assert.equal(await p.locator('[data-world-region="hamburg"]').isDisabled(),true);await p.locator('#close').click();await p.keyboard.press('Escape');await p.locator('#recover').click();assert.equal((await diag(p)).state.expedition.active,false);
 await p.keyboard.press('Escape');const oldCash=(await diag(p)).state.cash;const chooser=p.waitForEvent('filechooser');await p.locator('#import').click();await(await chooser).setFiles({name:'invalid-bremen.json',mimeType:'application/json',buffer:Buffer.from('{broken')});assert.equal((await diag(p)).state.cash,oldCash);
 await p.locator('#world-travel').click();await p.locator('[data-world-region="hamburg"]').click();await p.waitForURL(/\/$/);await until(p,()=>!!window.__ADIGUN_DIAGNOSTICS__);
 await p.locator('#console-play').click();await p.locator('#start').click();await until(p,()=>window.__ADIGUN_DIAGNOSTICS__().playing===true);assert.equal((await p.evaluate(()=>window.__ADIGUN_DIAGNOSTICS__())).state.cash,3100);await p.keyboard.press('Escape');await p.locator('#world-travel').click();await p.locator('[data-world-region="bremen"]').click();await p.waitForURL(/bremen.html/);await until(p,()=>window.__ADIGUN_REGION__?.().region==='bremen');assert.equal((await diag(p)).state.cash,3100);assert.equal((await diag(p)).state.expedition.completed,true);await p.context().close();
 receipt.checks.push('Actual landing/map/audio, four written languages, complete keyboard-driven inspection round, one-time payment, reload/replay, invalid import protection, active-job transfer guard and connected Hamburg round trip');
 receipt.mobile=[];
 for(const lang of ['en','de','yo','pcm']){
  const m=await page(true);await m.goto(origin+'/bremen.html');await m.waitForFunction(()=>window.__ADIGUN_REGION__?.().region==='bremen');await m.locator('#enter').tap();await m.selectOption('#language',lang);await m.locator('#begin').tap();
  const cdp=await m.context().newCDPSession(m),r=await m.locator('[data-key="up"]').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});await m.waitForFunction(()=>window.__ADIGUN_REGION__().state.speed>3);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
  assert.equal(await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight),false);
  const hudRatio=await m.evaluate(()=>[...document.querySelectorAll('.region-head img,.region-head nav,.region-status,.region-foot>div:last-child,.region-touch button')].reduce((area,node)=>{const r=node.getBoundingClientRect();return area+r.width*r.height;},0)/(innerWidth*innerHeight));assert.ok(hudRatio<=.15,`Phone HUD occupies ${hudRatio}`);
  await m.locator('#menu').tap();const time=(await diag(m)).state.expedition.remaining;await m.waitForTimeout(150);assert.equal((await diag(m)).state.expedition.remaining,time);await m.screenshot({path:`test-results/${prefix}-${lang}-phone.png`});receipt.mobile.push({lang,overflow:false,pause:true,hudRatio});
  if(lang==='en'){
   const pending=m.waitForEvent('download');await m.locator('#export').tap();const exported=await pending,save=JSON.parse(await fs.readFile(await exported.path(),'utf8'));save.expedition.remaining=.15;
   const choose=m.waitForEvent('filechooser');await m.locator('#import').tap();await(await choose).setFiles({name:'bremen-near-deadline.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(save))});
   await m.waitForFunction(()=>window.__ADIGUN_REGION__().state.result?.won===false);const failed=(await diag(m)).state;assert.equal(failed.expedition.active,false);assert.equal(failed.result.reward,0);assert.equal(failed.cash,1500);
   receipt.deadlineFailure={setup:'Import a valid, exported active mission with 0.15 seconds remaining through the normal file chooser',nativeClock:true,reward:failed.result.reward,cash:failed.cash};
   await m.screenshot({path:`test-results/${prefix}-deadline-phone.png`});await m.locator('#retry').tap();await m.locator('#begin').tap();assert.ok((await diag(m)).state.expedition.remaining>890);
  }
  await m.context().close();
 }
 receipt.checks.push('All four phone languages, real touch acceleration, pause freeze and no document overflow');assert.deepEqual(receipt.errors,[]);receipt.checkedAt=new Date().toISOString();await fs.writeFile(`test-results/${prefix}-evidence.json`,JSON.stringify(receipt,null,2)+'\n');console.log(JSON.stringify(receipt));
} finally {await browser?.close();server?.kill();}
