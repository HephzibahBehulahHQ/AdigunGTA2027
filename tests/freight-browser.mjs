import {chromium} from '@playwright/test';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {SAVE,ZONE,HANGAR,parse} from '../web/src/freight-game.js';

// Only read game diagnostics. All movement and actions come from Chrome's keyboard or touch input.
const origin=process.env.FREIGHT_ORIGIN||'http://127.0.0.1:4299';
const server=process.env.FREIGHT_ORIGIN?null:await preview({preview:{host:'127.0.0.1',port:4299,strictPort:true}});
let browser;
async function flight(mobile){
 const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:800},hasTouch:mobile,isMobile:mobile});
 const page=await context.newPage(),errors=[],models=[];
 const handset=mobile?await context.newCDPSession(page):null;
 page.setDefaultTimeout(120000);
 page.on('pageerror',error=>errors.push(error.message));
 page.on('response',r=>{if(r.url().includes('.glb')&&r.ok())models.push(r.url());});
 const diag=()=>page.evaluate(()=>window.__FREIGHT__());
 const click=id=>page.locator('#'+id)[mobile?'tap':'click']();
 const snap=id=>page.screenshot({path:'test-results/freight-'+(mobile?'phone':'desktop')+'-'+id+'.png'});
 const ready=()=>page.waitForFunction(()=>window.__FREIGHT__?.().render?.state==='ready');
 const keys={up:'w',down:'s',action:'e',brake:'Space'};
 const controls={};
 async function down(key){
  if(!mobile)return page.keyboard.down(keys[key]);
  const {x,y}=controls[key];
  await handset.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
 }
 async function up(key){
  if(!mobile)return page.keyboard.up(keys[key]);
  await handset.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 async function action(stage){
  await down('action');
  await page.waitForFunction(stage=>{
   const s=window.__FREIGHT__().state;
   return s.stage===stage||s.phase==='lost';
  },stage);
  await up('action');
  await page.waitForFunction(()=>{
   const s=window.__FREIGHT__().state;
   return !s.lastInteract||s.phase==='lost';
  });
  assert.equal((await diag()).state.stage,stage);
 }
 try{
  await page.goto(origin+'/scenarios.html');
  for(const lang of ['yo','de','pcm','en']){
   await page.selectOption('#language',lang);
   assert.equal(await page.locator('#freight-link').getAttribute('href'),'./freight.html?lang='+lang);
  }
  await click('freight-link');await ready();
  assert.ok(models.length,'licensed character requested');
  await page.evaluate(()=>{
   localStorage.setItem('hb-adigungta2027-world-v1','world-before');
   localStorage.setItem('hb-adigungta2027-save-v1','hamburg-before');
  });
  const unrelated=()=>page.evaluate(key=>Object.entries(localStorage).filter(([k])=>k!==key).sort(),SAVE);
  const baseline=await unrelated();
  for(const lang of ['de','yo','pcm','en']){
   await page.selectOption('#language',lang);
   assert.equal((await diag()).settings.language,lang);
   assert.ok(await page.locator('#panel').evaluate(p=>p.scrollHeight<=p.clientHeight+1&&p.scrollWidth<=p.clientWidth+1),'clipped '+lang);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1));
  }
  await page.selectOption('#level','0');
  await click('begin');
  await click('pause');
  const paused=(await diag()).state;
  assert.equal(paused.phase,'paused');
  await page.waitForTimeout(300);
  assert.deepEqual((await diag()).state,paused);
  await click('begin');
  if(!mobile){
   await page.waitForFunction(()=>window.__FREIGHT__().state.phase==='lost');
   assert.equal((await diag()).state.reason,'missed');
   await snap('missed');await click('begin');
  }
  if(mobile){
   for(const name of Object.keys(keys)){
    const r=await page.locator(name==='action'?'#action':'[data-key="'+name+'"]').boundingBox();
    assert.ok(r&&r.width>0&&r.height>0,'mobile '+name+' reachable');
    controls[name]={x:r.x+r.width/2,y:r.y+r.height/2};
   }
  }
  await snap('boarding');
  const clock=(await diag()).state.time;
  await down('down');
  await page.waitForFunction(clock=>{
   const s=window.__FREIGHT__().state;
   return s.player.z-s.plane.z>=.6||s.time>clock+2;
  },clock);
  await up('down');await action('ramp');await action('release');
  await page.waitForFunction(()=>window.__FREIGHT__().state.plane.ramp===1);
  await snap('aircraft');
  await page.waitForFunction(()=>{
   const s=window.__FREIGHT__().state;
   return s.plane.ramp===1&&s.plane.z<=316;
  });
  await action('roll');
  await page.waitForFunction(()=>window.__FREIGHT__().state.stage==='fall');
  const released=(await diag()).state;
  assert.ok(released.car.vz<0&&released.car.vy<0);
  await page.waitForFunction(t=>window.__FREIGHT__().state.time>=t+.3,released.time);
  await action('chute');
  await page.waitForFunction(()=>window.__FREIGHT__().state.canopy===1);
  await snap('flight');
  await page.waitForFunction(()=>window.__FREIGHT__().state.car.y<8);
  await down('brake');
  await page.waitForFunction(()=>{
   const s=window.__FREIGHT__().state;
   return s.stage==='drive'||s.phase==='lost';
  });
  await up('brake');
  const landed=(await diag()).state;
  assert.equal(landed.stage,'drive',landed.reason);
  assert.ok(landed.impact>0&&landed.impact<=8.3&&landed.accuracy<=ZONE.radius);
  await snap('touchdown');
  await down('up');
  await page.waitForFunction(()=>{
   const s=window.__FREIGHT__().state;
   return s.car.z<=-104||s.phase==='lost';
  });
  await up('up');await down('brake');
  await page.waitForFunction(()=>window.__FREIGHT__().state.phase!=='running');
  await up('brake');
  const result=(await diag()).state;
  assert.equal(result.phase,'won',result.reason);
  assert.ok(Math.hypot(result.car.x-HANGAR.x,result.car.z-HANGAR.z)<=HANGAR.radius);
  assert.ok(result.score>0&&result.stop>=1);
  await snap('won');
  const stored=parse(await page.evaluate(key=>localStorage.getItem(key),SAVE));
  assert.equal(stored.best[0],result.score);
  await click('begin');
  const replay=(await diag()).state;
  assert.equal(replay.stage,'board');assert.equal(replay.score,0);
  await page.reload();await ready();
  assert.equal((await diag()).settings.best[0],result.score);
  assert.deepEqual(await unrelated(),baseline);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({origin,mobile,score:result.score,impact:result.impact,accuracy:result.accuracy,time:result.time,errors}));
 }catch(error){
  console.log('Flight failure',mobile,errors,await diag().catch(()=>null));
  await snap('error').catch(()=>{});throw error;
 }finally{await context.close();}
}
try{
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 await flight(false);
 await flight(true);
}finally{await browser?.close();server?.httpServer.close();}