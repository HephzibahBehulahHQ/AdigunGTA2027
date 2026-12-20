import test from 'node:test';
import assert from 'node:assert/strict';
import {game,start,cancel,advance,canBoard,empty,parse,record,LEVELS,ZONE,HANGAR} from '../web/src/freight-game.js';

// All playable routes below use only the same held inputs and edge-triggered actions as the browser.
function run(level=0,dt=.02){
 const s=game(level);start(s);
 function until(check,input={}){
  while(!check()&&s.phase==='running')advance(s,typeof input==='function'?input():input,dt);
 }
 const wait=n=>{const target=s.time+n;until(()=>s.time>=target);};
 function tap(){advance(s,{interact:true},dt);advance(s,{},dt);}
 function release(gate=[310,330,265][level]){
  until(()=>s.time>=1.6,{down:true});assert.ok(canBoard(s));
  tap();assert.equal(s.stage,'ramp');tap();assert.equal(s.stage,'release');
  until(()=>s.plane.z<=gate);assert.equal(s.plane.ramp,1);
  tap();assert.equal(s.stage,'roll');until(()=>s.stage==='fall');
  assert.equal(s.stage,'fall');
  assert.ok(s.car.vz< -40&&s.car.vz> -60&&s.car.vy<0);
 }
 function land(flare=true){
  wait(.5);tap();assert.equal(s.stage,'chute');
  until(()=>s.stage==='drive',()=>{
   const drift=s.car.x+s.car.vx*.7;
   return {left:drift>1,right:drift< -1,brake:flare&&s.car.y<8};
  });
 }
 return {s,wait,tap,until,release,land};
}

for(const [level] of LEVELS.entries())test('Sky Freight level '+level+' boards, releases, flies, lands and parks',()=>{
 for(const dt of [1/60,.02,.08,.1]){
  const {s,until,release,land}=run(level,dt);
  release();land();
  assert.equal(s.stage,'drive');assert.equal(s.phase,'running');
  assert.ok(s.impact>4&&s.impact<5.2&&s.accuracy<ZONE.radius);
  assert.ok(Math.abs(s.car.x)<2);
  assert.equal(s.car.y,0);
  until(()=>s.car.z<=HANGAR.z+7,{up:true});
  until(()=>s.stop>=1,{brake:true});
  assert.equal(s.phase,'won');
  assert.ok(s.score>0&&s.score<=1000);
  const settings=empty();assert.ok(record(settings,s));
  assert.equal(settings.best[level],s.score);
  assert.deepEqual(parse(JSON.stringify(settings)),settings);
  const done=structuredClone(s);advance(s,{up:true},.2);assert.deepEqual(s,done);
  start(s);assert.equal(s.stage,'board');assert.equal(s.score,0);
  assert.equal(record(settings,s),false);assert.equal(settings.best[level],done.score);
 }
});

test('Boarding distance, solid vehicle, ramp delay and held E cannot skip gates',()=>{
 const {s,tap,until}=run();tap();assert.equal(s.stage,'board');
 until(()=>s.time>=1.6,{down:true});until(()=>s.time>=2.1,{right:true});
 assert.ok(s.player.x<=-1.65);
 until(()=>s.time>=2.7,{interact:true});assert.equal(s.stage,'ramp');
 advance(s,{},.01);tap();tap();assert.equal(s.stage,'release');
 assert.ok(s.plane.ramp>0&&s.plane.ramp<1);
 until(()=>s.plane.ramp===1,{interact:true});assert.equal(s.stage,'release');
 until(()=>false);assert.equal(s.reason,'missed');
 cancel(s);assert.deepEqual(s,game());
});

test('Gravity, opening delay, finite flare, wind, collision and water are consequential',()=>{
 const a=run();a.release(420);a.wait(1);assert.ok(a.s.car.vy< -10);
 a.until(()=>false);assert.equal(a.s.reason,'impact');
 const b=run();b.release(600);b.land();assert.equal(b.s.reason,'water');
 const c=run();c.release(370);c.land();assert.equal(c.s.reason,'obstacle');
 const d=run();d.release();d.land(false);assert.ok(d.s.impact>7);
 d.until(()=>false);assert.equal(d.s.reason,'deadline');
 const e=run(2);e.release();e.tap();e.wait(4);
 assert.ok(e.s.car.x< -10);assert.equal(e.s.canopy,1);
 e.s.phase='paused';const saved=structuredClone(e.s);
 advance(e.s,{brake:true},.2);assert.deepEqual(e.s,saved);
 start(e.s);e.wait(.5);assert.ok(e.s.car.y<saved.car.y);
});

test('Records are isolated, bounded, and best scores only improve',()=>{
 for(const raw of ['','not json','null','[]','x'.repeat(3000)])assert.equal(parse(raw),null);
 for(const invalid of [{version:2},{level:-1},{level:3},{language:'es'},{best:[1,2]},{best:[0,1,2]},{best:[2,3,1001]},{best:[1,2,2.1]}]){
  assert.equal(parse(JSON.stringify({...empty(),...invalid})),null);
 }
 const settings=empty();settings.best[2]=910;
 record(settings,{phase:'won',score:420,level:2});assert.deepEqual(settings.best,[null,null,910]);
});