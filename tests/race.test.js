import {createRaceDriver} from './race-driver.mjs';
import {test} from 'node:test';import assert from 'node:assert/strict';import {newRace,startRace,tickRace,TRACK,onRoad,restoreRace,saveRace,loadRace,RACE_KEY} from '../web/src/race-game.js';import {RACE_TEXT} from '../web/src/race-text.js';
function driver(s){const raw=TRACK[s.checkpoint],p=s.checkpoint===3&&s.lap>=2&&s.z<5?{x:64,z:8}:raw,dx=p.x-s.x,dz=p.z-s.z;const diff=Math.atan2(Math.sin(Math.atan2(-dx,-dz)-s.angle),Math.cos(Math.atan2(-dx,-dz)-s.angle));return {up:Math.abs(diff)<1||s.speed<3,brake:Math.abs(diff)>.65&&s.speed>8,left:diff>.045,right:diff<-.045};}
test('five physical laps with seven actual rivals, roadblock avoidance and one-time records',()=>{const s=newRace();startRace(s);for(let i=0;i<20000&&!['won','lost'].includes(s.phase);i++)tickRace(s,driver(s),.025);assert.equal(s.phase,'won');assert.equal(s.passed,20);assert.equal(s.finishPlace,1);assert.equal(s.record.wins,1);assert.ok(s.rivals.every(r=>r.progress>800));tickRace(s,{},.025);assert.equal(s.record.wins,1);assert.equal(restoreRace(JSON.parse(JSON.stringify(s))).phase,'won');});
test('wrong-way and out-of-order gates cannot grant laps; walls and roadblocks collide',()=>{const s=newRace();s.phase='racing';s.x=60;s.z=30;tickRace(s,{up:true},.025);assert.equal(s.passed,0);s.x=0;s.z=-29;s.angle=Math.PI;s.speed=8;tickRace(s,{},.025);assert.equal(s.passed,0);assert.equal(onRoad(30,0),false);const b=newRace();Object.assign(b,{phase:'racing',passed:8,lap:2,checkpoint:1,x:57,z:-3,angle:Math.PI,speed:20});for(let i=0;i<15;i++)tickRace(b,{up:true},.025);assert.ok(b.roadblockHits>0);assert.ok(b.damage>0);assert.ok(b.z<0);});
test('nitro requires speed, uses one charge per press and drift is physical steering state',()=>{const s=newRace();s.phase='racing';tickRace(s,{boost:true},.025);assert.equal(s.nitro,3);s.boostLatch=false;s.speed=8;tickRace(s,{boost:true,drift:true,left:true},.025);assert.equal(s.nitro,2);assert.ok(s.drift>0);for(let i=0;i<10;i++)tickRace(s,{boost:true},.025);assert.equal(s.nitro,2);});
test('rivals can beat player; timeout and wreck end the race',()=>{const s=newRace();Object.assign(s,{phase:'racing',passed:19,lap:4,checkpoint:0,x:1,z:30,angle:Math.PI/2,speed:8});for(const r of s.rivals){r.progress=1200;r.finished=1;}s.elapsed=100;tickRace(s,{},.025);assert.equal(s.reason,'outpaced');assert.equal(s.finishPlace,8);const t=newRace();t.phase='racing';t.time=.001;tickRace(t,{},.025);assert.equal(t.reason,'timeout');const w=newRace();Object.assign(w,{phase:'racing',x:7.9,z:0,angle:-Math.PI/2,speed:20,damage:99.9});tickRace(w,{up:true},.025);assert.equal(w.reason,'wreck');});
test('validated race save is isolated from world and cargo game and rejects malformed/forged data',()=>{const map=new Map([['hb-adigungta2027-world-v1','world'],['hephzibah-behulah-adigun-armored-heist-v1','cargo']]),storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)},s=newRace('pcm');assert.ok(saveRace(storage,s));assert.deepEqual(loadRace(storage),s);assert.equal(map.get('hb-adigungta2027-world-v1'),'world');assert.equal(map.get('hephzibah-behulah-adigun-armored-heist-v1'),'cargo');for(const patch of [{x:NaN},{x:30,z:0},{rivals:[]},{passed:20},{phase:'won'},{language:'xx'},{lap:4}])assert.equal(restoreRace({...s,...patch}),null);map.set(RACE_KEY,'{broken');assert.equal(loadRace(storage),null);assert.equal(saveRace({setItem(){throw Error();}},s),false);});
test('all race interface keys have authored four-language text',()=>{for(const lang of ['de','yo','pcm']){assert.deepEqual(Object.keys(RACE_TEXT[lang]),Object.keys(RACE_TEXT.en));for(const value of Object.values(RACE_TEXT[lang]))assert.ok(typeof value==='string'&&value.length);}});

test('rival contact drag depends on elapsed time and zero-duration steps are inert',()=>{
 const base=newRace();Object.assign(base,{phase:'racing',speed:8});base.rivals[0].progress=0;
 const coarse=structuredClone(base),fine=structuredClone(base);
 for(let i=0;i<4;i++)tickRace(coarse,{},.025);
 for(let i=0;i<8;i++)tickRace(fine,{},.0125);
 assert.ok(Math.abs(coarse.speed-fine.speed)<1e-10,'Splitting the same contact duration must not add slowdown');
 assert.ok(Math.abs(coarse.damage-fine.damage)<1e-10);
 const before=structuredClone(coarse);tickRace(coarse,{boost:true},0);assert.deepEqual(coarse,before);
 tickRace(coarse,{},1e-17);assert.ok(Math.abs(coarse.speed-before.speed)<1e-12,'A floating-point remainder must not add a collision impulse');
});

test('outside-lane input driver wins after delayed starts at different frame intervals',()=>{
 for(const frame of [.05,.1])for(const delay of [0,.15,.4]){
  const s=newRace();s.phase='racing';for(let t=0;t<delay;t+=.025)tickRace(s,{},.025);
  const drive=createRaceDriver();
  for(let i=0;i<6000&&s.phase==='racing';i++){const keys=drive(s);for(let left=frame;left>0;left-=.025)tickRace(s,keys,Math.min(.025,left));}
  assert.equal(s.phase,'won',`frame=${frame} delay=${delay}`);assert.equal(s.passed,20);assert.equal(s.nitro,0);assert.equal(s.record.wins,1);
 }
});
