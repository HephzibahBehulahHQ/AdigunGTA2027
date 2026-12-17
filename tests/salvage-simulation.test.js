import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSalvageState,startSalvage,cancelSalvage,tickSalvage,CRATES,salvageRecord,parseSalvageRecord,diveDistance,wreckContact} from '../web/src/salvage-simulation.js';
import {diveInput} from './salvage-driver.mjs';
function inputTo(s,target,done){let n=0;while(s.phase==='running'&&!done()&&n++<10000)tickSalvage(s,diveInput(s,target),.025);assert.equal(s.phase,'running',JSON.stringify({phase:s.phase,reason:s.reason,time:s.time,oxygen:s.oxygen,health:s.health,x:s.x,y:s.y,z:s.z}));assert.ok(done(),'Target not reached');}
function winDive(s){
 inputTo(s,CRATES[0],()=>s.cargo.includes('bow'));
 inputTo(s,{x:-12,y:-27,z:52},()=>diveDistance(s,{x:-12,y:-27,z:52})<1.5);
 inputTo(s,CRATES[1],()=>s.cargo.includes('midship'));
 inputTo(s,{x:10,y:-28,z:73},()=>diveDistance(s,{x:10,y:-28,z:73})<1.5);
 inputTo(s,CRATES[2],()=>s.cargo.includes('stern'));
 inputTo(s,{x:-10,y:-10,z:73},()=>diveDistance(s,{x:-10,y:-10,z:73})<1.5);
 let n=0;while(s.phase==='running'&&n++<10000)tickSalvage(s,diveInput(s,{x:0,y:0,z:0}),.025);
 assert.equal(s.phase,'won',JSON.stringify(s));
}
test('salvage actual input path collects three distinct crates and extracts with isolated validated records',()=>{
 const s=createSalvageState('pcm');startSalvage(s);winDive(s);assert.equal(s.cargo.length,3);assert.equal(new Set(s.cargo).size,3);assert.equal(s.record.wins,1);assert.ok(s.sharks.length>0);assert.ok(s.health>0);assert.equal(parseSalvageRecord(JSON.stringify(salvageRecord(s))).language,'pcm');
 const best=s.record.bestTime;startSalvage(s);assert.equal(s.cargo.length,0);assert.equal(s.record.wins,1);assert.equal(s.record.bestTime,best);assert.equal(s.record.attempts,2);cancelSalvage(s);assert.equal(s.phase,'ready');assert.equal(s.record.attempts,2);
});
test('salvage invalid time input is inert and no-input surface run expires without victory',()=>{
 const s=createSalvageState();startSalvage(s);const before=JSON.stringify(s);for(const dt of [0,-1,NaN,Infinity])tickSalvage(s,{up:true},dt);assert.equal(JSON.stringify(s),before);
 for(let i=0;i<1201;i++)tickSalvage(s,{},.25);assert.equal(s.reason,'deadline');assert.equal(s.record.wins,0);
});
test('salvage underwater oxygen and hostile wildlife are genuine loss conditions',()=>{
 const s=createSalvageState();startSalvage(s);
 for(let i=0;i<1000&&s.phase==='running';i++)tickSalvage(s,{dive:true},.25);
 assert.equal(s.phase,'lost');assert.equal(s.reason,'oxygen');assert.equal(s.record.wins,0);
 // Focused collision fixture, separate from the input-driven successful run.
 const a=createSalvageState();startSalvage(a);a.time=20;a.x=26;a.y=-22;a.z=48;
 for(let i=0;i<400&&a.phase==='running';i++)tickSalvage(a,{},.25);
 assert.equal(a.reason,'wildlife');assert.equal(a.record.wins,0);
});
test('salvage records reject inconsistent wins, malformed language and nonfinite/oversized times',()=>{
 const good={version:1,game:'wreck-salvage',language:'yo',record:{attempts:2,wins:1,bestTime:75}};assert.ok(parseSalvageRecord(good));
 for(const r of [{...good,language:'bad'},{...good,game:'race'},{...good,record:{attempts:0,wins:1,bestTime:75}},{...good,record:{attempts:2,wins:0,bestTime:75}},{...good,record:{attempts:2,wins:1,bestTime:null}},{...good,record:{attempts:2,wins:1,bestTime:Infinity}}])assert.equal(parseSalvageRecord(r),null);
 assert.equal(parseSalvageRecord('{'),null);
});
test('salvage hull contact blocks swimming and collection requires an uninterrupted stationary hold',()=>{
 // Explicit contact/interaction unit fixtures; successful gameplay above uses inputs only.
 const s=createSalvageState();startSalvage(s);s.x=-7;s.y=-27;s.z=40;s.heading=Math.PI/2;
 for(let i=0;i<100;i++)tickSalvage(s,{up:true},.025);assert.ok(s.x<=-5.5);assert.equal(s.cargo.length,0);
 const a=createSalvageState();startSalvage(a);Object.assign(a,{...CRATES[0]});
 for(let i=0;i<4;i++)tickSalvage(a,{interact:true},.25);assert.equal(a.cargo.length,0);assert.ok(a.progress>.9);
 tickSalvage(a,{up:true,interact:true},.25);assert.equal(a.progress,0);
 for(let i=0;i<12;i++)tickSalvage(a,{brake:true,interact:true},.25);assert.deepEqual(a.cargo,['bow']);
 for(let i=0;i<20;i++)tickSalvage(a,{brake:true,interact:true},.25);assert.deepEqual(a.cargo,['bow']);
});
test('salvage swimming is stable across frame batch sizes and surface oxygen replenishes',()=>{
 const states=[];
 for(const hz of [30,60,120]){const s=createSalvageState();startSalvage(s);for(let i=0;i<hz*4;i++)tickSalvage(s,{up:true,left:true,dive:true},1/hz);states.push(s);}
 for(const s of states.slice(1)){assert.ok(diveDistance(states[0],s)<.15);assert.ok(Math.abs(states[0].oxygen-s.oxygen)<.1);}
 const s=createSalvageState();startSalvage(s);s.oxygen=20;for(let i=0;i<10;i++)tickSalvage(s,{},.25);assert.ok(s.oxygen>69);assert.equal(s.phase,'running');
});

import {SALVAGE_TEXT} from '../web/src/salvage-text.js';
test('salvage has complete authored text and outcome keys in all four languages',()=>{
 const keys=Object.keys(SALVAGE_TEXT.en).sort();for(const lang of ['en','de','yo','pcm']){const d=SALVAGE_TEXT[lang];assert.deepEqual(Object.keys(d).sort(),keys);for(const [k,v]of Object.entries(d)){if(k==='reasons'){assert.deepEqual(Object.keys(v).sort(),['deadline','oxygen','wildlife']);for(const text of Object.values(v))assert.ok(typeof text==='string'&&text.length>10);}else assert.ok(typeof v==='string'&&v.length>0,lang+':'+k);}}
 assert.equal(new Set(Object.values(SALVAGE_TEXT).map(v=>v.brief)).size,4);
});

test('salvage wildlife climbs around solid wreck geometry while pursuing the diver',()=>{
 const s=createSalvageState();startSalvage(s);s.time=20;s.x=-12;s.y=-30;s.z=61;s.sharks=[{id:0,x:8,y:-30,z:61,mode:'chase',heading:0}];let avoidance=false;
 for(let i=0;i<400&&s.phase==='running';i++){tickSalvage(s,{},.05);const a=s.sharks[0];assert.equal(wreckContact(a,.5),false);avoidance ||= a.clearance===true;}
 assert.equal(avoidance,true);assert.ok(diveDistance(s.sharks[0],s)<15);
});

test('salvage wildlife clearance does not force actors through a widening hull side',()=>{
 for(const x of [-4.9,4.9]){const s=createSalvageState();startSalvage(s);s.time=20;s.x=x>0?-12:12;s.y=-30;s.z=61;s.sharks=[{id:0,x,y:-32,z:61,mode:'chase',heading:0}];assert.equal(wreckContact(s.sharks[0],.5),false);for(let i=0;i<300&&s.phase==='running';i++){tickSalvage(s,{},.025);assert.equal(wreckContact(s.sharks[0],.5),false,'Clearance must preserve solid contact');}}
});
