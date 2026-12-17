// Actual map controls in four existing pilots; no injected mission completion or poses.
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {spawn} from 'node:child_process';
const origin=process.env.REGIONAL_NAVIGATION_ORIGIN||'http://127.0.0.1:4216';
const server=process.env.REGIONAL_NAVIGATION_ORIGIN?null:spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4216','--strictPort'],{stdio:'ignore'});
const transport=process.env.REGIONAL_NAVIGATION_TRANSPORT?await import(process.env.REGIONAL_NAVIGATION_TRANSPORT):null;
const receipt={origin,scope:'Native map/menu/keyboard controls and a real mission start; not full-route or mission-success evidence',cases:[],errors:[]};
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 if(server){let ready=false;for(let i=0;i<100;i++){try{if((await fetch(origin)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready,'Compiled route-map preview did not start');}
 for(const city of ['frankfurt','lubeck','bremen','hannover']){
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});if(transport)await transport.configure(context,origin);
  const page=await context.newPage();page.on('pageerror',e=>receipt.errors.push(e.message));const diag=()=>page.evaluate(()=>window.__ADIGUN_REGION__());
  const map=JSON.parse(await fs.readFile(`public/maps/${city}.json`,'utf8'));
  await page.goto(`${origin}/${city}.html`);await page.locator('#enter').click({timeout:90000});await page.locator('#close').click();
  assert.equal(await page.locator('#navigation').count(),0,'No new permanent map HUD');
  const start=(await diag()).state;
  const far=Object.entries(map.hubs).sort((a,b)=>Math.hypot(b[1].point[0]-start.x,b[1].point[1]-start.z)-Math.hypot(a[1].point[0]-start.x,a[1].point[1]-start.z))[0];
  const languages=[];
  for(const [lang,title]of Object.entries({en:'Map',de:'Karte',yo:'Máàpù',pcm:'Map'})){
   await page.locator('#brief').click();await page.selectOption('#language',lang);await page.locator('#close').click();
   await page.locator('#menu').click();assert.equal(await page.locator('#open-map').innerText(),title);await page.locator('#open-map').click();
   assert.equal(await page.locator('#modal-title').innerText(),title);assert.equal(await page.locator('#navigation-map-host a').getAttribute('href'),'https://www.openstreetmap.org/copyright');assert.equal(await page.locator('#navigation-destination').isEnabled(),true);
   const before=(await diag()).state;await page.selectOption('#navigation-destination',far[0]);
   await page.waitForFunction(({x,z})=>{const g=window.__ADIGUN_REGION__().render.guidanceTarget;return g.visible&&Math.abs(g.x-x)<.01&&Math.abs(g.z-z)<.01;},{x:far[1].point[0],z:far[1].point[1]});
   assert.ok((await page.locator('#navigation-map').getAttribute('aria-label')).includes(far[1].sourceStreet));
   const text=await page.locator('#navigation-map-host').innerText();assert.ok(text.includes(far[1].sourceStreet));
   const yellow=await page.locator('#navigation-map').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>210&&d[i+1]>140&&d[i+2]<110)n++;return n;});assert.ok(yellow>160,'Rendered route extends beyond the destination dot');
   for(const id of ['map-zoom-in','map-zoom-out','map-fit'])await page.locator('#'+id).click();
   const after=(await diag()).state;assert.equal(after.cash,before.cash);assert.equal(after.x,before.x);assert.equal(after.z,before.z);assert.equal(after.expedition.active,false);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1),true);
   languages.push({language:lang,routePixels:yellow,freeBeacon:true,cashAndPositionUnchanged:true});
   if(lang==='pcm')await page.screenshot({path:`/tmp/regional-navigation-${city}.png`});await page.keyboard.press('Escape');
  }
  await page.locator('#brief').click();await page.selectOption('#language','en');await page.locator('#begin').click();await page.keyboard.press('m');
  await page.waitForSelector('#navigation-map');assert.equal(await page.locator('#navigation-destination').isDisabled(),true);const before=(await diag()).state;
  await page.waitForTimeout(300);const after=(await diag()).state;assert.equal(after.expedition.remaining,before.expedition.remaining);assert.equal(after.cash,before.cash);
  receipt.cases.push({city,languages,keyboardMap:true,activeDestinationLocked:true,missionClockPaused:true,noPermanentMapHUD:true});await context.close();console.log('Native route map passed',city);
 }
 assert.deepEqual(receipt.errors,[]);receipt.checkedAt=new Date().toISOString();await fs.writeFile('/tmp/regional-navigation-ui.json',JSON.stringify(receipt,null,2)+'\n');
}finally{await browser.close();server?.kill();}
