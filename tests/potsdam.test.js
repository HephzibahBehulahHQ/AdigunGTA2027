import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setHamburg,hub} from '../web/src/geography.js';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';
import {distance} from '../web/src/simulation.js';
import {POTSDAM_TEXT} from '../web/src/potsdam-text.js';
import {STOPS,BEACONS,createRegionState,startRegionMission,tickRegion,access,adjust,aligned,
 toggleVehicle,recoverRegion,regionSnapshot,restoreRegion} from '../web/src/potsdam-mission.js';

const path='public/maps/potsdam.json';
const map=JSON.parse(readFileSync(path));
setHamburg(map);
test('three gate landmarks and three mapped pedestrian contacts in four languages',()=>{
 for(const b of BEACONS){
  assert.ok(map.buildings.some(o=>o.name===b.name));
  assert.ok(map.walkways.some(w=>w.way===b.way&&[w.a,w.b].some(([x,z])=>x===b.x&&z===b.z)));
 }
 for(const lang of ['en','de','yo','pcm'])for(const key of Object.keys(POTSDAM_TEXT.en))assert.ok(POTSDAM_TEXT[lang][key]?.trim());
});

test('native simulation drive, park, exit, walk, tune, sync, save and replay',()=>{
 const colliders=createHamburgColliders(map);
 let s=createRegionState();
 const frame=(keys={})=>tickRegion(s,keys,.025,colliders);
 const hold=n=>{for(let i=0;i<n;i++)frame({sync:true});};
 function walk(p){
  let frames=0;
  while(distance(s,p)>1.3&&frames++<400){
   const dx=p.x-s.x,dz=p.z-s.z;
   frame({up:dz<-.2,down:dz>.2,left:dx<-.2,right:dx>.2});
  }
  frame();assert.ok(distance(s,p)<1.5,'walk failed at '+s.expedition.stage);
 }
 function drive(goal){
  const destination=hub(goal);
  const a=Math.atan2(s.x-destination.x,s.z-destination.z)-s.heading;
  const reverse=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>1.8;
  let frames=0;
  while(s.mission&&frames++<11000){
   const p=s.mission.points[s.mission.index];
   const angle=Math.atan2(s.x-p.x,s.z-p.z)+(reverse?Math.PI:0)-s.heading;
   const error=Math.atan2(Math.sin(angle),Math.cos(angle));
   const speed=Math.abs(error)>.8?4:Math.abs(error)>.3?8:24;
   frame(reverse?{down:s.speed>-speed+1,brake:s.speed<-speed-1,left:error<-.04,right:error>.04}:
    {up:s.speed<speed-1,brake:s.speed>speed+1,left:error>.04,right:error<-.04});
  }
  for(let i=0;i<100;i++)frame({brake:true});
  assert.equal(access(s),'exit',goal);
  assert.equal(adjust(s,'pulse',1),false);
  toggleVehicle(s,colliders);assert.ok(!s.inCar);
 }
 const cash=s.cash;
 for(let run=1;run<=2;run++){
  startRegionMission(s);
  for(const [i,key] of STOPS.entries()){
   const b=BEACONS[i];
   drive(key);walk(b);
   assert.equal(access(s),'tune');
   hold(85);assert.equal(s.expedition.hold,0);
   for(let j=1;j<b.pulse;j++)assert.ok(adjust(s,'pulse',1));
   for(let j=0;j<b.offset;j++)assert.ok(adjust(s,'offset',1));
   assert.ok(aligned(s.expedition));
   hold(40);assert.ok(s.expedition.hold>.9);frame();assert.equal(s.expedition.hold,0);
   s=restoreRegion(regionSnapshot(s));assert.ok(s);assert.ok(aligned(s.expedition));
   hold(80);assert.equal(s.expedition.lit.length,i+1);
   if(i<2){
    walk({x:s.carX,z:s.carZ});toggleVehicle(s,colliders);assert.ok(s.inCar);
   }
  }
  assert.equal(s.result.won,true);
  assert.equal(s.cash,cash+1900);assert.equal(s.expedition.wins,run);
  assert.ok(s.expedition.bestTime>0);
  s=restoreRegion(regionSnapshot(s));assert.ok(s);recoverRegion(s);
 }
});
test('timeout, recovery and invalid progress rejection',()=>{
 const s=createRegionState();startRegionMission(s);
 const snapshot=regionSnapshot(s);
 for(const patch of [{stage:1},{lit:['nauen']},{remaining:-1},{phase:'unknown'},{pulse:6},{offset:-1},{wins:1},{bestTime:45}]){
  assert.equal(restoreRegion({...snapshot,expedition:{...snapshot.expedition,...patch}}),null);
 }
 s.expedition.remaining=.02;tickRegion(s,{},.025,[]);
 assert.equal(s.result.won,false);assert.equal(s.expedition.active,false);
 recoverRegion(s);assert.ok(startRegionMission(s));
});
