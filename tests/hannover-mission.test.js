import {test} from 'node:test';
import {routeKeys} from './hannover-driver.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {setHamburg,hub} from '../web/src/geography.js';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';
import {createRegionState,startRegionMission,tickRegion,regionHandoff,regionSnapshot,restoreRegion,recoverRegion,toggleVehicle,STOPS,BRIEF} from '../web/src/hannover-mission.js';
import {actionPoint,actionPoints} from '../web/src/hannover-points.js';
import {distance} from '../web/src/simulation.js';
const map=JSON.parse(fs.readFileSync('public/maps/hannover.json'));setHamburg(map);const colliders=createHamburgColliders(map);
function drive(s){const memory={};
 for(let i=0;i<40000&&s.expedition.phase==='route';i++){const keys=routeKeys(s,[],memory),input={up:keys.includes('w'),down:keys.includes('s'),left:keys.includes('a'),right:keys.includes('d'),brake:keys.includes(' ')};tickRegion(s,input,.025,colliders);assert.ok(!s.result||s.result.won);}
 assert.equal(s.expedition.phase,'handoff');for(let i=0;i<100;i++)tickRegion(s,{brake:true},.025,colliders);
}
function walk(s,p,radius=1.5){assert.equal(s.inCar,false);for(let i=0;i<2000&&distance(s,p)>radius;i++)tickRegion(s,{right:p.x-s.x>.2,left:p.x-s.x<-.2,down:p.z-s.z>.2,up:p.z-s.z<-.2},.025,colliders);tickRegion(s,{},.025,colliders);assert.ok(distance(s,p)<radius+.2,'On-foot target not reached');}
function hold(s,seconds){for(let i=0;i<Math.ceil(seconds/.025);i++)tickRegion(s,{inspect:true},.025,colliders);}
function parked(s,stage){drive(s);assert.equal(regionHandoff(s),'exit');hold(s,.25);assert.equal(s.expedition.progress,0);toggleVehicle(s,colliders);assert.equal(s.inCar,false);walk(s,hub(STOPS[stage]));walk(s,actionPoint(STOPS[stage]));assert.equal(regionHandoff(s),'hold');}
function returnToCar(s,stage){walk(s,hub(STOPS[stage]));walk(s,{x:s.carX,z:s.carZ},7.5);toggleVehicle(s,colliders);assert.equal(s.inCar,true);}
test('Hannover full input-driven pickup, delivery, report and replay retain cargo rules and pay once',()=>{
 const s=createRegionState();for(let lap=0;lap<2;lap++){assert.equal(startRegionMission(s),true);assert.equal(startRegionMission(s),false);for(let stage=0;stage<3;stage++){parked(s,stage);assert.equal(s.expedition.hasToolkit,stage===1);hold(s,1);assert.ok(s.expedition.progress>.9);assert.ok(restoreRegion(regionSnapshot(s)));tickRegion(s,{},.025,colliders);assert.equal(s.expedition.progress,0);hold(s,2.1);assert.equal(s.expedition.visited.length,stage+1);assert.equal(s.expedition.hasToolkit,stage===0);if(stage<2||lap===0)returnToCar(s,stage);}assert.equal(s.result.won,true);assert.equal(s.result.reward,lap===0?1800:0);assert.equal(s.cash,3300);assert.equal(s.expedition.phase,'complete');assert.ok(restoreRegion(regionSnapshot(s)));}
});
test('Hannover actual public walkway contacts are dry, clear and nearby sourced anchors',()=>{
 const p=actionPoints();for(const id of STOPS){assert.ok(p[id].way);assert.ok(p[id].distance>=4&&p[id].distance<=20);assert.ok(distance(p[id],hub(id))<=20.01);assert.equal(colliders.some(c=>c.hit(p[id],.65)),false);}
});
test('Hannover rejects forged cargo/ordered progress and inconsistent snapshots',()=>{
 const s=createRegionState();startRegionMission(s);const v=regionSnapshot(s);assert.ok(restoreRegion(v));for(const mutate of [x=>x.region='bremen',x=>x.player.x=NaN,x=>x.player.cash=-1,x=>x.expedition.hasToolkit=true,x=>x.expedition.stage=1,x=>x.expedition.visited=['ufer'],x=>x.expedition.phase='complete',x=>x.expedition.progress=1]){const n=structuredClone(v);mutate(n);assert.equal(restoreRegion(n),null);}
});
test('Hannover deadline failure loses no money and recovery cancels cargo while retaining completion history',()=>{
 const s=createRegionState();startRegionMission(s);s.expedition.remaining=.1;tickRegion(s,{},.2,colliders);assert.equal(s.result.won,false);assert.equal(s.result.reward,0);assert.equal(s.cash,1500);assert.equal(s.expedition.phase,'failed');assert.ok(restoreRegion(regionSnapshot(s)));s.expedition.completed=true;recoverRegion(s);assert.equal(s.expedition.completed,true);assert.equal(s.expedition.hasToolkit,false);assert.equal(s.expedition.phase,'route');assert.equal(s.cash,1500);assert.ok(restoreRegion(regionSnapshot(s)));assert.equal(startRegionMission(s),true);
});
test('Hannover ignores invalid time and has four authored briefings',()=>{
 const s=createRegionState();startRegionMission(s);const before=JSON.stringify(s);for(const dt of [-1,0,Infinity,NaN])tickRegion(s,{up:true},dt,colliders);assert.equal(JSON.stringify(s),before);assert.deepEqual(Object.keys(BRIEF).sort(),['de','en','pcm','yo']);assert.equal(new Set(Object.values(BRIEF)).size,4);
});

test('Hannover exit checks an actual Behnsenstraße building obstruction and finds a clear path',()=>{
 const s=createRegionState();s.x=s.carX=-1117.27;s.z=s.carZ=1467.705;s.heading=s.carHeading=1.8141863237531544;s.speed=0;
 const oldExit={x:s.x+Math.cos(s.heading)*5,z:s.z+Math.sin(s.heading)*5};assert.equal(colliders.some(c=>c.hit(s,1.25)),false);assert.equal(colliders.some(c=>c.hit(oldExit,.5)),true);const start={x:s.x,z:s.z};toggleVehicle(s,colliders);assert.equal(s.inCar,false);assert.equal(colliders.some(c=>c.hit(s,.5)),false);for(let i=1;i<=20;i++){const u=i/20;assert.equal(colliders.some(c=>c.hit({x:start.x+(s.x-start.x)*u,z:start.z+(s.z-start.z)*u},.5)),false);}
});
test('Hannover refuses a wholly blocked exit without moving the player or car',()=>{
 const s=createRegionState(),before=structuredClone(s);assert.equal(toggleVehicle(s,[{hit:()=>true}]),'blocked');assert.deepEqual(s,before);
});
