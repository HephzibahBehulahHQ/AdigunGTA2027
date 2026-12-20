import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {setHamburg,hub} from '../web/src/geography.js';
import {createRegionState,startRegionMission,tickRegion,inspectionStatus,regionSnapshot,restoreRegion,recoverRegion,STOPS,BRIEF,toggleVehicle} from '../web/src/bremen-mission.js';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';
import {distance} from '../web/src/simulation.js';
const map=JSON.parse(fs.readFileSync('public/maps/bremen.json'));setHamburg(map);const colliders=createHamburgColliders(map);
function drive(s){
 const end=s.mission.points.at(-1),angle=Math.atan2(-(end.x-s.x),-(end.z-s.z));
 const reverse=Math.abs(Math.atan2(Math.sin(angle-s.heading),Math.cos(angle-s.heading)))>1.8;
 for(let i=0;i<40000&&s.expedition.phase==='route';i++){
  const t=s.mission?.points[s.mission.index];assert.ok(t,'Active source route must have a target');
  const desired=Math.atan2(-(t.x-s.x),-(t.z-s.z))+(reverse?Math.PI:0),error=Math.atan2(Math.sin(desired-s.heading),Math.cos(desired-s.heading)),v=Math.abs(error)>.8?4:Math.abs(error)>.3?8:24;
  tickRegion(s,reverse?{down:s.speed>-v+1,brake:s.speed<-v-1,left:error<-.04,right:error>.04}:{up:s.speed<v-1,brake:s.speed>v+1,left:error>.04,right:error<-.04},.025,colliders);
  assert.ok(!s.result||s.result.won,'Route failed');
 }
 assert.equal(s.expedition.phase,'inspect');
 for(let i=0;i<100;i++)tickRegion(s,{brake:true},.025,colliders);
}
function hold(s,seconds){for(let i=0;i<Math.round(seconds/.025);i++)tickRegion(s,{inspect:true},.025,colliders);}
test('Bremen full input-driven inspection round and replay pay once after three parked/on-foot actions',()=>{
 const s=createRegionState();for(let lap=0;lap<2;lap++){
  assert.equal(startRegionMission(s),true);assert.equal(startRegionMission(s),false);
  for(let stage=0;stage<3;stage++){
   drive(s);assert.equal(inspectionStatus(s),'exit');hold(s,.25);assert.equal(s.expedition.progress,0);
   toggleVehicle(s);assert.equal(s.inCar,false);assert.ok(distance(s,hub(STOPS[stage]))<18);assert.equal(inspectionStatus(s),'hold');
   hold(s,1);assert.ok(s.expedition.progress>.9);assert.ok(restoreRegion(regionSnapshot(s)));
   tickRegion(s,{},.025,colliders);assert.equal(s.expedition.progress,0);
   hold(s,3.1);assert.equal(s.expedition.inspected.length,stage+1);
   if(stage<2||lap===0)toggleVehicle(s);
  }
  assert.equal(s.result.won,true);assert.equal(s.result.reward,lap===0?1600:0);assert.equal(s.cash,3100);
  assert.ok(restoreRegion(regionSnapshot(s)));
 }
 hold(s,4);assert.equal(s.cash,3100);
});
test('Bremen active routes restore canonically and reject impossible progress and inspection histories',()=>{
 const s=createRegionState();startRegionMission(s);const value=regionSnapshot(s);
 assert.ok(restoreRegion(value)?.mission.points.length>1);
 for(const expedition of [{...value.expedition,progress:1},{...value.expedition,inspected:['wall']},{...value.expedition,inspected:[] ,stage:2},{...value.expedition,remaining:NaN}])assert.equal(restoreRegion({...value,expedition}),null);
 assert.equal(restoreRegion({...value,region:'lubeck'}),null);
 assert.equal(restoreRegion({...value,player:{...value.player,cash:-1}}),null);
});
test('Bremen timeout and recovery cancel inspections without payment or record erasure',()=>{
 const s=createRegionState();startRegionMission(s);tickRegion(s,{},901,[]);assert.equal(s.result.won,false);assert.equal(s.cash,1500);
 s.expedition.completed=true;recoverRegion(s);assert.equal(s.expedition.active,false);assert.equal(s.expedition.completed,true);assert.deepEqual(s.expedition.inspected,[]);assert.ok(restoreRegion(regionSnapshot(s)));
});
test('Bremen has four authored briefings without claiming non-existent native-language recordings',()=>{
 assert.deepEqual(Object.keys(BRIEF).sort(),['de','en','pcm','yo']);for(const l of Object.keys(BRIEF))assert.ok(BRIEF[l].length>150);
});

import {WORLD_KEY,REGIONS,beginTravel,readWorld,validateWorld,applyArrival} from '../web/src/world-travel.js';
test('Older four-city journeys can enter Bremen without losing existing slots or profile',()=>{
 const values=new Map(),storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
 const s=createRegionState();s.cash=7650;
 assert.equal(beginTravel(storage,'hamburg','berlin',0,s,{city:'hamburg',story:{active:false}}).reason,'ok');
 const prior=readWorld(storage);delete prior.slots.bremen;
 storage.setItem(WORLD_KEY,JSON.stringify(prior));assert.ok(validateWorld(prior));
 assert.equal(beginTravel(storage,'berlin','bremen',prior.epoch,s,{version:1,region:'berlin',expedition:{active:false}}).reason,'ok');
 const arrived=readWorld(storage);assert.equal(arrived.current,'bremen');assert.equal(arrived.player.cash,7650);assert.deepEqual(arrived.slots.hamburg,prior.slots.hamburg);
 const fresh=createRegionState();applyArrival(fresh,arrived,createRegionState());assert.equal(fresh.cash,7650);assert.equal(fresh.inCar,true);
 assert.equal(REGIONS.bremen.url,'./bremen.html');startRegionMission(fresh);
 assert.equal(beginTravel(storage,'bremen','hamburg',arrived.epoch,fresh,regionSnapshot(fresh)).reason,'objective');
});


test('Bremen keyboard policy completes all three inspections with live traffic and collision enabled',async()=>{
 const {createCityLife}=await import('../web/src/city-life.js'),{routeKeys}=await import('./hannover-driver.mjs'),{roadContact}=await import('../web/src/road-contact.js');
 const s=createRegionState(),life=createCityLife(map,colliders),physical=[...colliders,{contact:(s,old,dt)=>roadContact(life,s,old,dt),hit:(p,r,old)=>life.trafficHit(p,r,old)}];
 const step=input=>{for(let i=0;i<4;i++)tickRegion(s,input,.025,physical);life.update(.1,s);};
 life.focus(s,true);startRegionMission(s);const legs=[];
 for(let stage=0;stage<3;stage++){
  const memory={life,clear:p=>!colliders.some(c=>c.hit(p,1.25))};
  for(let i=0;i<6000&&s.expedition.active&&s.expedition.phase==='route';i++){const keys=routeKeys(s,life.cars,memory);step({up:keys.includes('w'),down:keys.includes('s'),left:keys.includes('a'),right:keys.includes('d'),brake:keys.includes(' ')});}
  assert.equal(s.expedition.phase,'inspect');for(let i=0;i<25;i++)step({brake:true});toggleVehicle(s);for(let i=0;i<32;i++)step({inspect:true});assert.equal(s.vehicle,100);legs.push(s.vehicle);if(stage<2)toggleVehicle(s);
 }
 assert.equal(s.result.won,true);assert.equal(s.result.reward,1600);assert.equal(s.cash,3100);assert.ok(legs.every(health=>health>0));assert.ok(life.stats().seconds>200);
});
