// Declared first-beacon save fixture for touch UI checks only. The keyboard test drives all three legs.
import {readFileSync} from 'node:fs';
import {setHamburg,hub} from '../web/src/geography.js';
import {createRegionState,regionSnapshot,startRegionMission,BEACONS} from '../web/src/potsdam-mission.js';
setHamburg(JSON.parse(readFileSync(process.env.POTSDAM_MAP||'public/maps/potsdam.json')));
import {chromium} from '@playwright/test';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {POTSDAM_TEXT} from '../web/src/potsdam-text.js';
const origin=process.env.POTSDAM_ORIGIN||'http://127.0.0.1:4296';
const server=process.env.POTSDAM_ORIGIN?null:await preview({preview:{host:'127.0.0.1',port:4296,strictPort:true}});
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const errors=[];
 for(const lang of ['en','de','yo','pcm']){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(75000);
  const diag=()=>page.evaluate(()=>window.__ADIGUN_REGION__());
  const tap=id=>page.locator('#'+id).tap();
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/potsdam.html');
  await tap('enter');
  await page.locator('#language').selectOption(lang);
  assert.equal(await page.locator('#modal-title').textContent(),POTSDAM_TEXT[lang].title);
  if(['en','de'].includes(lang)){
   await page.locator('#spoken-language').selectOption(lang);
   const request=page.waitForResponse(r=>r.url().includes('potsdam-'+lang+'.mp3'));
   await tap('speak');
   assert.ok((await request).ok());
   await page.waitForFunction(()=>window.__ADIGUN_REGION__().voice.time>0);
  }
  await tap('begin');

  const s=createRegionState();
  startRegionMission(s);
  Object.assign(s,{language:lang,x:BEACONS[0].x-1,z:BEACONS[0].z,inCar:false,carX:hub('hunter').x,carZ:hub('hunter').z});
  s.expedition.phase='tune';
  await tap('menu');
  const choose=page.waitForEvent('filechooser');
  await tap('import');
  await (await choose).setFiles({name:'first-beacon-touch.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(regionSnapshot(s)))});
  await page.locator('#tuner').waitFor();
  await page.locator('[data-dial="pulse"][data-step="1"]').tap();
  await page.locator('[data-dial="offset"][data-step="1"]').tap();
  await page.waitForFunction(()=>!document.getElementById('handoff').disabled);
  const layout=await page.evaluate(()=>{
   const controls=[...document.querySelectorAll('header img,nav button,#tuner button,.region-touch button,footer>div')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>0);
   return {scroll:document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1,clipped:controls.some(r=>r.bottom>innerHeight||r.right>innerWidth||r.x<0||r.y<0),overlap:controls.some((r,i)=>controls.slice(i+1).some(b=>b.left<r.right&&b.right>r.left&&b.top<r.bottom&&b.bottom>r.top))};
  });
  assert.deepEqual(layout,{scroll:false,clipped:false,overlap:false});
  await page.screenshot({path:'test-results/potsdam-'+lang+'-phone.png'});
  const client=await page.context().newCDPSession(page);

  const box=await page.locator('#handoff').boundingBox();
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2,id:1}]});
  await page.waitForFunction(()=>window.__ADIGUN_REGION__().state.expedition.lit.length===1);
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await tap('menu');
  const paused=(await diag()).state.expedition.remaining;
  await page.waitForTimeout(300);
  assert.equal((await diag()).state.expedition.remaining,paused);
  await tap('save');
  await page.waitForTimeout(250);
  await page.reload();await page.locator('#enter').waitFor();
  const saved=(await diag()).state;
  assert.equal(saved.language,lang);
  assert.deepEqual(saved.expedition.lit,['hunter']);
  console.log(origin,lang,layout,'touch tuning fixture, pause, reload passed');
  await page.close();
 }
 assert.deepEqual(errors,[]);
}finally{await browser?.close();server?.httpServer.close();}
