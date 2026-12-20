import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {preview} from 'vite';

const origin=process.env.INCIDENT_ORIGIN||'http://127.0.0.1:4315/';
const server=process.env.INCIDENT_ORIGIN?null:await preview({preview:{host:'127.0.0.1',port:4315,strictPort:true}});
const errors=[];
let browser,page;
try{
 await mkdir('test-results',{recursive:true});
 browser=await chromium.launch({
  executablePath:process.env.BROWSER_EXECUTABLE_PATH||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'/usr/bin/google-chrome'),
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']
 });
 page=await browser.newPage({viewport:{width:1080,height:700},locale:'en-US',reducedMotion:'no-preference'});
 page.setDefaultTimeout(90000);
 page.on('pageerror',error=>errors.push(error.message));
 page.on('console',message=>{
  if(message.type()==='error'||/shader error|context lost/i.test(message.text()))errors.push(message.text());
 });
 const diag=()=>page.evaluate(()=>window.__ADIGUN_DIAGNOSTICS__());
 const shot=name=>page.screenshot({path:'test-results/incident-'+name+'.png'});
 const status=page.locator('#incident-status');
 await page.goto(origin);
 await page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__?.().render.region==='Hamburg OSM district');
 await page.locator('#console-play').click();
 await page.locator('#start').click();
 await page.locator('#hud').waitFor();
 if(process.env.PARTNER_TEST==='1'){
  await page.locator('#pause').click();
  await page.locator('#change-driver').click();
  await page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__().render.driver==='hephzibah');
 }
 const start=await diag();
 assert.ok(start.playing&&!start.paused&&start.state.inCar);
 assert.equal(start.state.wanted,0);
 assert.equal(start.render.emergency.visible,false);

 // Turn left out of the HafenCity spawn into the nearby building.
 await page.keyboard.down('a');
 await page.keyboard.down('w');
 await page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__().state.incident?.phase==='reported');
 await page.keyboard.up('w');
 await page.keyboard.up('a');
 await page.keyboard.down('Space');
 await page.waitForFunction(()=>{
  const {state,render}=window.__ADIGUN_DIAGNOSTICS__();
  return state.police.length>0&&render.emergency.visible&&state.incident?.stop>0;
 });
 const reported=await diag();
 const {state,render:{emergency}}=reported;
 assert.equal(state.incident.kind,'building');
 assert.ok(state.vehicle<start.state.vehicle&&state.wanted>0);
 assert.ok(Math.hypot(state.x-start.state.x,state.z-start.state.z)>5);
 assert.equal(emergency.count,state.police.length);
 assert.ok(emergency.left>0&&emergency.right>0&&!emergency.steady);
 await status.filter({hasText:'Stay stopped'}).waitFor();
 assert.match(await status.innerText(),/Building.*Stay stopped.*[1-4]s/);
 await page.waitForFunction(left=>{
  const light=window.__ADIGUN_DIAGNOSTICS__().render.emergency;
  return light.visible&&Math.abs(light.left-left)>.08;
 },emergency.left);
 await shot('patrol');
 await page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__().state.incident?.phase==='cleared');
 await page.keyboard.up('Space');
 const cleared=await diag(),ticket=cleared.state.incident;
 assert.ok(cleared.state.elapsed-state.elapsed+state.incident.stop>=3.95,'four-second stop');
 assert.equal(ticket.fine,120);
 assert.ok(ticket.stop>=4-1e-8);
 assert.equal(cleared.state.cash,start.state.cash-ticket.fine);
 assert.equal(cleared.state.wanted,0);
 assert.equal(cleared.state.police.length,0);
 assert.equal(cleared.render.emergency.visible,false);
 await page.locator('#incident-hud[data-phase="cleared"]').waitFor();
 assert.equal(await status.innerText(),'Resolved · −$'+ticket.fine);
 await shot('ticket');
 const verify=page.locator('#witness-verify');
 await verify.waitFor();
 const choice=await diag();
 assert.ok(choice.paused&&!choice.state.incident);
 assert.ok(choice.state.elapsed-cleared.state.elapsed+ticket.age>=5.99,'ticket remains for six seconds');
 assert.equal(choice.state.story.witness.phase,'choice');
 assert.equal(choice.state.story.witness.outcome,'cleared');
 assert.equal(choice.state.story.witness.kind,'building');
 assert.match(await page.locator('#modal').innerText(),/Nia/);
 assert.equal(await page.locator('#witness-direct').isVisible(),true);
 assert.ok((await verify.innerText()).includes(process.env.PARTNER_TEST==='1'?'Hephzibah':'Isaac'));
 await shot('witness');
 await verify.click();
 await page.locator('#objective').filter({hasText:'Jungfernstieg'}).waitFor();
 await status.waitFor({state:'hidden',timeout:3000});
 const route=await diag();
 assert.equal(route.state.story.witness.phase,'verify');
 assert.ok(!route.paused&&route.playing);
 assert.equal(route.state.cash,cleared.state.cash);
 assert.ok(route.render.roadArrows.count>0,'witness road arrows');
 await shot('verify');
 await page.locator('#pause').click();
 assert.ok(await page.locator('#change-driver').isDisabled());
 assert.deepEqual(errors,[]);
 console.log('PASS Hamburg keyboard collision, patrol, stop, ticket and Nia verification route',
  {origin,emergency,ticket,cash:cleared.state.cash,witness:route.state.story.witness});
}catch(error){
 if(page&&!page.isClosed()){
  await page.screenshot({path:'test-results/incident-failure.png',timeout:5000}).catch(()=>{});
  console.error(await page.evaluate(()=>{
   const d=window.__ADIGUN_DIAGNOSTICS__?.();
   if(!d)return 'No game diagnostics';
   const {x,z,speed,vehicle,wanted,incident}=d.state;
   return {x,z,speed,vehicle,wanted,incident,emergency:d.render.emergency};
  }).catch(()=>null),errors);
 }
 throw error;
}finally{
 await browser?.close();
 await server?.close();
}
