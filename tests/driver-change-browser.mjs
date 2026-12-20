import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {preview} from 'vite';

const origin=(process.env.DRIVER_ORIGIN||'http://127.0.0.1:4319').replace(/\/$/,'');
const cities=['hamburg','berlin','hannover','potsdam','schwerin','frankfurt','bremen','lubeck'];
const server=process.env.DRIVER_ORIGIN?null:await preview({preview:{host:'127.0.0.1',port:4319,strictPort:true}});
let browser;
try{
 await mkdir('test-results',{recursive:true});
 browser=await chromium.launch({
  executablePath:process.env.BROWSER_EXECUTABLE_PATH||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'/usr/bin/google-chrome'),
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']
 });
 for(const city of cities)await check(city);
}finally{
 await browser?.close();
 await server?.close();
}

async function check(city){
 const mobile=city==='hannover'||city==='potsdam';
 const viewport=mobile?{width:390,height:844}:{width:1280,height:800};
 const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile});
 page.setDefaultTimeout(90000);
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('console',message=>{
  if(message.type()==='error'||/shader error|failed to compile|program.*not valid|context lost/i.test(message.text()))errors.push(message.text());
 });
 try{
  const hamburg=city==='hamburg';
  await page.goto(origin+'/'+(hamburg?'':city+'.html'));
  await page.waitForFunction(id=>id==='hamburg'
   ?window.__ADIGUN_DIAGNOSTICS__?.().state.city===id
   :window.__ADIGUN_REGION__?.().region===id,city);
  for(const button of hamburg?['#console-play','#start']:['#enter','#close']){
   await page.locator(button)[mobile?'tap':'click']();
  }
  await page.waitForFunction(isHamburg=>{
   const {render}=isHamburg?window.__ADIGUN_DIAGNOSTICS__():window.__ADIGUN_REGION__();
   return render.frontages&&render.drawCalls>0&&render.triangles>0&&render.ambient.seconds>0;
  },hamburg);
  const input=mobile?'tap':'click',menu=page.locator(hamburg?'#pause':'#menu');
  const diag=()=>page.evaluate(()=>window.__ADIGUN_REGION__?.()||window.__ADIGUN_DIAGNOSTICS__());
  if(hamburg){
   await menu.click();
   await page.locator('#landmarks').click();
   await page.locator('[data-landmark="museum"]').click();
  }
  await menu[input]();
  const before=(await diag()).state;
  assert.equal(before.driver,'isaac');
  await page.locator('#change-driver')[input]();
  await page.waitForFunction(()=>{
   const {render:r}=window.__ADIGUN_REGION__?.()||window.__ADIGUN_DIAGNOSTICS__();
   return r.driver==='hephzibah'&&r.characters.actors.some(a=>a.role==='Hephzibah'&&a.visible&&a.sex===1&&a.clip==='seated-driver');
  });
  const after=(await diag()).state;
  for(const field of ['driver','cash','vehicle','health','car','wanted','exploration','completed']){
   assert.deepEqual(after[field],field==='driver'?'hephzibah':before[field],field);
  }
  if(hamburg){
   await page.reload();
   await page.locator('#continue').click();
   await page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__().render.driver==='hephzibah');
   assert.equal((await diag()).state.exploration.id,'museum');
  }
  await menu[input]();
  await page.locator('#cockpit-view')[input]();
  await page.waitForFunction(()=>{
   const r=(window.__ADIGUN_REGION__?.()||window.__ADIGUN_DIAGNOSTICS__()).render;
   return r.driverGrip?.cockpit&&r.driverGrip.grips.length===2&&r.driverGrip.grips.every(g=>g.error<.005);
  });
  if(hamburg||mobile)await page.screenshot({path:'test-results/partner-'+city+'.png'});
  await menu[input]();
  await page.locator('#change-driver')[input]();
  await page.waitForFunction(()=>{
   const r=(window.__ADIGUN_REGION__?.()||window.__ADIGUN_DIAGNOSTICS__()).render;
   return r.driver==='isaac'&&r.driverGrip?.cockpit&&r.characters.playerName==='Isaac';
  });
  assert.deepEqual(errors,[]);
  console.log('PASS',city,input);
 }catch(error){
  console.error(city,errors);
  throw error;
 }finally{
  await page.close();
 }
}
