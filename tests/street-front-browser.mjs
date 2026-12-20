import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {preview} from 'vite';

const origin=(process.env.STREET_ORIGIN||'http://127.0.0.1:4314').replace(/\/$/,'');
const cities=['hamburg','berlin','hannover','potsdam','schwerin','frankfurt','bremen','lubeck'];
const finishes=['brick','stone','glass','warehouse','plain'];
const server=process.env.STREET_ORIGIN?null:await preview({preview:{host:'127.0.0.1',port:4314,strictPort:true}});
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
  const map=JSON.parse(await readFile('public/maps/'+city+'.json','utf8'));
  const expected=map.buildings.filter(b=>b.p.length>=3).length;
  assert.ok(expected>0);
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
  const render=await page.evaluate(isHamburg=>(isHamburg?window.__ADIGUN_DIAGNOSTICS__():window.__ADIGUN_REGION__()).render,hamburg);
  const stats=render.frontages;
  assert.ok(render.ribbons.segments>0&&render.ribbons.markings>0&&render.ribbons.junctions>0);
  assert.equal(render.clearance.registered,render.streetFeatures.tree*2);
  assert.ok(render.clearance.registered>0);
  assert.ok(render.contactShadows>=1);
  console.log(city,render.ribbons,render.clearance);
  assert.equal(render.region,map.name+' OSM district');
  assert.equal(stats.total,expected);
  assert.equal(stats.atlasWidth,640);
  assert.equal(stats.atlasHeight,832);
  for(const key of finishes)assert.ok(Number.isInteger(stats[key])&&stats[key]>=0,city+' '+key);
  assert.equal(finishes.reduce((sum,key)=>sum+stats[key],0),expected);
  const png=await page.screenshot({path:'test-results/front-'+city+'.png'});
  const image=await page.evaluate(async data=>{
   // Sample only the middle of the captured PNG, away from the HUD.
   const bitmap=await createImageBitmap(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/png'}));
   const {width,height}=bitmap;
   const ctx=new OffscreenCanvas(96,96).getContext('2d');
   ctx.drawImage(bitmap,width*.2,height*.25,width*.6,height*.5,0,0,96,96);
   bitmap.close();
   const pixels=ctx.getImageData(0,0,96,96).data;
   const colors=new Set();
   for(let i=0;i<pixels.length;i+=4)colors.add((pixels[i]>>3)*1024+(pixels[i+1]>>3)*32+(pixels[i+2]>>3));
   return {width,height,colors:colors.size};
  },png.toString('base64'));
  assert.equal(image.width,viewport.width);
  assert.equal(image.height,viewport.height);
  assert.ok(image.colors>32,city+' central playfield looks blank');
  const menu=page.locator(hamburg?'#pause':'#menu'),input=mobile?'tap':'click';
  await menu[input]();
  await page.locator('#cockpit-view')[input]();
  await page.waitForFunction(()=>{
   const {render:r}=window.__ADIGUN_REGION__?.()||window.__ADIGUN_DIAGNOSTICS__();
   return r.cameraMode==='cockpit'&&r.driverGrip?.cockpit&&r.rearView?.frames>0;
  });
  const grips=await page.evaluate(()=>(window.__ADIGUN_REGION__?.()||window.__ADIGUN_DIAGNOSTICS__()).render.driverGrip.grips);
  assert.equal(grips.length,2);
  assert.ok(grips.every(g=>g.error<.005));
  await page.screenshot({path:'test-results/grip-'+city+'.png'});
  await menu[input]();
  await page.locator('#cockpit-view')[input]();
  await page.waitForFunction(()=>{
   const {render:r}=window.__ADIGUN_REGION__?.()||window.__ADIGUN_DIAGNOSTICS__();
   return r.cameraMode!=='cockpit'&&r.driverGrip?.cockpit===false&&!r.rearView;
  });
  assert.deepEqual(errors,[]);
  console.log('PASS',city,{...stats,...image});
 }catch(error){
  console.error(city,errors);
  throw error;
 }finally{
  await page.close();
 }
}
