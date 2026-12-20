import {chromium} from '@playwright/test';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {LEVELS,SAVE,parse} from '../web/src/watch-game.js';

const origin=process.env.WATCH_ORIGIN||'http://127.0.0.1:4312';
const server=process.env.WATCH_ORIGIN?null:await preview({preview:{host:'127.0.0.1',port:4312,strictPort:true}});
let browser,page;
try{
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 page=await browser.newPage({viewport:{width:960,height:600}});
 page.setDefaultTimeout(120000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const state=()=>page.evaluate(()=>window.__WATCH__().state);
 const saved=async()=>parse(await page.evaluate(key=>localStorage.getItem(key),SAVE));
 const ready=()=>page.waitForFunction(()=>window.__WATCH__?.().render?.state==='ready');
 const best=[null,null,null];
 await page.goto(origin+'/watch.html');await ready();
 for(const level of [1,2]){
  await page.locator('#level').press('ArrowDown');
  await page.waitForFunction(n=>window.__WATCH__().settings.level===n,level);
  await page.locator('#begin').press('Enter');
  const start=await state();
  assert.equal(start.level,level);assert.equal(start.phase,'running');
  await page.keyboard.down('Space');
  if(level===2){
   // Walk below the southern cabinets, collect the locker and return to the central firing lane.
   for(const [key,axis,threshold,sign] of [['s','z',6,1],['a','supplies',0,-1],['d','x',-.45,1],['w','z',1.9,-1]]){
    await page.keyboard.down(key);
    await page.waitForFunction(([axis,threshold,sign])=>{
     const s=window.__WATCH__().state;
     const actual=axis==='supplies'?s.supplies:s.player[axis];
     return actual*sign>=threshold*sign||s.phase!=='running';
    },[axis,threshold,sign]);
    await page.keyboard.up(key);
   }
   assert.equal((await state()).supplies,0);
  }
  let s=await state(),reloads=0,kit=false;
  while(s.phase==='running'&&s.time<75){
   const p=s.player;
   if(!p.reload&&!p.ammo&&p.reserve){
    await page.keyboard.press('r');reloads++;
   }
   if(!kit&&p.kits&&p.health<=55){
    await page.keyboard.press('h');kit=true;
   }
   await page.waitForFunction(t=>{
    const v=window.__WATCH__().state;
    return v.time>t||v.phase!=='running';
   },s.time);
   s=await state();
  }
  await page.keyboard.up('Space');
  assert.equal(s.phase,'won',s.reason);
  assert.equal(s.kills,LEVELS[level].counts.reduce((a,b)=>a+b,0));
  assert.ok(reloads>=2&&s.score>0);
  if(level===2){assert.ok(kit);assert.equal(s.player.kits,0);}
  best[level]=s.score;
  assert.deepEqual((await saved()).best,best);
  await page.screenshot({path:'test-results/watch-level-'+(level+1)+'-won.png'});
  await page.reload();await ready();
  assert.deepEqual(await page.evaluate(()=>window.__WATCH__().settings.best),best);
  assert.deepEqual((await saved()).best,best);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({origin,level:level+1,health:s.player.health,integrity:s.integrity,kills:s.kills,reloads,kit,stock:s.supplies,best}));
 }
}catch(error){
 console.error(await page?.evaluate(()=>window.__WATCH__?.().state).catch(()=>null));throw error;
}finally{await browser?.close();server?.httpServer.close();}
