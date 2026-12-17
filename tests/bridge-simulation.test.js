import {test} from 'node:test';import assert from'node:assert/strict';
import{bridgePose,createBridgeState,startBridge,tickBridge,cancelBridge,bridgeRecord,restoreBridgeRecord}from'../web/src/bridge-simulation.js';
function run(s,policy,dt=.01){for(let i=0;i<Math.ceil(46/dt)&&s.phase==='running';i++)tickBridge(s,policy(s),dt);return s;}
test('Drawbridge physical jump, landing and braking produce a genuine win and stable replay records',()=>{
 const s=createBridgeState('yo');assert.equal(startBridge(s),true);assert.equal(startBridge(s),false);run(s,s=>s.landed?{brake:true}:{up:true});assert.equal(s.phase,'won');assert.equal(s.launches,1);assert.equal(s.landed,true);assert.ok(s.health>0&&s.health<100);assert.ok(s.z>=85&&s.z<=132);assert.equal(s.record.wins,1);assert.equal(s.record.attempts,1);const record=bridgeRecord(s),best=s.record.bestTime;tickBridge(s,{up:true},.2);assert.deepEqual(bridgeRecord(s),record);
 const restored=restoreBridgeRecord(record);assert.equal(restored.language,'yo');assert.equal(restored.phase,'ready');assert.equal(restored.record.bestTime,best);startBridge(restored);run(restored,s=>s.landed?{brake:true}:{up:true});assert.equal(restored.record.attempts,2);assert.equal(restored.record.wins,2);assert.ok(restored.record.bestTime<=best+.001);
});
test('Wrong bridge timing really drops the car into water; idle timeout and cancellation retain records',()=>{
 const s=createBridgeState();startBridge(s);run(s,s=>s.time<8?{}:{up:true});assert.equal(s.phase,'lost');assert.equal(s.reason,'water');assert.equal(s.record.wins,0);assert.equal(s.record.bestTime,null);startBridge(s);run(s,()=>({}));assert.equal(s.reason,'deadline');assert.equal(s.record.attempts,2);startBridge(s);for(let i=0;i<400;i++)tickBridge(s,{up:true},.01);assert.equal(cancelBridge(s),true);assert.equal(s.phase,'ready');assert.equal(s.z,-70);assert.equal(s.record.attempts,3);assert.equal(cancelBridge(s),false);
});
test('Deck geometry and warning state follow the same bounded kinematics as collision',()=>{
 assert.equal(bridgePose(2).angle,0);const open=bridgePose(6);assert.equal(open.angle,.48);assert.equal(open.warning,true);assert.ok(open.tipY>12);assert.ok(open.tipZ<24);assert.equal(bridgePose(12).warning,false);assert.deepEqual(bridgePose(6),bridgePose(20));const s=createBridgeState();startBridge(s);let onDeck=false;for(let i=0;i<600&&s.phase==='running';i++){tickBridge(s,{up:true},.01);if(s.mode==='deck'){const p=bridgePose(s.time);assert.ok(Math.abs(s.y-(2+s.z*Math.tan(p.angle)))<1e-8);onDeck=true;}}assert.equal(onDeck,true);
});
test('Physics tolerates frame batches and rejects nonfinite time without changing state',()=>{
 function attempt(dt){const s=createBridgeState();startBridge(s);return run(s,s=>s.landed?{brake:true}:{up:true},dt);}const a=attempt(.02),b=attempt(.1);assert.equal(a.phase,'won');assert.equal(b.phase,'won');assert.ok(Math.abs(a.z-b.z)<1);assert.ok(Math.abs(a.time-b.time)<.15);const copy=structuredClone(a);tickBridge(a,{up:true},NaN);tickBridge(a,{},-1);assert.deepEqual(a,copy);
});
test('Only canonical isolated records and four supported text languages restore',()=>{
 const s=createBridgeState();const v=bridgeRecord(s);assert.ok(restoreBridgeRecord(v));for(const bad of [{...v,game:'neon-race'},{...v,version:2},{...v,language:'xx'},{...v,record:{attempts:0,wins:1,bestTime:4}},{...v,record:{attempts:1,wins:0,bestTime:4}},{...v,record:{attempts:1,wins:1,bestTime:null}},{...v,record:{attempts:1,wins:1,bestTime:Infinity}}])assert.equal(restoreBridgeRecord(bad),null);for(const lang of ['en','de','yo','pcm'])assert.equal(restoreBridgeRecord(bridgeRecord(createBridgeState(lang))).language,lang);
});

test('All drawbridge instructions, outcomes and control/error labels have four complete authored dictionaries',async()=>{
 const {BRIDGE_TEXT}=await import('../web/src/bridge-text.js');const keys=Object.keys(BRIDGE_TEXT.en).sort(),reasons=Object.keys(BRIDGE_TEXT.en.reasons).sort();for(const lang of ['en','de','yo','pcm']){const rows=BRIDGE_TEXT[lang];assert.deepEqual(Object.keys(rows).sort(),keys);assert.deepEqual(Object.keys(rows.reasons).sort(),reasons);for(const key of keys.filter(k=>k!=='reasons'))assert.ok(typeof rows[key]==='string'&&rows[key].length>0,`${lang}/${key}`);for(const key of reasons)assert.ok(rows.reasons[key].length>0);}
});

test('Both visible quays catch a descending vehicle, preserve reverse heading and reject off-track landings',()=>{
 for(const [z,bank]of [[-2,'near'],[60,'far']]){const s=createBridgeState();startBridge(s);Object.assign(s,{mode:'air',x:0,z,y:2.05,vy:-3,vx:0,vz:-5,speed:-5,heading:0});tickBridge(s,{},.1);assert.equal(s.mode,bank);assert.equal(s.y,2);assert.ok(s.speed<0);assert.ok(Math.abs(s.heading)<1e-8);assert.equal(s.phase,'running');}
 const off=createBridgeState();startBridge(off);Object.assign(off,{mode:'air',x:10,z:60,y:2.05,vy:-3,vx:0,vz:0,speed:0});tickBridge(off,{},.1);assert.equal(off.reason,'barrier');assert.equal(off.y,2);
});
