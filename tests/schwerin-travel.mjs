import {chromium} from '@playwright/test';
import {preview} from 'vite';
import assert from 'node:assert/strict';
const origin=process.env.SCHWERIN_ORIGIN||'http://127.0.0.1:4238';
const server=process.env.SCHWERIN_ORIGIN?null:await preview({preview:{host:'127.0.0.1',port:4238,strictPort:true}});
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/google-chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 page.setDefaultTimeout(75000);
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 await page.goto(origin+'/');
 await page.locator('#console-play').click();
 for(const [width,height] of [[1366,768],[320,568],[667,375],[390,844],[1280,900]]){
  await page.setViewportSize({width,height});
  await page.waitForTimeout(500);
  const clipped=await page.locator('#console-cities .console-choice').evaluateAll(nodes=>nodes.filter(n=>{
   const r=n.getBoundingClientRect();return r.left<0||r.top<0||r.bottom>innerHeight||r.right>innerWidth||n.scrollWidth>n.clientWidth+1;
  }).map(e=>e.textContent));
  if(width===390){
   await page.locator('#start').focus();
   await page.keyboard.press('ArrowDown');
   assert.ok(await page.locator('a[href="./frankfurt.html"]').evaluate(n=>n===document.activeElement));
   await page.keyboard.press('ArrowLeft');
   assert.ok(await page.locator('a[href="./berlin.html"]').evaluate(n=>n===document.activeElement));
  }
  await page.screenshot({path:'test-results/schwerin-menu-'+width+'.png'});
  assert.deepEqual(clipped,[],String(width));
 }
 await page.locator('a[href="./schwerin.html"]').click();
 const waitCity=id=>page.waitForFunction(id=>window.__ADIGUN_REGION__?.().region===id,id);
 await waitCity('schwerin');
 await page.locator('#enter').click();
 for(const lang of ['en','de']){
  await page.locator('#spoken-language').selectOption(lang);
  await page.locator('#speak').click();
  await page.waitForFunction(l=>{
   const v=window.__ADIGUN_REGION__().voice;
   return !v.paused&&v.time>.35&&v.src.includes('schwerin-'+l+'.mp3');
  },lang);
 }
 const initial=await page.evaluate(()=>window.__ADIGUN_REGION__().state.cash);
 for(const id of ['bremen','potsdam','schwerin']){
  await page.locator('#close').click();
  await page.locator('#menu').click();
  await page.locator('#world-travel').click();
  await page.locator('[data-world-region="'+id+'"]').click();
  await waitCity(id);
  assert.equal(await page.evaluate(()=>window.__ADIGUN_REGION__().state.cash),initial);
  await page.locator('#enter').click();
 }
 assert.deepEqual(errors,[]);
 console.log('City launcher, both briefings and round trip passed',origin,initial);
}finally{await browser?.close();server?.httpServer.close();}
