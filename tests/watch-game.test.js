import test from 'node:test';
import assert from 'node:assert/strict';
import {game,start,cancel,advance,empty,parse,record,LEVELS,CORE,LOCKER,MAG,visible,waypoint} from '../web/src/watch-game.js';

function run(s,control,seconds,dt=.05){
 const until=s.time+seconds;
 while(s.phase==='running'&&s.time<until-1e-8){
  advance(s,typeof control==='function'?control(s):control,Math.min(dt,until-s.time));
 }
}
function defend(s){
 const p=s.player;
 return {fire:true,reload:p.ammo===0,medkit:p.health<50};
}
function resupply(s){
 const k=defend(s);
 if(s.time<1)k.down=true;
 else if(s.supplies)k.left=true;
 else if(s.player.x<-.1)k.right=true;
 else if(s.player.z>1.8)k.up=true;
 return k;
}

for(const [level,c] of LEVELS.entries())test('All three waves via normal inputs on level '+(level+1),()=>{
 const settings=empty();
 for(const dt of [1/60,.05,.1,.15]){
  const s=game(level,settings);
  const seen=new Set(),breaks=new Set();
  assert.ok(start(s));
  run(s,v=>{
   if(v.stage==='wave')seen.add(v.wave);
   if(v.stage==='break')breaks.add(v.wave);
   return level===2?resupply(v):defend(v);
  },60,dt);
  assert.deepEqual([...seen],[1,2,3]);assert.deepEqual([...breaks],[2,3]);
  assert.equal(s.phase,'won',s.reason);
  assert.equal(s.kills,c.counts.reduce((a,b)=>a+b,0));
  assert.equal(s.shots.length,0);assert.equal(s.enemies.length,0);
  assert.ok(s.player.health>0&&s.integrity>0);
  if(level===2){assert.equal(s.supplies,0);assert.equal(s.player.kits,0);}
  const best=settings.best[level]??0;
  assert.ok(record(settings,s));assert.equal(settings.best[level],Math.max(best,s.score));
  assert.deepEqual(parse(JSON.stringify(settings)),settings);
  const frozen=structuredClone(s);advance(s,{fire:true},.2);assert.deepEqual(s,frozen);
  start(s);assert.deepEqual(s,{...game(level),phase:'running'});
 }
});

test('Defeat can result from player health or safehouse integrity, with clean cancellation',()=>{
 for(const [keys,reason] of [[{},'health'],[{left:true,down:true},'breach']]){
  const s=game();start(s);run(s,keys,40);
  assert.equal(s.phase,'lost');assert.equal(s.reason,reason);
  assert.equal(record(empty(),s),false);
  cancel(s);assert.deepEqual(s,game());
 }
});

test('Cover occludes sight, shots and walking. Enemy navigation can reach a path around it',()=>{
 const s=game();start(s);
 const target={x:-9,z:4};
 assert.equal(visible(s.player,target),false);
 const corner=waypoint(s.player,target);
 assert.ok(corner&&visible(s.player,corner,.37));
 run(s,{aim:target,fire:true},.14);
 assert.equal(s.player.ammo,MAG-1);
 assert.ok(s.impacts.some(i=>i.kind==='wall'));assert.equal(s.shots.length,0);
 run(s,{down:true},.4);run(s,{left:true},1.6);
 assert.ok(s.player.x> -3.6&&s.player.x< -3.5);
 assert.equal(s.supplies,24);assert.equal(s.integrity,100);
 assert.ok(visible(LOCKER,CORE));
});

test('Pause freezes reloading and hostile AI. Inventory transfers are finite',()=>{
 const s=game();start(s);
 run(s,{medkit:true},.1);assert.equal(s.player.kits,1);
 run(s,{fire:true,aim:{x:1,z:0}},.6);
 const remaining=s.player.ammo;assert.ok(remaining<MAG);
 run(s,{reload:true},.5);
 assert.ok(s.player.reload>0);assert.equal(s.player.ammo,remaining);
 s.phase='paused';const saved=structuredClone(s);advance(s,{fire:true},.25);assert.deepEqual(saved,s);
 start(s);run(s,{},1);
 assert.equal(s.player.ammo,MAG);assert.equal(s.player.reserve,36-(MAG-remaining));
 run(s,{},3);
 assert.ok(s.enemies.length>0);
 s.phase='paused';const frozen=structuredClone(s);advance(s,{medkit:true},.2);assert.deepEqual(frozen,s);
});

test('Armored wave needs locker stock. Idle fire does not spend ammo with no target',()=>{
 const s=game(2);start(s);run(s,{fire:true},2);
 assert.equal(s.player.ammo,MAG);
 run(s,defend,60);assert.equal(s.phase,'lost');
 assert.equal(s.player.ammo+s.player.reserve,0);assert.equal(s.supplies,24);
 start(s);run(s,{left:true,down:true},3);
 assert.equal(s.supplies,0);assert.equal(s.player.reserve,60);
 run(s,{left:true,down:true},1);assert.equal(s.player.reserve,60);
});

test('Property authorization and saved record bounds are enforced',()=>{
 const r=empty();assert.deepEqual(parse(JSON.stringify(r)),r);
 for(const invalid of [{owned:[]},{owned:['elsewhere']},{version:2},{level:4},{language:'none'},{best:[1,2]},{best:[1,2,1001]}]){
  assert.equal(parse(JSON.stringify({...r,...invalid})),null);
 }
 const s=game(1,{owned:[]});
 assert.equal(start(s),false);cancel(s);assert.equal(start(s),false);
 assert.equal(s.phase,'ready');
});
