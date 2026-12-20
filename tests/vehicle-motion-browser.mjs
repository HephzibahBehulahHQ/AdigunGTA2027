// Real forward/turn/brake/pause/foot controls at the native Hamburg spawn.
import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin=process.env.VEHICLE_MOTION_ORIGIN||'http://127.0.0.1:4217',server=process.env.VEHICLE_MOTION_ORIGIN?null:spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4217','--strictPort'],{stdio:'ignore'});
const transport=process.env.VEHICLE_MOTION_TRANSPORT?await import(process.env.VEHICLE_MOTION_TRANSPORT):null,receipt={origin,scope:'Native spawn driving/turn/brake, visual wheel motion, pause and on-foot isolation; not a new physics model or completed mission',cases:[],errors:[]};let browser;
try{
 if(server){let ready=false;for(let i=0;i<100;i++){try{if((await fetch(origin)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready);}
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const mobile of [false,true]){
  const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile});if(transport)await transport.configure(context,origin);const page=await context.newPage(),cdp=mobile?await context.newCDPSession(page):null;page.on('pageerror',e=>receipt.errors.push(e.message));const diag=()=>page.evaluate(()=>window.__ADIGUN_DIAGNOSTICS__());
  if(mobile)await page.clock.install();
  await page.goto(origin+'/');await page.waitForFunction(()=>typeof window.__ADIGUN_LANDING__==='function',null,{timeout:90000});await page.locator('#console-play').click({timeout:90000});await page.locator('#start').click();await page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__?.().render.characters?.state==='ready',null,{timeout:90000});
  const start=(await diag()).state;assert.equal((await diag()).render.vehicleWheels.length,4);
  await page.locator('#pause').click();
  if(mobile)await page.locator('#cockpit-view').tap();else await page.locator('#cockpit-view').click();
  await page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__().render.instruments?.gear==='D');
  const cabin=(await diag()).render;
  assert.equal(cabin.cameraMode,'cockpit');
  assert.equal(cabin.driverGrip.cockpit,true);
  assert.equal(cabin.driverGrip.grips.length,2);
  assert.ok(cabin.driverGrip.grips.every(g=>g.error<.005));
  assert.ok(cabin.rearView.centerY<.3);
  assert.ok(cabin.rearView.frames>0);
  assert.ok(cabin.rearView.height<=.07&&cabin.rearView.width<=.65);
  assert.equal(cabin.instruments.energy,Math.ceil(start.energy[start.car]));
  await page.screenshot({path:'test-results/cockpit-'+(mobile?'phone':'desktop')+'.png'});
  async function point(key,id){const box=await page.locator('#touch [data-key="'+key+'"]').boundingBox();assert.ok(box);return {x:box.x+box.width/2,y:box.y+box.height/2,id};}
  const up=mobile?await point('up',1):null,right=mobile?await point('right',2):null,down=mobile?await point('down',3):null;
  // Bound pedal durations independently of renderer / CDP latency. The touch
  // events and simulation run unchanged. Resume wall time before testing pause.
  const touch=touchPoints=>cdp.send('Input.dispatchTouchEvent',{type:touchPoints.length?'touchStart':'touchEnd',touchPoints});
  if(mobile){
   await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now())+1500));
   await touch([up]);
   for(let i=0;i<4;i++)await page.clock.fastForward(100);
   await touch([up,right]);
   for(let i=0;i<2;i++)await page.clock.fastForward(100);
   await touch([]);
  }else{
   await page.keyboard.down('w');
   await page.waitForFunction(({x,z})=>{const s=window.__ADIGUN_DIAGNOSTICS__().state;return Math.hypot(s.x-x,s.z-z)>1.2;},{x:start.x,z:start.z});
   await page.keyboard.down('a');
   await page.waitForFunction(({x,z})=>{
    const {state:s,render:{vehicleWheels:w}}=window.__ADIGUN_DIAGNOSTICS__();
    return Math.hypot(s.x-x,s.z-z)>3&&w.some(x=>x.front&&Math.abs(x.steer)>.03)&&w.every(x=>Math.abs(x.roll)>.1);
   },{x:start.x,z:start.z});
  }
  const turning=await diag();
  assert.ok(Math.hypot(turning.state.x-start.x,turning.state.z-start.z)>3);
  assert.equal(turning.render.instruments.gear,'D');
  assert.equal(turning.render.instruments.speed,Math.round(Math.abs(turning.state.speed)*3.6));
  assert.ok(turning.render.rearView.frames>cabin.rearView.frames);
  assert.notDeepEqual(turning.render.rearView.position,cabin.rearView.position);
  const front=turning.render.vehicleWheels.find(w=>w.front);
  assert.ok(Math.abs(front.steer)>.03);
  const hands=turning.render.driverGrip;
  assert.ok(Math.abs(hands.turn)>.1&&Math.sign(hands.turn)===Math.sign(front.steer));
  assert.ok(hands.grips.every(g=>g.error<.005));
  assert.notDeepEqual(hands.grips,cabin.driverGrip.grips);
  assert.equal(turning.render.steeringAngle,front.steer*10);
  assert.ok(turning.render.vehicleWheels.filter(w=>!w.front).every(w=>w.steer===0));
  if(mobile){
   await touch([down]);
   for(let i=0;i<6;i++)await page.clock.fastForward(100);
   await touch([]);
   await page.clock.resume();
   await page.waitForFunction(()=>Math.abs(window.__ADIGUN_DIAGNOSTICS__().state.speed)<.1);
  }else{
   await page.keyboard.up('a');await page.keyboard.up('w');await page.keyboard.down('Space');
   await page.waitForFunction(()=>Math.abs(window.__ADIGUN_DIAGNOSTICS__().state.speed)<.1);
   await page.keyboard.up('Space');
  }
  await page.locator('#pause').click();const paused=await diag();await page.waitForTimeout(300);assert.deepEqual((await diag()).render.vehicleWheels,paused.render.vehicleWheels);assert.equal((await diag()).state.elapsed,paused.state.elapsed);assert.deepEqual((await diag()).render.rearView,paused.render.rearView);await page.locator('#cockpit-view').click();
  await page.waitForFunction(()=>{
   const {cameraMode,instruments}=window.__ADIGUN_DIAGNOSTICS__().render;
   return cameraMode==='chase'&&instruments===null;
  });
  assert.equal((await diag()).render.rearView,null);
  assert.equal((await diag()).render.driverGrip.cockpit,false);
  await page.locator('#pause').click();await page.locator('#vehicle-view').click();
  await page.waitForFunction(()=>{const r=window.__ADIGUN_DIAGNOSTICS__().render;return r.cameraMode==='vehicle'&&r.characters.cameraHeight<2.5&&r.characters.cameraDistance<8;});await page.screenshot({path:`test-results/vehicle-motion-${mobile?'phone':'desktop'}.png`});
  if(mobile){await page.locator('#pause').tap();await page.locator('#menu-vehicle').tap();}else await page.keyboard.press('f');await page.waitForFunction(()=>!window.__ADIGUN_DIAGNOSTICS__().state.inCar);const onFoot=await diag();if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[up]});else await page.keyboard.down('w');await page.waitForFunction(({x,z})=>{const s=window.__ADIGUN_DIAGNOSTICS__().state;return Math.hypot(s.x-x,s.z-z)>.7;},{x:onFoot.state.x,z:onFoot.state.z});if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await page.keyboard.up('w');const afterFoot=await diag();
  await page.locator('#pause').click();
  assert.ok(await page.locator('#cockpit-view').isDisabled());
  assert.equal(afterFoot.render.driverGrip,null);
  assert.deepEqual(afterFoot.render.vehicleWheels.map(w=>w.roll),onFoot.render.vehicleWheels.map(w=>w.roll));assert.equal(afterFoot.state.carX,onFoot.state.carX);assert.equal(afterFoot.state.carZ,onFoot.state.carZ);assert.equal(afterFoot.state.cash,start.cash);assert.equal(afterFoot.state.vehicle,start.vehicle);assert.equal(afterFoot.state.wanted,0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1),true);
  receipt.cases.push({mobile,input:mobile?'CDP touch steering and braking with controlled pedal durations':'Native keyboard',nativeDrivingAndFrontSteering:true,brakeAndPause:true,onFootDoesNotRollCar:true,cashUnchanged:true,noOverflow:true,instruments:turning.render.instruments,rearView:turning.render.rearView,steeringAngle:turning.render.steeringAngle,wheelsWhileTurning:turning.render.vehicleWheels,frameMs:mobile?null:turning.frameMs});await context.close();console.log('Native vehicle motion passed',mobile?'phone':'desktop');
 }
 assert.deepEqual(receipt.errors,[]);receipt.checkedAt=new Date().toISOString();await fs.writeFile('test-results/vehicle-motion-ui.json',JSON.stringify(receipt,null,2)+'\n');
}finally{await browser?.close();server?.kill();}
