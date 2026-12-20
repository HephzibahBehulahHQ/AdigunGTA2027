// Native clock and real keyboard input; never inject player state or success.
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {routeKeys} from './hannover-driver.mjs';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';
import {setHamburg} from '../web/src/geography.js';
import {preview} from 'vite';
const origin=process.env.SCHWERIN_ORIGIN||'http://127.0.0.1:4291';
const server=process.env.SCHWERIN_ORIGIN?null:await preview({preview:{host:'127.0.0.1',port:4291,strictPort:true}});

const map=JSON.parse(await fs.readFile('public/maps/schwerin.json','utf8'));
setHamburg(map);
const staticColliders=createHamburgColliders(map);
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];let held=new Set();
try{
 const page=await browser.newPage({viewport:{width:720,height:450}});
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
 page.on('console',m=>{if(m.type()==='error')console.error(m.text());});
 await page.goto(origin+'/schwerin.html');
 await page.locator('#enter').click();
 await page.locator('#begin').click();
 const diag=()=>page.evaluate(()=>window.__ADIGUN_REGION__());async function input(keys,ms=100){const next=new Set(keys);for(const k of held)if(!next.has(k))await page.keyboard.up(k);for(const k of next)if(!held.has(k))await page.keyboard.down(k);held=next;if(ms)await page.waitForTimeout(ms);}
 for(let stage=0;stage<3;stage++){
  let observation=await diag(),s=observation.state;
  const memory={clear:p=>!staticColliders.some(c=>c.hit(p,1.25))};
  let lastMotion={x:s.x,z:s.z,remaining:s.expedition.remaining};
 for(let frame=0;s.expedition.phase==='route';frame++){assert.ok(frame<25000,'Road leg exceeded allowance');assert.equal(s.expedition.active,true);assert.ok(s.health>0&&s.vehicle>0);memory.life={cars:observation.render.ambient.carsSample,people:observation.render.ambient.peopleSample};await input(routeKeys(s,memory.life.cars,memory));observation=await diag();s=observation.state;if(Math.hypot(s.x-lastMotion.x,s.z-lastMotion.z)>1)lastMotion={x:s.x,z:s.z,remaining:s.expedition.remaining};if(lastMotion.remaining-s.expedition.remaining>30){await fs.writeFile('test-results/schwerin-native-blocked.json',JSON.stringify({stage,frame,state:{x:s.x,z:s.z,heading:s.heading,speed:s.speed,vehicle:s.vehicle,remaining:s.expedition.remaining,index:s.mission?.index,next:s.mission?.points.slice(s.mission.index,s.mission.index+2)},keys:[...held],nearbyCars:observation.render.ambient.carsSample.filter(c=>Math.hypot(c.x-s.x,c.z-s.z)<30)},null,2));console.error(await fs.readFile('test-results/schwerin-native-blocked.json','utf8'));throw Error('Native driving stalled for 30 simulation seconds; see blocked diagnostics');}if(frame%100===0)console.log('DRIVE',stage,frame,JSON.stringify({x:s.x,z:s.z,speed:s.speed,remaining:s.expedition.remaining,vehicle:s.vehicle,index:s.mission?.index,heading:s.heading,keys:[...held]}));}
  assert.equal(s.expedition.phase,'photo');
  await input([' ']);
  await page.waitForFunction(()=>Math.abs(window.__ADIGUN_REGION__().state.speed)<.25);
  await input([]);
  await page.keyboard.press('f');
  await page.locator('#handoff').waitFor();
  await page.keyboard.press('e');
  await page.waitForFunction(()=>window.__ADIGUN_REGION__().render.lens!==null);
  await page.keyboard.press('e');
  assert.equal((await diag()).state.expedition.shots.length,stage);
  const angle=(await diag()).render.lens;
  await input([angle>0?'a':'d'],0);
  await page.waitForFunction(()=>window.__ADIGUN_REGION__().render.lens===0);
  await input([],0);
  await page.screenshot({path:'test-results/schwerin-stage-'+stage+'.png'});
  await page.keyboard.press('e');
  await page.waitForFunction(n=>window.__ADIGUN_REGION__().state.expedition.shots.length===n,stage+1);
  console.log('PHOTO',stage,(await diag()).state.expedition);
  if(stage<2){
   await page.keyboard.press('f');
   await page.waitForFunction(()=>window.__ADIGUN_REGION__().state.inCar);
  }
 }
 const final=(await diag()).state;
 assert.equal(final.result.reward,1750);
 assert.equal(final.cash,3250);
 assert.deepEqual(errors,[]);
 await page.reload();await page.locator('#enter').waitFor();
 assert.equal((await diag()).state.expedition.shots.length,3);
 console.log('Schwerin keyboard route, photos, payout and reload passed',origin);
}finally{await browser.close();server?.httpServer.close();}
