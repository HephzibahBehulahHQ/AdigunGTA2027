// Actual touch pickup/reload from this suite's genuine keyboard-handoff export.
// This certifies the phone handoff and controls, not a full phone-driven city mission.
import {footKeys} from './footpath-driver.mjs';
import {setHamburg} from '../web/src/geography.js';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
const staticColliders=createHamburgColliders(setHamburg(JSON.parse(await fs.readFile('public/maps/hannover.json','utf8'))));
const origin=process.env.HANNOVER_TEST_ORIGIN||'http://127.0.0.1:5183',bytes=await fs.readFile('/tmp/hannover-native-first-handoff.json'),save=JSON.parse(bytes),hash=createHash('sha256').update(bytes).digest('hex');
assert.equal(hash,process.env.HANNOVER_HANDOFF_SHA,'Require the export hash established by the full suite');assert.equal(save.region,'hannover');assert.equal(save.expedition.phase,'handoff');assert.equal(save.expedition.stage,0);assert.equal(save.expedition.hasToolkit,false);assert.deepEqual(save.expedition.visited,[]);
const transport=process.env.HANNOVER_TEST_TRANSPORT?await import(process.env.HANNOVER_TEST_TRANSPORT):null,browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const receipt={origin,scope:'Native touch pickup from genuine keyboard handoff export; not full phone mission',handoffSha256:hash,languages:[],errors:[]};
try{for(const lang of ['en','de','yo','pcm']){const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});if(transport)await transport.configure(context,origin);const page=await context.newPage();page.on('pageerror',e=>receipt.errors.push(e.message));await page.goto(origin+'/hannover.html');await page.waitForFunction(()=>window.__ADIGUN_REGION__?.().region==='hannover',{},{timeout:90000});await page.locator('#close').tap();await page.locator('#menu').tap();const chooserPromise=page.waitForEvent('filechooser');await page.locator('#import').tap();await (await chooserPromise).setFiles({name:'actual-keyboard-handoff.json',mimeType:'application/json',buffer:bytes});await page.waitForFunction(()=>window.__ADIGUN_REGION__().state.expedition.phase==='handoff');await page.locator('#brief').tap();await page.selectOption('#language',lang);await page.locator('#begin').tap();
const diag=()=>page.evaluate(()=>window.__ADIGUN_REGION__().state),client=await context.newCDPSession(page);let held=[];
async function touch(keys){if(keys.join('|')===held.join('|')){await page.waitForTimeout(100);return;}if(held.length)await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});const points=[];for(const [i,key] of keys.entries()){const box=await page.locator(key==='e'?'#handoff':`[data-key="${key}"]`).boundingBox();assert.ok(box);points.push({x:box.x+box.width/2,y:box.y+box.height/2,id:i+1});}if(points.length)await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});held=keys;await page.waitForTimeout(100);}
for(const [key,sign] of [['down',-1],['up',1]]){const start=await diag();for(let i=0;i<200;i++){await touch([key]);const now=await diag();if(Math.hypot(now.x-start.x,now.z-start.z)>1&&now.speed*sign>1)break;assert.ok(i<199,'Touch driving did not advance');}await touch([]);for(let i=0;i<300&&Math.abs((await diag()).speed)>.3;i++)await touch(['brake']);await touch([]);assert.ok(Math.abs((await diag()).speed)<.5);}await page.locator('#interact').tap();assert.equal((await diag()).inCar,false);
async function walk(p,radius){
 const directions={a:'left',d:'right',w:'up',s:'down'},blocked=[];
 for(let i=0;i<1000;i++){
  const {state:s,render}=await page.evaluate(()=>window.__ADIGUN_REGION__());
  assert.ok(!s.inCar&&s.expedition.active);
  if(Math.hypot(s.x-p.x,s.z-p.z)<=radius){await touch([]);return;}
  const keys=footKeys(staticColliders,s,p,radius,render.ambient.carsSample,blocked);
  await touch(keys.map(k=>directions[k]));
  const next=await diag();
  if(!keys.length)blocked.length=0;
  else if(next.elapsed>s.elapsed&&Math.hypot(next.x-s.x,next.z-s.z)<.01){
   blocked.push({x:s.x+.8*(Number(keys.includes('d'))-Number(keys.includes('a'))),
    z:s.z+.8*(Number(keys.includes('s'))-Number(keys.includes('w')))});
   if(blocked.length>5)blocked.shift();
  }
 }
 throw Error('Touch approach blocked '+JSON.stringify({p,lang,blocked}));
}
await walk({x:722.39,z:-43.06},3);await walk({x:737.81,z:-44.54},1.5);for(let i=0;i<300&&(await diag()).expedition.progress<.25;i++)await touch(['e']);assert.ok((await diag()).expedition.progress>=.25,JSON.stringify(await page.evaluate(()=>{const d=window.__ADIGUN_REGION__(),s=d.state;return {phase:s.expedition.phase,stage:s.expedition.stage,progress:s.expedition.progress,inCar:s.inCar,speed:s.speed,x:s.x,z:s.z,carX:s.carX,carZ:s.carZ,inputs:d.input};})));await touch([]);await page.waitForFunction(()=>window.__ADIGUN_REGION__().state.expedition.progress===0);assert.equal((await diag()).expedition.stage,0);assert.equal((await diag()).expedition.hasToolkit,false);for(let i=0;i<500&&(await diag()).expedition.stage===0;i++)await touch(['e']);await touch([]);let s=await diag();assert.equal(s.expedition.stage,1);assert.equal(s.expedition.hasToolkit,true);assert.equal(s.cash,1500);assert.equal(s.language,lang);
await page.locator('#menu').tap();const remaining=(await diag()).expedition.remaining;await page.waitForTimeout(200);assert.equal((await diag()).expedition.remaining,remaining);await page.locator('#save').tap();await page.reload();await page.waitForFunction(()=>window.__ADIGUN_REGION__?.().region==='hannover',{},{timeout:90000});s=await diag();assert.equal(s.expedition.hasToolkit,true);assert.equal(s.expedition.stage,1);assert.equal(s.language,lang);assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1),true);receipt.languages.push({lang,driveForward:true,driveReverse:true,brake:true,touchPickup:true,interruptedHold:true,pause:true,reloadCargo:true,overflow:false});await context.close();console.log('Native touch pickup passed',lang);}
assert.deepEqual(receipt.errors,[]);await fs.writeFile('/tmp/hannover-phone-receipt.json',JSON.stringify(receipt,null,2)+'\n');}finally{await browser.close();}
