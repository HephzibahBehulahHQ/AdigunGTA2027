import {chromium} from '@playwright/test';
import {createServer,preview} from 'vite';
import assert from 'node:assert/strict';
import {SAVE} from '../web/src/bounce-game.js';
import {BOUNCE_TEXT} from '../web/src/bounce-text.js';
const origin=process.env.BOUNCE_ORIGIN||'http://127.0.0.1:4278';
const opts={host:'127.0.0.1',port:4278,strictPort:true};
const server=process.env.BOUNCE_ORIGIN?null:process.env.BOUNCE_DEV?await (await createServer({server:{...opts,watch:null,hmr:false},optimizeDeps:{entries:['bounce.html']}})).listen():await preview({preview:opts});
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const mobile of [false,true]){
  const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:800},hasTouch:mobile,isMobile:mobile});
  const page=await context.newPage(),errors=[],models=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.url().includes('.glb')&&r.ok())models.push(r.url());});
  const diag=()=>page.evaluate(()=>window.__ADIGUN_BOUNCE__());
  const snap=id=>page.screenshot({path:'test-results/bounce-'+(mobile?'phone':'desktop')+'-'+id+'.png'});
  const click=id=>page.locator('#'+id)[mobile?'tap':'click']();
  await page.goto(origin+'/scenarios.html?lang=en');
  await click('bounce-link');
  await page.waitForURL(/bounce\.html/);
  await page.waitForFunction(()=>window.__ADIGUN_BOUNCE__?.().render?.state==='ready');
  assert.equal(models.length,2);
  await page.evaluate(()=>localStorage.setItem('hb-adigungta2027-world-v1','preserve'));
  for(const lang of ['de','yo','pcm','en']){
   await page.locator('#language').selectOption(lang);
   assert.equal(await page.locator('#title').textContent(),BOUNCE_TEXT[lang].title);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight&&document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth));
  }
  await click('begin');await click('menu');const paused=await diag();
  assert.equal(paused.state.phase,'paused');await page.waitForTimeout(300);
  assert.equal((await diag()).state.time,paused.state.time);
  await click('cancel');await click('begin');
  if(!mobile){
   await page.waitForFunction(()=>window.__ADIGUN_BOUNCE__().state.phase==='lost');
   await snap('lost');await click('begin');
  }
  const session=mobile?await context.newCDPSession(page):null;
  const pads=await page.locator('#pads button').evaluateAll(bs=>bs.map(b=>{const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,key:b.dataset.key};}));
  assert.equal((await diag()).render.actors.find(a=>a.role==='Isaac').clip,'seated-driver');
  // Avoid screenshot stalls inside the timed chart.
  let raised=false;
  for(let i=0;i<8;i++){
   const handle=await page.waitForFunction(i=>{
    const d=window.__ADIGUN_BOUNCE__();
    // Extrapolate elapsed wall time between paints exactly as the input handler does.
    const left=d.cue.remaining-(performance.now()-d.sampledAt)/1000;
    return d.state.index>i?{missed:true}:d.state.index===i&&left<=.12?{corner:d.cue.corner}:false;
   },i,{polling:10});
   const {missed,corner}=await handle.jsonValue();
   if(missed)continue;
   const {x,y,key}=pads[corner];
   if(mobile){
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }else await page.keyboard.press(key);
   if(!raised&&i>=2&&i<7){
    // CPU-rendered Chrome may not advance physics in a fixed 120 ms window.
    // Sample the struck corner on animation frames, before the next cue.
    const lift=await page.waitForFunction(({corner,i})=>{
     const {state,cue,render}=window.__ADIGUN_BOUNCE__();
     if(render.lifts[corner]>.01&&state.lifts[corner].height>.01)return 'raised';
     return state.index>i+1||cue.remaining<.40?'next':false;
    },{corner,i});
    raised=(await lift.jsonValue())==='raised';
    // Inspect the rendered rod during play, then capture the result after the chart.
   }
  }
  await page.waitForFunction(()=>window.__ADIGUN_BOUNCE__().state.phase!=='running');
  const end=await diag();
  console.log({mobile,score:end.state.score,hits:end.state.hits,raised,scale:end.render.scale,errors});
  assert.equal(end.state.phase,'won');assert.ok(raised);
  await snap('won');await click('begin');
  assert.equal((await diag()).state.score,0);
  await page.reload();await page.waitForFunction(()=>window.__ADIGUN_BOUNCE__?.().render?.state==='ready');
  assert.equal((await diag()).settings.wins[0],1);
  assert.equal(await page.evaluate(()=>localStorage.getItem('hb-adigungta2027-world-v1')),'preserve');
  await page.evaluate(key=>localStorage.setItem(key,'corrupt'),SAVE);
  await page.reload();await page.waitForFunction(()=>window.__ADIGUN_BOUNCE__?.().render?.state==='ready');
  assert.equal((await diag()).settings.wins[0],0);
  assert.deepEqual(errors,[]);await context.close();
 }
}finally{await browser?.close();if(server?.close)await server.close();else server?.httpServer.close();}