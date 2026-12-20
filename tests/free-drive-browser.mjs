// Select and change real free-drive routes without injecting poses or missions.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {preview} from 'vite';

const origin=process.env.ROUTE_ORIGIN||'http://127.0.0.1:4306';
const server=process.env.ROUTE_ORIGIN?null:await preview({preview:{host:'127.0.0.1',port:4306,strictPort:true}});
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const city of ['schwerin','potsdam','bremen','hannover','lubeck','frankfurt']){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(75000);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  const diag=()=>page.evaluate(()=>window.__ADIGUN_REGION__());
  const map=page.locator('#route-map'),cue=page.locator('#route-cue');
  const selector=page.locator('#navigation-destination'),canvas=page.locator('#navigation-map');
  async function openMap(expected){
   await map.tap();
   await canvas.waitFor({state:'visible'});
   await cue.waitFor({state:'hidden'});
   assert.ok(await selector.isEnabled(),city+' free selection');
   assert.equal(await selector.inputValue(),expected);
  }
  async function closeMap(){
   await page.locator('#navigation-map-host > button').last().tap();
   await canvas.waitFor({state:'hidden'});
   await map.waitFor({state:'visible'});
  }
  await page.goto(origin+'/'+city+'.html');
  await page.locator('#enter').tap();
  await page.locator('#close').tap();
  await map.waitFor({state:'visible'});
  const {region,state:start}=await diag();
  assert.equal(region,city);
  assert.ok(start.inCar&&!start.expedition.active&&!start.mission);
  assert.ok(await cue.isHidden());
  const {hubs}=JSON.parse(await readFile('public/maps/'+city+'.json','utf8'));
  const destinations=Object.entries(hubs).filter(([,h])=>Math.hypot(h.point[0]-start.x,h.point[1]-start.z)>50);
  assert.ok(destinations.length>=2);
  const routes=[];
  let previous='';
  for(const [key,hub] of destinations.slice(0,2)){
   await openMap(previous);
   await selector.selectOption(key);
   const description=await canvas.getAttribute('aria-label');
   assert.ok(description.includes(hub.name),city+' '+description);
   const meters=Number(description.match(/(\d+)\s*m\s*$/i)?.[1]);
   assert.ok(meters>0,city+' route length '+description);
   await closeMap();
   await cue.waitFor({state:'visible'});
   await page.waitForFunction(([x,z])=>{
    const g=window.__ADIGUN_REGION__().render.guidanceTarget;
    return g.visible&&Math.abs(g.x-x)<.01&&Math.abs(g.z-z)<.01;
   },hub.point);
   const arrows=(await diag()).render.roadArrows;
   assert.ok(arrows.count>0&&arrows.count<=10,city+' '+key+' arrow count '+arrows.count);
   const label=await cue.innerText();
   assert.match(label,/[↑↗→↘↓↙←↖]/u);
   assert.match(label,/\d+\s*m\b/i);
   await page.screenshot({path:'test-results/free-drive-'+city+'-'+key+'.png'});
   routes.push({key,meters,label});
   previous=key;
  }
  // Both destinations may initially share a street and next-turn cue.
  assert.notEqual(routes[0].meters,routes[1].meters,city+' route length should change');
  await openMap(previous);
  await selector.selectOption({value:''});
  assert.equal(await selector.inputValue(),'');
  const paused=(await diag()).state.elapsed;
  await closeMap();
  await page.waitForFunction(before=>window.__ADIGUN_REGION__().state.elapsed>before,paused);
  await cue.waitFor({state:'hidden'});
  assert.equal((await diag()).render.roadArrows.count,0);
  await openMap('');
  await closeMap();
  const {state:end}=await diag();
  assert.ok(!end.expedition.active&&!end.mission);
  for(const k of ['x','z','cash'])assert.equal(end[k],start[k],city+' '+k);
  await openMap('');
  await selector.selectOption(routes[0].key);
  await closeMap();
  await cue.waitFor({state:'visible'});
  const initial=await cue.innerText();
  const client=await page.context().newCDPSession(page);
  const pedal=await page.locator('[data-key="up"]').boundingBox();
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pedal.x+pedal.width/2,y:pedal.y+pedal.height/2,id:1}]});
  try{
   await page.waitForFunction(({x,z,initial})=>{
    const s=window.__ADIGUN_REGION__().state;
    return Math.hypot(s.x-x,s.z-z)>2&&document.getElementById('route-cue').innerText!==initial;
   },{x:start.x,z:start.z,initial},{timeout:20000});
  }finally{await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  assert.match(await cue.innerText(),/[↑↗→↘↓↙←↖]\s*\d+\s*m/u);
  assert.deepEqual(errors,[]);
  console.log(origin,city,routes,'native free-drive selection, reroute and clear passed');
  await page.close();
 }
}finally{await browser?.close();server?.httpServer.close();}
