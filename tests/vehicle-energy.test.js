import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createState,tick,buyCar,recover,snapshot,validateSave} from '../web/src/simulation.js';
import {freshEnergy,restoreEnergy,refillEnergy} from '../web/src/vehicle-energy.js';
import {setHamburg} from '../web/src/geography.js';
import {beginTravel,readWorld,applyArrival,validateWorld} from '../web/src/world-travel.js';
import * as berlin from '../web/src/region-mission.js';
import * as frankfurt from '../web/src/frankfurt-mission.js';
test('driving burns energy; walking preserves it; empty cars cannot accelerate forward or reverse',()=>{
 const s=createState();for(let i=0;i<80;i++)tick(s,{up:true},.05);assert.ok(s.energy[0]<100);assert.ok(Math.abs(s.z-112)>1);
 s.speed=0;s.energy[0]=0;const before={x:s.x,z:s.z};for(let i=0;i<80;i++)tick(s,{up:i<40,down:i>=40},.05);assert.deepEqual({x:s.x,z:s.z},before);assert.equal(s.speed,0);
 s.inCar=false;for(let i=0;i<40;i++)tick(s,{right:true},.05);assert.ok(s.x>before.x);assert.equal(s.energy[0],0);
});
test('selecting cars never refills; fuel and EV top-ups charge the correct wallet and affect only that car',()=>{
 const s=createState();s.cash=10000;s.energy[0]=5;s.energy[2]=10;assert.ok(buyCar(s,2));assert.equal(s.energy[2],10);const cash=s.cash;
 assert.deepEqual(refillEnergy(s,{x:s.x,z:s.z}),{reason:'ok',amount:25,cost:50});assert.equal(s.cash,cash-50);assert.equal(s.energy[2],35);assert.equal(s.energy[0],5);
 buyCar(s,0);assert.equal(s.energy[0],5);assert.equal(refillEnergy(s,{x:s.x,z:s.z}).cost,75);assert.equal(s.energy[0],30);buyCar(s,2);assert.equal(s.energy[2],35);
 s.energy[2]=97.3;const q=refillEnergy(s,{x:s.x,z:s.z});assert.equal(q.cost,6);assert.equal(s.energy[2],100);
});
test('refill eligibility rejects without mutation and recovery supplies only the selected vehicle reserve',()=>{
 for(const change of [{x:40},{speed:1},{wanted:1},{inCar:false},{health:0},{vehicle:0},{cash:1},{energy:freshEnergy()}]){
  const s=createState();s.energy[0]=10;Object.assign(s,change);const before=structuredClone(s);assert.notEqual(refillEnergy(s,{x:0,z:112}).reason,'ok');assert.deepEqual(s,before);
 }
 const s=createState();s.energy[0]=0;s.energy[2]=7;s.mission={};recover(s);assert.equal(s.energy[0],20);assert.equal(s.energy[2],7);assert.equal(s.mission,null);s.energy[0]=67;recover(s);assert.equal(s.energy[0],67);
});
test('legacy saves migrate once; malformed energy is rejected by standalone and connected profiles',()=>{
 const s=createState();s.energy=[1,2,3,4,5,6];const raw=snapshot(s);assert.deepEqual(validateSave(raw).energy,s.energy);delete raw.energy;assert.deepEqual(validateSave(raw).energy,freshEnergy());
 for(const invalid of [null,[],[1,2,3,4,5,101],[1,2,3,4,5,-1],[1,2,3,4,5,'20'],[1,2,3,4,5,NaN],new Array(6)]){assert.equal(restoreEnergy(invalid),null);assert.equal(validateSave({...raw,energy:invalid}),null);}
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};s.city='hamburg';assert.equal(beginTravel(storage,'hamburg','berlin',0,s,snapshot(s)).reason,'ok');const world=readWorld(storage),target=createState();applyArrival(target,world,createState());assert.deepEqual(target.energy,[1,2,3,4,5,6]);assert.notEqual(target.energy,s.energy);assert.equal(validateWorld({...world,player:{...world.player,energy:[-1,2,3,4,5,6]}}),null);
});
test('both regional save formats retain independent energy, reject invalid imports and recover without refilling other cars',()=>{
 for(const [id,region] of [['berlin',berlin],['frankfurt',frankfurt]]){
  setHamburg(JSON.parse(fs.readFileSync(`public/maps/${id}.json`)));const s=region.createRegionState();s.energy=[2,18,0,4,5,6];const raw=region.regionSnapshot(s);s.energy[0]=9;assert.equal(raw.player.energy[0],2);assert.deepEqual(region.restoreRegion(raw).energy,[2,18,0,4,5,6]);const old=structuredClone(raw);delete old.player.energy;assert.deepEqual(region.restoreRegion(old).energy,freshEnergy());raw.player.energy[2]=101;assert.equal(region.restoreRegion(raw),null);s.car=2;s.owned=[0,2];region.recoverRegion(s);assert.equal(s.energy[2],20);assert.equal(s.energy[0],9);
 }
});
