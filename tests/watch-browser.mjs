import {chromium} from '@playwright/test';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {WATCH_TEXT} from '../web/src/watch-text.js';
import {SAVE,LEVELS,MAG} from '../web/src/watch-game.js';

const origin=(process.env.WATCH_ORIGIN||'http://127.0.0.1:4311').replace(/\/$/,'');
const server=process.env.WATCH_ORIGIN?null:await preview({preview:{host:'127.0.0.1',port:4311,strictPort:true}});
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const mobile of [false,true]){
  const mode=mobile?'phone':'desktop';
  const viewport=mobile?{width:390,height:844}:{width:1280,height:800};
  const context=await browser.newContext({viewport,hasTouch:mobile,isMobile:mobile});
  const page=await context.newPage(),errors=[],models=new Set();
  page.setDefaultTimeout(90000);
  page.on('pageerror',err=>errors.push(err.message));
  page.on('response',r=>{if(r.ok()&&r.url().includes('/characters/'))models.add(new URL(r.url()).pathname.split('/').pop());});
  const click=id=>page.locator('#'+id)[mobile?'tap':'click']();
  const diag=()=>page.evaluate(()=>window.__WATCH__());
  const shot=name=>page.screenshot({path:'test-results/watch-'+mode+'-'+name+'.png'});
  const ready=()=>page.waitForFunction(()=>window.__WATCH__?.().render.state==='ready');
  const unrelated=()=>page.evaluate(key=>Object.entries(localStorage).filter(([k])=>k!==key).sort(),SAVE);
  const cdp=mobile?await context.newCDPSession(page):null;
  let fingerDown=false;
  async function hold(id,key,offset=0){
   if(!mobile)return page.keyboard.down(key);
   const {x,y,width,height}=await page.locator('#'+id).boundingBox();
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+width/2,y:y+height/2+offset,id:1}]});
   fingerDown=true;
  }
  async function release(key){
   if(!mobile)return page.keyboard.up(key);
   if(!fingerDown)return;
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   fingerDown=false;
  }
  await page.goto(origin+'/scenarios.html?lang=en');
  await page.evaluate(()=>{
   localStorage.setItem('hb-adigungta2027-world-v1','preserve-world');
   localStorage.setItem('hb-adigungta2027-save-v1','preserve-hamburg');
  });
  const baseline=await unrelated();
  await click('watch-link');
  await page.waitForURL(/watch\.html/);
  await ready();
  for(const lang of ['yo','pcm','de','en']){
   await page.selectOption('#language',lang);
   assert.equal(await page.textContent('#title'),WATCH_TEXT[lang].title);
   assert.equal(await page.textContent('#guide'),WATCH_TEXT[lang].guide);
   assert.ok(await page.evaluate(()=>{
    const panel=document.querySelector('#panel'),root=document.documentElement;
    return root.scrollHeight<=innerHeight+1&&root.scrollWidth<=innerWidth+1&&panel.scrollWidth<=panel.clientWidth+1&&panel.scrollHeight<=panel.clientHeight+1;
   }),mode+' '+lang+' overflow');
  }
  for(const name of (await diag()).render.models)assert.ok(models.has(name+'.glb'),name);
  await page.selectOption('#level','2');
  await click('begin');
  await click('sound');
  assert.equal(await page.getAttribute('#sound','aria-pressed'),'false');
  await click('pause');
  const paused=(await diag()).state;
  assert.equal(paused.phase,'paused');
  await page.waitForTimeout(350);
  assert.equal((await diag()).state.time,paused.time);
  await click('begin');
  const aim={x:Math.round(viewport.width*.62),y:Math.round(viewport.height*.4)};
  await page.locator('#game')[mobile?'tap':'click']({position:aim});
  await page.waitForFunction(mag=>window.__WATCH__().state.player.ammo<mag,MAG);
  await hold('stick','w',-24);
  await page.waitForFunction(z=>window.__WATCH__().state.player.z<z-.1,paused.player.z);
  await release('w');
  await page.waitForFunction(()=>window.__WATCH__().state.phase==='lost');
  const loss=await diag();
  assert.ok(['breach','health'].includes(loss.state.reason));
  assert.deepEqual(loss.settings.best,[null,null,null]);
  await shot('loss');
  await page.selectOption('#level','0');
  await click('begin');
  const fresh=(await diag()).state;
  assert.equal(fresh.phase,'running');
  assert.equal(fresh.player.health,100);
  assert.equal(fresh.integrity,100);
  assert.equal(fresh.player.ammo,MAG);
  await page.waitForFunction(()=>window.__WATCH__().render.visibleEnemies>0);
  const {render}=await diag();
  for(const role of ['Isaac','Raider'])assert.ok(render.actors.some(a=>a.role===role&&a.visible&&a.clip),role);
  assert.ok(render.equipped>=2);
  await shot('wave');
  await hold('fire','Space');
  const deadline=Date.now()+150000;
  let reloads=0;
  while(Date.now()<deadline){
   const {state:s}=await diag(),p=s.player;
   if(s.phase!=='running')break;
   if((!p.ammo&&!p.reload&&p.reserve)||(p.kits&&p.health<=55)){
    await release('Space');
    // A final shot can end a wave between sampling ammo and lifting the finger.
    if((await diag()).state.phase!=='running')break;
    if(!p.ammo&&!p.reload&&p.reserve){
     if(mobile){
      try{await page.locator('#reload').tap({timeout:4000});}
      catch(error){if((await diag()).state.phase==='won')break;throw error;}
     }else await page.keyboard.press('r');
     reloads++;
    }
    if(p.kits&&p.health<=55){
     if(mobile)await click('heal');else await page.keyboard.press('h');
    }
    await hold('fire','Space');
   }
   await page.waitForTimeout(100);
  }
  await release('Space');
  const result=await diag(),s=result.state;
  assert.equal(s.phase,'won',JSON.stringify(s));
  assert.equal(s.kills,LEVELS[0].counts.reduce((a,b)=>a+b,0));
  assert.ok(reloads>0&&s.player.reserve<fresh.player.reserve);
  assert.ok(s.score>0);
  assert.deepEqual(result.settings.best,[s.score,null,null]);
  await shot('won');
  await click('begin');
  assert.equal((await diag()).state.kills,0);
  await page.reload();
  await ready();
  assert.deepEqual((await diag()).settings,result.settings);
  assert.deepEqual(await unrelated(),baseline);
  assert.deepEqual(errors,[]);
  console.log({mode,models:[...models],loss:loss.state.reason,kills:s.kills,reloads,score:s.score});
  await context.close();
 }
}finally{
 await browser?.close();
 server?.httpServer.close();
}
