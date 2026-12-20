import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
import {preview} from 'vite';
const origin=(process.env.ARROWS_ORIGIN||'http://127.0.0.1:4318').replace(/\/$/,'');
const server=process.env.ARROWS_ORIGIN?null:await preview({preview:{host:'127.0.0.1',port:4318,strictPort:true}});
let browser;
try{
 await mkdir('test-results',{recursive:true});
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 page.setDefaultTimeout(75000);
 const diag=()=>page.evaluate(()=>window.__ADIGUN_REGION__());
 const visible=()=>page.waitForFunction(()=>window.__ADIGUN_REGION__().render.roadArrows.count>0);
 const hidden=()=>page.waitForFunction(()=>window.__ADIGUN_REGION__().render.roadArrows.count===0);
 await page.goto(origin+'/berlin.html');
 await page.locator('#enter').click();
 await page.locator('#close').click();
 await hidden();
 await page.keyboard.press('m');
 await page.selectOption('#navigation-destination','market');
 await page.locator('#navigation-map-host > button').last().click();
 await visible();
 await page.waitForFunction(()=>window.__ADIGUN_REGION__().render.berlinGuidance?.key==='market');
 const selected=await diag();
 assert.equal(selected.state.expedition.active,false);
 assert.equal(selected.render.berlinGuidance.key,'market');
 await page.screenshot({path:'test-results/arrows-berlin-free.png'});
 await page.keyboard.press('f');
 await hidden();
 assert.equal((await diag()).state.inCar,false);
 await page.keyboard.press('f');
 await visible();
 await page.locator('#brief').click();
 await page.locator('#begin').click();
 await page.waitForFunction(()=>{const d=window.__ADIGUN_REGION__();return d.state.expedition.active&&d.render.berlinGuidance?.key==='friedrich';});
 await visible();
 const start=await diag(),first=start.render.roadArrows.first;
 assert.equal(start.render.berlinGuidance.key,'friedrich');
 assert.ok(start.state.mission.roadSegments.some(({start:a,end:b})=>{
  const len=Math.hypot(b.x-a.x,b.z-a.z);
  return Math.abs(Math.hypot(first.x-a.x,first.z-a.z)+Math.hypot(first.x-b.x,first.z-b.z)-len)<.001;
 }));
 await page.screenshot({path:'test-results/arrows-berlin-job.png'});
 await page.keyboard.down('w');
 try{
  await page.waitForFunction(({x,z})=>{
   const {state,render}=window.__ADIGUN_REGION__();
   return Math.hypot(state.x-x,state.z-z)>4&&render.roadArrows.count>0;
  },start.state);
 }finally{await page.keyboard.up('w');}
 assert.deepEqual(errors,[]);
 console.log('PASS Berlin selection, exit, re-entry and directed courier route',first);
}finally{await browser?.close();await server?.httpServer.close();}
