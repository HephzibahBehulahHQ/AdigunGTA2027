import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin=process.env.GALLERY_TEST_ORIGIN||'http://127.0.0.1:4201',prefix=process.env.GALLERY_TEST_ORIGIN?'gallery-live':'gallery';
const server=process.env.GALLERY_TEST_ORIGIN?null:spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4201','--strictPort'],{stdio:'ignore'});
let browser;const receipt={origin,checks:[],errors:[]};
try {
 if(server)for(let i=0;i<100;i++){try{if((await fetch(origin)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const transport=process.env.GALLERY_TEST_TRANSPORT?await import(process.env.GALLERY_TEST_TRANSPORT):null;
 async function page(mobile=false) {
  const c=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile});
  if(transport)await transport.configure(c,origin);
  await c.addInitScript(()=>{for(const key of ['hb-adigungta2027-world-v1','hephzibah-behulah-adigun-armored-heist-v1','hephzibah-behulah-adigun-neon-circuit-v1'])localStorage.setItem(key,'private-audit');});
  const p=await c.newPage();if(!mobile)await p.clock.install();p.on('pageerror',e=>receipt.errors.push(e.message));
  await p.goto(origin+'/scenarios.html',{waitUntil:'domcontentloaded'});await p.locator('#gallery-link').click();await p.waitForURL(/gallery.html/);return p;
 }
 const diag=p=>p.evaluate(()=>window.__ADIGUN_GALLERY__());
 const p=await page();await p.screenshot({path:`docs/previews/${prefix}-setup.png`});
 await p.locator('#new').click();await p.locator('#resume').click();await p.clock.pauseAt(new Date(Date.now()+50));
 let held=new Set();async function input(keys,ms=100){const next=new Set(keys);for(const k of held)if(!next.has(k))await p.keyboard.up(k);for(const k of next)if(!held.has(k))await p.keyboard.down(k);held=next;await p.clock.fastForward(ms);}
 async function walk(x,z) {
  for(let i=0;i<500;i++) {const s=(await diag(p)).state;assert.equal(s.phase,'playing',JSON.stringify(s));if(Math.hypot(s.x-x,s.z-z)<.4){await input([],0);return;}
   await input([...(x-s.x>.16?['d']:s.x-x>.16?['a']:[]),...(z-s.z>.16?['s']:s.z-z>.16?['w']:[])]);
  }throw Error('Gallery route stalled');
 }
 await walk(-12.5,14);await walk(-12.5,-12);await walk(-11,-12);await input(['e']);assert.equal((await diag(p)).state.powerUsed,true);
 await walk(-11,-15);await walk(11,-15);await walk(11,-12);for(let i=0;i<32;i++)await input(['e']);assert.equal((await diag(p)).state.painting,true);await p.screenshot({path:`docs/previews/${prefix}-swap.png`});
 await walk(11,-15);await walk(-12.5,-15);await walk(-12.5,15);await walk(-11,15);await input(['e']);await input([],0);
 const won=(await diag(p)).state;assert.equal(won.phase,'won');assert.equal(won.record.wins,1);receipt.win={elapsed:won.elapsed,suspicion:won.suspicion};await p.screenshot({path:`docs/previews/${prefix}-won.png`});
 await p.reload();await p.locator('#continue').click();assert.equal((await diag(p)).state.record.wins,1);await p.locator('#replay').click();
 // Walk straight into a real guard cone; this tests physical detection through UI input.
 await walk(-4,14);await walk(-4,0);for(let i=0;i<600&&(await diag(p)).state.phase==='playing';i++)await input([]);
 assert.equal((await diag(p)).state.reason,'caught');await p.screenshot({path:`docs/previews/${prefix}-caught.png`});
 const other=await p.evaluate(()=>['hb-adigungta2027-world-v1','hephzibah-behulah-adigun-armored-heist-v1','hephzibah-behulah-adigun-neon-circuit-v1'].map(k=>localStorage.getItem(k)));
 assert.deepEqual(other,['private-audit','private-audit','private-audit']);await p.context().close();
 receipt.checks.push('Actual keyboard movement completes power cut, sustained unseen swap, escape, one-time records and reload/replay; a separate run is caught by actual patrol vision; other save bytes unchanged');
 const m=await page(true);
 for(const lang of ['en','de','yo','pcm']) {
  await m.selectOption('#language',lang);await m.locator('#new').tap();await m.locator('#resume').tap();
  const cdp=await m.context().newCDPSession(m),r=await m.locator('[data-key="up"]').boundingBox(),before=(await diag(m)).state.z;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});await m.waitForFunction(z=>window.__ADIGUN_GALLERY__().state.z<z-.5,before);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
  const hud=await m.evaluate(()=>[...document.querySelectorAll('.studio-brand,.hud-top b,#pause,#status,.actions button,.touch button')].reduce((area,e)=>{const r=e.getBoundingClientRect();return area+r.width*r.height;},0)/(innerWidth*innerHeight));assert.ok(hud<=.15,lang+' HUD budget '+hud);(receipt.hud||=[]).push({lang,ratio:hud});await m.locator('#pause').tap();const elapsed=(await diag(m)).state.elapsed;await m.waitForTimeout(150);assert.equal((await diag(m)).state.elapsed,elapsed);
  assert.equal(await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight),false);
  await m.screenshot({path:`docs/previews/${prefix}-${lang}-phone.png`});await m.locator('#cancel').tap();await m.locator('#leave').tap();
 }
 await m.evaluate(()=>localStorage.setItem('hephzibah-behulah-adigun-gallery-v1','{broken'));await m.reload();assert.equal(await m.locator('#continue').isVisible(),false);assert.ok((await m.locator('#load-note').innerText()).length);
 await m.selectOption('#language','en');await m.locator('#new').tap();await m.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('Quota','QuotaExceededError');};});await m.locator('#leave').tap();assert.equal((await diag(m)).paused,true);assert.match(await m.locator('#modal-stats').innerText(),/Local saving unavailable/);
 receipt.checks.push('Four-language phone touch movement, pause, cancellation, full-viewport layout, malformed save recovery and quota-protected exit');
 assert.deepEqual(receipt.errors,[]);receipt.checkedAt=new Date().toISOString();await fs.writeFile(`docs/previews/${prefix}-evidence.json`,JSON.stringify(receipt,null,2)+'\n');console.log(JSON.stringify(receipt));
} finally {await browser?.close();server?.kill();}
