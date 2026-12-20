import test from 'node:test';
import assert from 'node:assert/strict';
import {SAVE,createRide,advanceRide,empty,parse,record} from '../web/src/ride-game.js';
import {REGIONS,WORLD_KEY} from '../web/src/world-travel.js';

const pickup=Object.freeze({key:'pier',name:'Pier',x:10,z:20});
const destination=Object.freeze({key:'station',name:'Station',x:310,z:420});
const at=(point,fields={})=>Object.freeze({...point,inCar:true,speed:0,vehicle:100,health:100,cash:2400,...fields});
const ride=()=>createRide(pickup,destination,800);
function finish(seconds=100,condition=100){
 const trip=ride();
 advanceRide(trip,at(pickup),2);
 advanceRide(trip,at(destination,{speed:8,vehicle:condition}),seconds);
 advanceRide(trip,at(destination,{vehicle:condition}),2);
 return trip;
}

test('Time budget uses road length with a direct-distance floor and separate point snapshots',()=>{
 assert.equal(ride().remaining,320);
 assert.equal(createRide(pickup,destination).limit,245);
 assert.equal(createRide(pickup,destination,300).limit,245);
 assert.ok(createRide(pickup,destination,1500).limit>ride().limit);
 assert.notEqual(ride().pickup,pickup);
 assert.deepEqual(ride().destination,destination);
 assert.throws(()=>createRide(pickup,pickup));
 assert.throws(()=>createRide(pickup,{...destination,x:NaN}));
});

test('Both holds require continuous parking and an occupied car, including reverse speed',()=>{
 for(const bad of [{inCar:false},{speed:.5},{speed:-.5},{speed:NaN},{x:Infinity},{z:27}]){
  const trip=ride();
  advanceRide(trip,at(pickup,{speed:-.49,x:16}),1.5);
  assert.equal(trip.phase,'boarding');assert.equal(trip.progress,.75);
  advanceRide(trip,at(pickup,bad),.1);
  assert.equal(trip.phase,'waiting');assert.equal(trip.progress,0);
  advanceRide(trip,at(pickup),1.9);assert.equal(trip.phase,'boarding');
  advanceRide(trip,at(pickup),.1);assert.equal(trip.phase,'riding');
  advanceRide(trip,at(destination),1);
  assert.equal(trip.phase,'leaving');assert.equal(trip.progress,.5);
  advanceRide(trip,at(destination,bad),.1);
  assert.equal(trip.phase,'riding');assert.equal(trip.progress,0);
  advanceRide(trip,at(destination),1.8);assert.equal(trip.phase,'leaving');
  advanceRide(trip,at(destination),.2);assert.equal(trip.phase,'completed');
  assert.equal(trip.progress,1);
 }
});

test('Variable frames preserve the two-second holds, pause and terminal state',()=>{
 for(const dt of [1/60,.1,.25]){
  const trip=ride();
  for(const [point,phase] of [[pickup,'riding'],[destination,'completed']]){
   for(let i=0;i<Math.round(2/dt);i++)advanceRide(trip,at(point),dt);
   assert.equal(trip.phase,phase);
  }
  assert.ok(Math.abs(trip.time-4)<1e-8);
  const end=structuredClone(trip);
  advanceRide(trip,at(pickup,{vehicle:0}),10);assert.deepEqual(trip,end);
 }
 const trip=ride();advanceRide(trip,at(pickup),.5);
 const before=structuredClone(trip);
 for(const dt of [0,-1,Infinity,NaN])advanceRide(trip,at(destination,{vehicle:0}),dt);
 assert.deepEqual(trip,before);
});

test('Deadline, disabled vehicle and disabled player never produce rewards or restart',()=>{
 for(const [why,fields] of [['deadline',{}],['vehicle',{vehicle:0}],['health',{health:0}]]){
  const trip=ride();
  advanceRide(trip,at(pickup),2);
  advanceRide(trip,at(pickup,fields),trip.remaining);
  assert.equal(trip.phase,'failed');assert.equal(trip.reason,why);assert.equal(trip.score,0);
  advanceRide(trip,at(destination),2);assert.equal(trip.phase,'failed');
  assert.equal(record(empty(),'berlin',trip),false);
 }
 const late=ride();advanceRide(late,at(pickup),2);
 advanceRide(late,at(pickup),late.remaining-1.5);advanceRide(late,at(destination),2);
 assert.equal(late.phase,'failed');
 const slowFrame=ride();advanceRide(slowFrame,at(pickup),2);advanceRide(slowFrame,at(destination),10);
 assert.equal(slowFrame.time,4);
});

test('Scores reward careful driving and records retain best separate time and score per city',()=>{
 const settings=empty(),fast=finish(35,50),safe=finish(90);
 assert.ok(safe.score>fast.score);
 assert.ok(record(settings,'berlin',fast));
 assert.equal(record(settings,'berlin',fast),false);
 assert.ok(record(settings,'berlin',safe));
 assert.deepEqual(settings.cities.berlin,{rides:2,bestTime:39,bestScore:safe.score});
 assert.notEqual(SAVE,WORLD_KEY);
 for(const [city,region] of Object.entries(REGIONS)){
  assert.notEqual(SAVE,region.key);
  if(city!=='berlin')assert.ok(record(settings,city,finish()));
 }
 assert.equal(settings.cities.berlin.rides,2);
 assert.deepEqual(parse(JSON.stringify(settings)),settings);
});

test('Reject corrupted record containers, unrelated keys, unknown cities and impossible statistics',()=>{
 assert.deepEqual(parse(JSON.stringify(empty())),empty());
 for(const raw of ['null','[]','{','{"version":2,"cities":{}}','{"version":1,"cities":[]}',JSON.stringify({version:1,cities:{fake:{rides:1,bestScore:900,bestTime:4}}})])assert.equal(parse(raw),null);
 for(const fields of [{rides:0},{rides:1.2},{bestScore:1001},{bestScore:0},{bestTime:-1},{bestTime:null}]){
  const settings=empty();record(settings,'berlin',finish());
  Object.assign(settings.cities.berlin,fields);
  assert.equal(parse(JSON.stringify(settings)),null);
 }
 assert.equal(record(empty(),'__proto__',finish()),false);
});
