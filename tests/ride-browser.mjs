// Browser controls only. RIDE_FULL=1 adds a real-time station-to-lake trip.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {preview} from 'vite';
import {routeKeys} from './hannover-driver.mjs';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';
import {setHamburg,routeBetween} from '../web/src/geography.js';

const origin=(process.env.RIDE_ORIGIN||'http://127.0.0.1:4313').replace(/\/$/,'');
const server=process.env.RIDE_ORIGIN?null:await preview({preview:{host:'127.0.0.1',port:4313,strictPort:true}});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const cities=['schwerin','potsdam','bremen','hannover','lubeck','frankfurt'];
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const city of cities)await check(city,true);
 await check('schwerin',false);
 if(process.env.RIDE_FULL==='1')await check('schwerin',false,true);
}finally{
 await browser?.close();
 server?.httpServer.close();
}

async function check(city,mobile,full=false){
 const mode=full?'full':mobile?'touch':'keyboard';
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:800,height:500},hasTouch:mobile,isMobile:mobile});
 page.setDefaultTimeout(75000);
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 const click=id=>page.locator('#'+id)[mobile?'tap':'click']();
 const shot=name=>page.screenshot({path:'test-results/ride-'+city+'-'+mode+'-'+name+'.png'});
 const diag=()=>page.evaluate(()=>({...window.__ADIGUN_REGION__(),ride:window.__RIDE__()}));
 const record=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('adigun.passenger-rides.v1'))?.cities?.schwerin);
 const selector=page.locator('#navigation-destination'),status=page.locator('#ride-status');
 const map=JSON.parse(await readFile('public/maps/'+city+'.json','utf8'));
 await page.goto(origin+'/'+city+'.html');
 await click('enter');
 await click('close');
 await page.locator('#route-map').waitFor();
 const {state:start,region,ride}=await diag();
 assert.equal(region,city);
 assert.equal(ride,null);
 assert.ok(start.inCar&&!start.mission&&!start.expedition.active);
 const untouched=state=>{
  assert.equal(state.cash,start.cash,city+' wallet');
  assert.deepEqual(state.mission,start.mission,city+' city mission');
  assert.deepEqual(state.expedition,start.expedition,city+' expedition');
 };
 const stops=Object.entries(map.hubs).map(([key,{point:[x,z]}])=>({key,x,z})).sort((a,b)=>distance(start,a)-distance(start,b));
 const target=city==='schwerin'?stops.find(h=>h.key==='lake'):stops.at(-1);
 assert.notEqual(stops[0].key,target.key);
 await click('route-map');
 await selector.selectOption(target.key);
 await click('ride-start');
 await status.waitFor({state:'visible'});
 assert.match(await status.innerText(),/^[⇥⇤].*\d+(?:\.\d+)?s$/u);
 const active=await diag();
 assert.equal(active.ride.pickup.key,stops[0].key);
 assert.equal(active.ride.destination.key,target.key);
 assert.ok(['waiting','boarding','riding'].includes(active.ride.phase));
 untouched(active.state);
 if(city==='schwerin'){
  await page.waitForFunction(()=>{
   const p=window.__ADIGUN_REGION__().render.passenger;
   return window.__RIDE__()?.phase==='riding'&&p?.visible&&p.seated&&p.model==='behulah-woman';
  });
  const seated=(await diag()).render.passenger;
  if(!mobile&&!full){
   await click('menu');await click('vehicle-view');
   await page.waitForTimeout(1000);
   await shot('passenger');
   await click('menu');await click('vehicle-view');
  }
  if(full){
   await driveToLake(page,map,diag,target);
   await page.locator('#ride-result').waitFor();
   const finish=await diag();
   assert.equal(finish.ride.phase,'completed');
   assert.ok(finish.ride.score>0&&distance(finish.state,target)<=6&&Math.abs(finish.state.speed)<.5);
   untouched(finish.state);
   await shot('result');
   await click('ride-close');
   const saved=await record();
   assert.equal(saved.rides,1);
   assert.equal(saved.bestScore,finish.ride.score);
   await page.reload();
   await page.locator('#enter').waitFor();
   assert.deepEqual(await record(),saved);
   assert.equal((await diag()).ride,null);
   assert.deepEqual(errors,[]);
   console.log(city,mode,saved);
   await page.close();
   return;
  }
  const client=mobile?await page.context().newCDPSession(page):null;
  if(mobile){
   const b=await page.locator('[data-key="up"]').boundingBox();
   await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:1}]});
  }else await page.keyboard.down('w');
  try{
   await page.waitForFunction(({x,z})=>{
    const s=window.__ADIGUN_REGION__().state;
    return Math.hypot(s.x-x,s.z-z)>3;
   },{x:start.x,z:start.z},{timeout:20000});
  }finally{
   if(mobile)await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   else await page.keyboard.up('w');
  }
  const moved=await diag(),p=moved.render.passenger;
  assert.ok(p.visible&&p.seated&&distance(p,seated)>1&&distance(p,moved.state)<3);
  assert.equal(moved.ride.phase,'riding');
  assert.equal(p.model,seated.model);
  untouched(moved.state);
 }
 const rideName=await page.locator('#objective').innerText();
 assert.ok(Object.values(map.hubs).some(h=>h.name===rideName),rideName);
 await shot('active');
 await click('route-map');
 await page.locator('#ride-cancel').waitFor();
 assert.ok(await selector.isDisabled(),city+' ride destination should be locked');
 await click('ride-cancel');
 await page.locator('#navigation-map').waitFor({state:'hidden'});
 await status.waitFor({state:'hidden'});
 await page.waitForFunction(()=>window.__RIDE__()===null&&window.__ADIGUN_REGION__().render.passenger===null);
 untouched((await diag()).state);
 await click('route-map');
 await selector.waitFor();
 assert.ok(await selector.isEnabled(),city+' selection restored after cancel');
 assert.deepEqual(errors,[]);
 console.log(city,mode,active.ride.pickup.key,target.key,'cancelled');
 await page.close();
}

async function driveToLake(page,map,diag,target){
 setHamburg(map);
 const colliders=createHamburgColliders(map);
 const memory={clear:p=>!colliders.some(c=>c.hit(p,1.25))};
 const points=routeBetween((await diag()).state,target);
 let index=0,held=new Set();
 async function input(keys){
  const next=new Set(keys);
  for(const key of held)if(!next.has(key))await page.keyboard.up(key);
  for(const key of next)if(!held.has(key))await page.keyboard.down(key);
  held=next;
 }
 const deadline=Date.now()+600000;
 try{
  while(Date.now()<deadline){
   const {ride,state:s,render}=await diag();
   if(ride?.phase==='completed')return;
   assert.ok(ride&&['riding','leaving'].includes(ride.phase),JSON.stringify(ride));
   assert.ok(s.inCar&&!s.mission&&!s.expedition.active);
   while(index<points.length-1&&distance(s,points[index])<3.5)index++;
   // The driver consumes local observations. No route or pose is written into the page.
   const observation={...s,mission:{points,index},expedition:{remaining:ride.remaining}};
   const keys=routeKeys(observation,render.ambient.carsSample,memory);
   const brakingDistance=Math.abs(s.speed)/2.2;
   await input(distance(s,target)<Math.max(5,brakingDistance+2)?[' ']:keys);
   await page.waitForTimeout(100);
  }
  throw Error('Timed out driving to the lake: '+JSON.stringify((await diag()).ride));
 }finally{await input([]);}
}
