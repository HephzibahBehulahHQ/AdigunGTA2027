import {chromium} from '@playwright/test';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {QUAY_TEXT} from '../web/src/quay-text.js';
const origin=process.env.QUAY_ORIGIN||'http://127.0.0.1:4231';
const server=process.env.QUAY_ORIGIN?null:await preview({preview:{host:'127.0.0.1',port:4231,strictPort:true}});
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const mobile of [false,true]){
  const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:800},hasTouch:mobile,isMobile:mobile});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.setDefaultTimeout(75000);
  const diag=()=>page.evaluate(()=>window.__ADIGUN_QUAY__());
  const shot=name=>page.screenshot({path:'test-results/quay-'+(mobile?'phone':'desktop')+'-'+name+'.png'});
  const click=id=>page.locator('#'+id)[mobile?'tap':'click']();
  await page.goto(origin+'/scenarios.html?lang=en');
  await page.evaluate(()=>{
   localStorage.setItem('hb-adigungta2027-world-v1','preserve-world');
   localStorage.setItem('hb-adigungta2027-save-v1','preserve-hamburg');
  });
  await click('quay-link');
  await page.waitForURL(/quay\.html/);
  await page.waitForFunction(()=>window.__ADIGUN_QUAY__?.().render.characters.state==='ready');
  const unrelated=()=>page.evaluate(()=>Object.entries(localStorage).filter(([k])=>k!=='adigun.quay.v1'));
  const baseline=await unrelated();
  for(const lang of ['yo','pcm','de','en']){
   await page.locator('#language').selectOption(lang);
   assert.equal(await page.locator('#title').textContent(),QUAY_TEXT[lang].title);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1&&document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth+1));
  }
  await click('begin');await click('menu');
  const paused=await diag();await page.waitForTimeout(300);
  assert.equal((await diag()).state.time,paused.state.time);
  await click('cancel');await click('begin');await shot('start');
  const client=mobile?await context.newCDPSession(page):null;
  const keys={up:'w',left:'a',right:'d',down:'s',interact:'e'};
  async function press(key){
   if(!mobile)return page.keyboard.down(keys[key]);
   const r=await page.locator('[data-key="'+key+'"]').boundingBox();
   await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:1}]});
  }
  async function release(key){
   if(!mobile)return page.keyboard.up(keys[key]);
   await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  async function hold(key,field,threshold,sign=1){
   await press(key);
   await page.waitForFunction(([field,threshold,sign])=>{
    const s=window.__ADIGUN_QUAY__().state;
    return s.phase!=='running'||Number(s[field])*sign>=threshold*sign;
   },[field,threshold,sign]);
   await release(key);
  }
  async function vault(){
   await hold('up','z',.6,-1);await hold('interact','open',1);
   assert.equal((await diag()).render.cases.filter(Boolean).length,2);
  }
  try{
   if(!mobile){
    await vault();
    await page.waitForFunction(()=>window.__ADIGUN_QUAY__().state.phase==='lost');
    assert.equal((await diag()).state.reason,'caught');await shot('caught');await click('begin');
   }
   await vault();await shot('vault');
   const side=mobile?-1:1,first=mobile?'right':'left',second=mobile?'left':'right';
   await hold(first,'x',-2.7*side,-side);
   await press('interact');await release('interact');
   await hold(second,'x',2.7*side,side);
   await press('interact');await release('interact');
   await hold(second,'x',6.7*side,side);
   assert.deepEqual((await diag()).state.bags,[true,true]);
   await hold('up','z',-5.8,-1);
   await hold('interact','boat',side,side);
   await hold('up','z',-35,-1);await shot('channel');
   await hold('up','z',-58,-1);
   await hold('down','speed',.2,-1);
   await press('interact');await release('interact');
   await page.waitForFunction(()=>window.__ADIGUN_QUAY__().state.phase!=='running');
   const result=(await diag()).state;
   assert.equal(result.phase,'won');assert.equal(result.record.wins,1);
   await shot('won');await click('begin');
   assert.equal((await diag()).state.open,false);
   await page.reload();await page.waitForFunction(()=>window.__ADIGUN_QUAY__?.().state.phase==='ready');
   assert.equal((await diag()).state.record.wins,1);
   assert.deepEqual(await unrelated(),baseline);
   assert.deepEqual(errors,[]);
   console.log(JSON.stringify({mobile,origin,side,record:result.record,errors}));
  }catch(error){const {trail,...state}=(await diag()).state;console.log(state,errors);await shot('error');throw error;}
  await context.close();
 }
}finally{await browser?.close();server?.httpServer.close();}
