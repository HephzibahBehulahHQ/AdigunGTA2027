// Real input/release smoke; overlap mechanics are covered by explicit source regressions.
import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin=process.env.TRAFFIC_TEST_ORIGIN||'http://127.0.0.1:4211',live=origin==='https://adigungta2027.hephzibahbehulah.com',prefix=live?'traffic-live':'traffic-local';
const server=process.env.TRAFFIC_TEST_ORIGIN?null:spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4211','--strictPort'],{stdio:'ignore'}),transport=process.env.TRAFFIC_TEST_TRANSPORT?await import(process.env.TRAFFIC_TEST_TRANSPORT):null;
const receipt={origin,scope:'Ordinary-clock Hamburg keyboard and Bremen touch input; not full mission acceptance or a staged public NPC overlap',checks:[],errors:[]};let browser;
try{if(server){let ready=false;for(let i=0;i<100;i++){try{if((await fetch(origin)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready,'Compiled preview unavailable');}
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const mobile of [false,true]){const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile});if(transport)await transport.configure(context,origin);const page=await context.newPage();page.on('pageerror',e=>receipt.errors.push(e.message));const diag=()=>page.evaluate(()=>window.__ADIGUN_REGION__?.()||window.__ADIGUN_DIAGNOSTICS__());
 if(mobile){await page.goto(origin+'/bremen.html');await page.waitForFunction(()=>window.__ADIGUN_REGION__?.().region==='bremen',{},{timeout:90000});await page.locator('#enter').tap();await page.locator('#begin').tap();}else{await page.goto(origin+'/');await page.locator('#console-play').click();await page.locator('#start').click();await page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__?.().render.region==='Hamburg OSM district'&&document.getElementById('welcome').hidden,{},{timeout:90000});}
 const initial=await diag(),start=initial.state;
 const wheels=initial.render.trafficWheels;
 assert.equal(wheels.batches,2);
 assert.equal(wheels.wheels,wheels.samples.length*4);
 let touchClient;if(mobile){touchClient=await context.newCDPSession(page);const r=await page.locator('[data-key="up"]').boundingBox();await touchClient.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:1}]});}else await page.keyboard.down('w');
 await page.waitForFunction(({x,z})=>{const s=(window.__ADIGUN_REGION__?.()||window.__ADIGUN_DIAGNOSTICS__()).state;return Math.hypot(s.x-x,s.z-z)>2;},{x:start.x,z:start.z},{timeout:60000});if(mobile)await touchClient.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await page.keyboard.up('w');
 if(mobile){const r=await page.locator('[data-key="brake"]').boundingBox();await touchClient.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:1}]});}else await page.keyboard.down(' ');
 await page.waitForFunction(()=>Math.abs((window.__ADIGUN_REGION__?.()||window.__ADIGUN_DIAGNOSTICS__()).state.speed)<.5,{},{timeout:60000});if(mobile)await touchClient.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await page.keyboard.up(' ');const end=await diag();assert.ok(end.state.vehicle>0&&end.state.health>0);assert.equal(end.render.traffic,36);assert.equal(end.render.pedestrians,48);
 const moved=end.render.trafficWheels.samples.find(sample=>{
  const before=wheels.samples.find(w=>w.id===sample.id);
  return before&&sample.distance>before.distance&&sample.roll!==before.roll;
 });
 assert.ok(moved,'ambient wheels should turn during actual lane travel');
 assert.ok(Math.abs(moved.roll-(-moved.distance/.48)%(2*Math.PI))<1e-8);
 await page.screenshot({path:'test-results/'+prefix+'-drive-'+(mobile?'phone':'keyboard')+'.png'});
 if(mobile)await page.locator('#menu').tap();else await page.keyboard.press('Escape');const frozen=await diag(),paused=frozen.state.elapsed;await page.waitForTimeout(200);assert.equal((await diag()).state.elapsed,paused);assert.deepEqual((await diag()).render.trafficWheels,frozen.render.trafficWheels);assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1),true);await page.screenshot({path:`test-results/${prefix}-${mobile?'phone':'keyboard'}.png`});receipt.checks.push({region:mobile?'bremen':'hamburg',input:mobile?'native touch':'keyboard',movement:true,braking:true,pause:true,overflow:false,vehicle:end.state.vehicle,traffic:end.render.traffic,wheelSample:moved,pedestrians:end.render.pedestrians});await context.close();}
 assert.deepEqual(receipt.errors,[]);receipt.checkedAt=new Date().toISOString();await fs.writeFile(`test-results/${prefix}-browser.json`,JSON.stringify(receipt,null,2)+'\n');console.log(JSON.stringify(receipt));
}finally{await browser?.close();server?.kill();}
