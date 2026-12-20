// Native controls only. Schwerin starts at its first photo stop.
import {chromium} from '@playwright/test';
import {preview} from 'vite';
import assert from 'node:assert/strict';

const origin=process.env.ROUTE_ORIGIN||'http://127.0.0.1:4298';
const server=process.env.ROUTE_ORIGIN?null:await preview({preview:{host:'127.0.0.1',port:4298,strictPort:true}});
// The route available after a normal mission start (after the opening photo in Schwerin).
const firstDrive={schwerin:'lake',potsdam:'hunter',bremen:'ostertor',hannover:'schiffgraben',lubeck:'wahm',frankfurt:'hauptwache'};
let browser;

async function startRoute(page,city,touch){
 const activate=id=>page.locator('#'+id)[touch?'tap':'click']();
 await page.goto(origin+'/'+city+'.html');
 await activate('enter');
 await page.locator('#language').selectOption(touch?'de':'en');
 await activate('begin');
 assert.equal(await page.evaluate(()=>window.__ADIGUN_REGION__().region),city);
 if(city==='schwerin'){
  await page.waitForFunction(()=>window.__ADIGUN_REGION__().state.expedition.phase==='photo');
  await activate('interact');
  await activate('handoff');
  await page.waitForFunction(()=>window.__ADIGUN_REGION__().render.lens!==null);
  assert.ok(await page.locator('#route-cue').isHidden());
  if(touch){
   const client=await page.context().newCDPSession(page);
   const r=await page.locator('[data-key="left"]').boundingBox();
   await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:1}]});
   await page.waitForFunction(()=>window.__ADIGUN_REGION__().render.lens===0);
   await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{
   await page.keyboard.down('a');
   await page.waitForFunction(()=>window.__ADIGUN_REGION__().render.lens===0);
   await page.keyboard.up('a');
  }
  await activate('handoff');
  await page.waitForFunction(()=>window.__ADIGUN_REGION__().state.expedition.shots.length===1);
  await activate('interact');
 }
 await page.waitForFunction(()=>{
  const s=window.__ADIGUN_REGION__().state;
  return s.inCar&&s.expedition.active&&s.expedition.phase==='route'&&s.mission?.points.length;
 });
}

async function checkView(page,city,width,height,touch){
 await page.setViewportSize({width,height});
 const cue=page.locator('#route-cue'),map=page.locator('#route-map');
 await cue.waitFor({state:'visible'});
 await map.waitFor({state:'visible'});
 const label=await cue.innerText();
 const file='test-results/route-'+city+'-'+width;
 await page.screenshot({path:file+'.png'});
 assert.match(label,/\d+\s*m\b/i);
 assert.match(label,/[↑↗→↘↓↙←↖]/u);
 const layout=await page.evaluate(()=>{
  const elements=[...document.querySelectorAll('header img,nav button,.region-touch button,footer>div,#route-map,#route-cue')];
  const visible=elements.filter(el=>el.getBoundingClientRect().width>0);
  const label=el=>el.id||el.className||el.dataset.key||el.tagName;
  const issues=[];
  if(document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1)issues.push('scroll');
  for(const [i,el] of visible.entries()){
   const r=el.getBoundingClientRect();
   if(r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1)issues.push('clipped '+label(el));
   if(el.id==='route-cue'&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)&&el.clientWidth)issues.push('cue overflow');
   for(const other of visible.slice(i+1)){
    if(el.contains(other)||other.contains(el))continue;
    const b=other.getBoundingClientRect();
    if(Math.min(b.right,r.right)-Math.max(b.left,r.left)>1&&Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>1)issues.push(label(el)+' overlaps '+label(other));
   }
  }
  return issues;
 });
 assert.deepEqual(layout,[],city+' '+width+' '+layout.join(', '));
 if(touch)await map.tap();else await page.keyboard.press('m');
 const canvas=page.locator('#navigation-map-host canvas#navigation-map');
 await canvas.waitFor({state:'visible'});
 await cue.waitFor({state:'hidden'});
 assert.ok(await canvas.evaluate(c=>c.width>0&&c.height>0&&!!c.getAttribute('aria-label')));
 const destination=page.locator('#navigation-destination');
 assert.ok(await destination.isDisabled());
 assert.equal(await destination.inputValue(),firstDrive[city],city+' mission destination');
 const remaining=()=>page.evaluate(()=>window.__ADIGUN_REGION__().state.expedition.remaining);
 const paused=await remaining();
 await page.screenshot({path:file+'-map.png'});
 await page.waitForTimeout(300);
 assert.equal(await remaining(),paused);
 await page.locator('#navigation-map-host > button').last()[touch?'tap':'click']();
 await canvas.waitFor({state:'hidden'});
 await page.waitForFunction(before=>window.__ADIGUN_REGION__().state.expedition.remaining<before,paused);
 assert.ok(await cue.isVisible());
 console.log(origin,city,width,height,label,touch?'touch':'M','map, pause and resume passed');
}

try{
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const city of Object.keys(firstDrive))for(const touch of [true,false]){
  const errors=[];
  const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1280,height:800},isMobile:touch,hasTouch:touch});
  page.setDefaultTimeout(75000);
  page.on('pageerror',e=>errors.push(e.message));
  await startRoute(page,city,touch);
  for(const [w,h] of touch?[[390,844],[667,375]]:[[1280,800]])await checkView(page,city,w,h,touch);
  assert.deepEqual(errors,[]);
  await page.close();
 }
}finally{await browser?.close();server?.httpServer.close();}
