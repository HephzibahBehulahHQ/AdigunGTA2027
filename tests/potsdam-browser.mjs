// Native clock and real keyboard input; never inject player state or success.
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {routeKeys} from './hannover-driver.mjs';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';
import {setHamburg} from '../web/src/geography.js';
import {BEACONS} from '../web/src/potsdam-mission.js';
import {preview} from 'vite';
const origin=process.env.POTSDAM_ORIGIN||'http://127.0.0.1:4294';
const server=process.env.POTSDAM_ORIGIN?null:await preview({preview:{host:'127.0.0.1',port:4294,strictPort:true}});

const map=JSON.parse(await fs.readFile(process.env.POTSDAM_MAP||'public/maps/potsdam.json','utf8'));
setHamburg(map);
const staticColliders=createHamburgColliders(map);
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];let held=new Set();
try{
 const page=await browser.newPage({viewport:{width:720,height:450}});
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
 page.on('console',m=>{if(m.type()==='error')console.error(m.text());});
 await page.goto(origin+'/potsdam.html');
 await page.locator('#enter').click();
 await page.locator('#begin').click();
 const diag=()=>page.evaluate(()=>window.__ADIGUN_REGION__());async function input(keys,ms=100){const next=new Set(keys);for(const k of held)if(!next.has(k))await page.keyboard.up(k);for(const k of next)if(!held.has(k))await page.keyboard.down(k);held=next;if(ms)await page.waitForTimeout(ms);}
 for(let stage=0;stage<3;stage++){
  let observation=await diag(),s=observation.state;
  const memory={clear:p=>!staticColliders.some(c=>c.hit(p,1.25))};
  let lastMotion={x:s.x,z:s.z,remaining:s.expedition.remaining};
 for(let frame=0;s.expedition.phase==='route';frame++){assert.ok(frame<25000,'Road leg exceeded allowance');assert.equal(s.expedition.active,true);assert.ok(s.health>0&&s.vehicle>0);await input(routeKeys(s,observation.render.ambient.carsSample,memory));observation=await diag();s=observation.state;if(Math.hypot(s.x-lastMotion.x,s.z-lastMotion.z)>1)lastMotion={x:s.x,z:s.z,remaining:s.expedition.remaining};if(lastMotion.remaining-s.expedition.remaining>30){await fs.writeFile('test-results/potsdam-native-blocked.json',JSON.stringify({stage,frame,state:{x:s.x,z:s.z,heading:s.heading,speed:s.speed,vehicle:s.vehicle,remaining:s.expedition.remaining,index:s.mission?.index,next:s.mission?.points.slice(s.mission.index,s.mission.index+2)},keys:[...held],nearbyCars:observation.render.ambient.carsSample.filter(c=>Math.hypot(c.x-s.x,c.z-s.z)<30)},null,2));console.error(await fs.readFile('test-results/potsdam-native-blocked.json','utf8'));throw Error('Native driving stalled for 30 simulation seconds; see blocked diagnostics');}if(frame%100===0)console.log('DRIVE',stage,frame,JSON.stringify({x:s.x,z:s.z,speed:s.speed,remaining:s.expedition.remaining,vehicle:s.vehicle,index:s.mission?.index,heading:s.heading,keys:[...held]}));}
  assert.equal(s.expedition.phase,'tune');
  await input([' ']);
  await page.waitForFunction(()=>Math.abs(window.__ADIGUN_REGION__().state.speed)<.25);
  await input([]);
  await page.keyboard.press('f');
  await page.waitForFunction(()=>!window.__ADIGUN_REGION__().state.inCar);
  async function walk(p,tolerance){
   for(let i=0;i<200;i++){
    const current=(await diag()).state;
    const dx=p.x-current.x,dz=p.z-current.z;
    if(Math.hypot(dx,dz)<tolerance){await input([]);return;}
    const keys=[];
    if(Math.abs(dx)>.7)keys.push(dx>0?'d':'a');
    if(Math.abs(dz)>.7)keys.push(dz>0?'s':'w');
    await input(keys,60);
   }
   throw Error('Footpath blocked on stage '+stage);
  }
  const b=BEACONS[stage];await walk(b,2.1);
  await page.locator('#tuner').waitFor();
  assert.ok(await page.locator('#handoff').isDisabled());
  for(let i=1;i<b.pulse;i++)await page.keyboard.press('ArrowRight');
  for(let i=0;i<b.offset;i++)await page.keyboard.press('ArrowUp');
  await page.waitForFunction(()=>!document.getElementById('handoff').disabled);
  await page.screenshot({path:'test-results/potsdam-stage-'+stage+'.png'});
  await input(['e'],0);
  await page.waitForFunction(n=>window.__ADIGUN_REGION__().state.expedition.lit.length===n,stage+1);
  await input([]);
  console.log('SYNC',stage,(await diag()).state.expedition);
  if(stage<2){
   const current=(await diag()).state;
   await walk({x:current.carX,z:current.carZ},7);
   await page.keyboard.press('f');
   await page.waitForFunction(()=>window.__ADIGUN_REGION__().state.inCar);
  }
 }
 const final=(await diag()).state;
 assert.equal(final.result.reward,1900);
 assert.equal(final.cash,3400);
 assert.deepEqual(errors,[]);
 await page.reload();await page.locator('#enter').waitFor();
 assert.equal((await diag()).state.expedition.lit.length,3);
 console.log('Potsdam keyboard route, tuning, payout and reload passed',origin);
}finally{await browser.close();server?.httpServer.close();}
