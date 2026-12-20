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
 for(let frame=0;s.expedition.phase==='route';frame++){assert.ok(frame<25000,'Road leg exceeded allowance');assert.equal(s.expedition.active,true);assert.ok(s.health>0&&s.vehicle>0);memory.life={cars:observation.render.ambient.carsSample,people:observation.render.ambient.peopleSample};await input(routeKeys(s,memory.life.cars,memory));observation=await diag();s=observation.state;if(Math.hypot(s.x-lastMotion.x,s.z-lastMotion.z)>1)lastMotion={x:s.x,z:s.z,remaining:s.expedition.remaining};if(lastMotion.remaining-s.expedition.remaining>30){await fs.writeFile('test-results/potsdam-native-blocked.json',JSON.stringify({stage,frame,state:{x:s.x,z:s.z,heading:s.heading,speed:s.speed,vehicle:s.vehicle,remaining:s.expedition.remaining,index:s.mission?.index,next:s.mission?.points.slice(s.mission.index,s.mission.index+2)},keys:[...held],nearbyCars:observation.render.ambient.carsSample.filter(c=>Math.hypot(c.x-s.x,c.z-s.z)<30)},null,2));console.error(await fs.readFile('test-results/potsdam-native-blocked.json','utf8'));throw Error('Native driving stalled for 30 simulation seconds; see blocked diagnostics');}if(frame%100===0)console.log('DRIVE',stage,frame,JSON.stringify({x:s.x,z:s.z,speed:s.speed,remaining:s.expedition.remaining,vehicle:s.vehicle,index:s.mission?.index,heading:s.heading,keys:[...held]}));}
  assert.equal(s.expedition.phase,'tune');
  await input([' ']);
  await page.waitForFunction(()=>Math.abs(window.__ADIGUN_REGION__().state.speed)<.25);
  await input([]);
  await page.keyboard.press('f');
  await page.waitForFunction(()=>!window.__ADIGUN_REGION__().state.inCar);
  async function walk(p,tolerance){
   const blocked=[];
   let observation=await diag();
   for(let i=0;i<240;i++){
    const current=observation.state;
    assert.ok(!current.inCar&&current.expedition.active);
    if(Math.hypot(p.x-current.x,p.z-current.z)<tolerance){await input([]);return;}
    const keys=footKeys(current,p,tolerance,observation.render.ambient.carsSample,blocked);
    await input(keys,80);
    observation=await diag();
    const next=observation.state;
    if(!keys.length)blocked.length=0;
    else if(next.elapsed>current.elapsed&&Math.hypot(next.x-current.x,next.z-current.z)<.01){
     const x=current.x+.8*(Number(keys.includes('d'))-Number(keys.includes('a')));
     const z=current.z+.8*(Number(keys.includes('s'))-Number(keys.includes('w')));
     blocked.push({x,z});
     if(blocked.length>5)blocked.shift();
    }
   }
   await input([],0);
   const {x,z}=observation.state;
   throw Error('Footpath blocked on stage '+stage+' '+JSON.stringify({x,z,target:p,blocked}));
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

// Replan a short pedestrian route from each actual position. A diagonal
// straight to Nauener Tor can run into its footprint or a stopped vehicle.
function footKeys(start,target,tolerance,cars,blocked){
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const nearby=cars.filter(c=>distance(c,start)<32);
 const step=.8,seen=new Set(['0,0']),queue=[{...start,i:0,j:0}];
 function clear(p,from){
  return !staticColliders.some(c=>c.hit(p,.5))&&
   !nearby.some(c=>distance(c,p)<1.9&&distance(c,p)<=distance(c,from))&&
   !blocked.some(b=>distance(b,p)<.32);
 }
 for(let n=0;n<queue.length&&n<2200;n++){
  const from=queue[n],choices=[];
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
   const i=from.i+dx,j=from.j+dz,id=i+','+j;
   if(seen.has(id))continue;
   const p={i,j,x:start.x+i*step,z:start.z+j*step};
   if(!clear(p,from)||!clear({x:(p.x+from.x)/2,z:(p.z+from.z)/2},from))continue;
   seen.add(id);
   p.keys=from.keys||[dx>0?'d':dx<0?'a':'',dz>0?'s':dz<0?'w':''].filter(Boolean);
   if(distance(p,target)<tolerance)return p.keys;
   choices.push(p);
  }
  choices.sort((a,b)=>distance(a,target)-distance(b,target));
  queue.push(...choices);
 }
 return []; // Let crossing traffic clear, then sample the live scene again.
}
