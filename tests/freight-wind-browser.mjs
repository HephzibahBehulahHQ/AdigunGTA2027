import {chromium} from '@playwright/test';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {SAVE,LEVELS,ZONE,HANGAR,parse} from '../web/src/freight-game.js';

// Observe a normal simulation and send only browser keyboard events. Keep one
// context across both challenges so a later result must preserve the first.
const origin=process.env.FREIGHT_ORIGIN||'http://127.0.0.1:4309';
const server=process.env.FREIGHT_ORIGIN?null:await preview({preview:{host:'127.0.0.1',port:4309,strictPort:true}});
let browser,page;
try{
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 page=await browser.newPage({viewport:{width:960,height:600}});
 page.setDefaultTimeout(120000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const state=()=>page.evaluate(()=>window.__FREIGHT__().state);
 const saved=async()=>parse(await page.evaluate(key=>localStorage.getItem(key),SAVE));
 const ready=()=>page.waitForFunction(()=>window.__FREIGHT__?.().render?.state==='ready');
 const down=k=>page.keyboard.down(k),up=k=>page.keyboard.up(k);
 async function act(stage){
  await down('e');
  await page.waitForFunction(stage=>{
   const s=window.__FREIGHT__().state;
   return s.stage===stage||s.phase==='lost';
  },stage);
  await up('e');
  await page.waitForFunction(()=>!window.__FREIGHT__().state.lastInteract||window.__FREIGHT__().state.phase==='lost');
  assert.equal((await state()).stage,stage);
 }
 await page.goto(origin+'/freight.html');await ready();
 const best=[null,null,null];
 for(const level of [1,2]){
  await page.locator('#level').press('ArrowDown');
  await page.waitForFunction(level=>window.__FREIGHT__().settings.level===level,level);
  await page.locator('#begin').press('Enter');
  const start=await state();
  assert.equal(start.phase,'running');assert.equal(start.level,level);
  assert.deepEqual(start.wind,LEVELS[level].wind);
  await down('s');
  await page.waitForFunction(()=>{const s=window.__FREIGHT__().state;return s.player.z-s.plane.z>=.6;});
  await up('s');await act('ramp');await act('release');
  await page.waitForFunction(gate=>{
   const s=window.__FREIGHT__().state;
   return s.plane.ramp===1&&s.plane.z<=gate;
  },level===1?334:269);
  await act('roll');
  await page.waitForFunction(()=>window.__FREIGHT__().state.stage==='fall');
  const drop=await state();
  await page.waitForFunction(t=>window.__FREIGHT__().state.time>=t+.3,drop.time);
  await act('chute');
  let held='',braking=false,corrections=0,flight=await state();
  while(flight.phase==='running'&&flight.stage==='chute'){
   // Correct anticipated lateral drift with the actual left/right keys.
   const predicted=flight.car.x+.7*flight.car.vx;
   const key=predicted>1?'a':predicted< -1?'d':'';
   if(key!==held){
    if(held)await up(held);
    if(key){await down(key);corrections++;}
    held=key;
   }
   if(!braking&&flight.car.y<8){await down('Space');braking=true;}
   await page.waitForFunction(t=>{const s=window.__FREIGHT__().state;return s.time>t||s.phase!=='running';},flight.time);
   flight=await state();
  }
  if(held)await up(held);
  if(braking)await up('Space');
  assert.ok(corrections>0&&braking);
  assert.equal(flight.stage,'drive',flight.reason);
  assert.ok(flight.impact<=8.3&&flight.accuracy<=ZONE.radius);
  await down('w');
  await page.waitForFunction(()=>{const s=window.__FREIGHT__().state;return s.car.z<=-105||s.phase==='lost';});
  await up('w');await down('Space');
  await page.waitForFunction(()=>window.__FREIGHT__().state.phase!=='running');
  await up('Space');
  const result=await state();
  assert.equal(result.phase,'won',result.reason);
  assert.ok(result.score>0&&result.stop>=1);
  assert.ok(Math.hypot(result.car.x-HANGAR.x,result.car.z-HANGAR.z)<=HANGAR.radius);
  best[level]=result.score;
  assert.deepEqual((await saved()).best,best);
  await page.screenshot({path:'test-results/freight-wind-'+(level+1)+'-won.png'});
  await page.reload();await ready();
  assert.deepEqual((await saved()).best,best);
  assert.deepEqual(await page.evaluate(()=>window.__FREIGHT__().settings.best),best);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({origin,level:level+1,wind:result.wind,corrections,impact:result.impact,accuracy:result.accuracy,time:result.time,best}));
 }
}catch(error){
 console.error(await page?.evaluate(()=>window.__FREIGHT__?.().state).catch(()=>null));
 throw error;
}finally{await browser?.close();server?.httpServer.close();}