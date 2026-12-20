import test from 'node:test';
import assert from 'node:assert/strict';
import {roadContact} from '../web/src/road-contact.js';
import {createCityLife} from '../web/src/city-life.js';

const point=(x,z,heading=0)=>({x,z,heading});
const drive=(life,old,s)=>roadContact(life,{...s,inCar:true},old,.05);
const scene=(people=[],cars=[])=>({people,cars});

test('a fast sweep finds the first actor, independent of order and final position',()=>{
 const old=point(0,12),s=point(0,-12);
 const life=scene([point(0,-3),point(0,4)],[point(0,0)]);
 assert.equal(drive(life,old,s),'pedestrian');
 assert.equal(drive(scene(life.people,[point(0,5)]),old,s),'traffic');
 assert.equal(drive(scene([point(-4,0)]),point(-9,0),point(4,0,Math.PI/2)),'pedestrian');
 assert.equal(drive(scene([point(0,4)]),point(0,0),point(0,2)),'pedestrian');
});

test('parallel passes clear adjacent traffic and walkers, but a sideways car spans the lane',()=>{
 const old=point(0,8),s=point(0,-8);
 assert.equal(drive(scene([point(1.55,0)],[point(2.4,0)]),old,s),null);
 assert.equal(drive(scene([point(1.4,0)]),old,s),'pedestrian');
 assert.equal(drive(scene([],[point(2.4,0,Math.PI/2)]),old,s),'traffic');
 assert.equal(drive(scene([],[point(3.7,0,Math.PI/2)]),old,s),null);
 assert.equal(drive(scene([],[point(0,0)]),point(0,5.1),point(0,4.95)),'traffic');
 assert.equal(drive(scene([point(1.46,0)]),point(0,4),point(0,2.88)),null);
});

test('tiny reverse separation escapes Hannover overlap, while deeper penetration remains blocked',()=>{
 const car=point(1.242467256643296,.0632140076297);
 const heading=-.7639439652042422,old=point(0,0,heading);
 for(const [life,kind] of [[scene([],[car]),'traffic'],[scene([car]),'pedestrian']]){
  assert.equal(drive(life,old,point(-.00001,.00001,heading)),null);
  assert.equal(drive(life,old,point(.00001,-.00001,heading)),kind);
  assert.equal(drive(life,old,point(10,-10,heading)),kind);
 }
});

test('probes do not mutate state or create on-foot, stationary or paused contacts',()=>{
 const old=point(0,4),s={...point(0,2),inCar:true};
 const life=scene([{...point(0,0),wait:0,speed:1}],[point(0,-4)]);
 const before=structuredClone({life,s,old});
 assert.equal(roadContact(life,s,old,0),null);
 assert.equal(roadContact(life,s,s,.01),null);
 assert.equal(roadContact(life,{...s,inCar:false},old,.01),null);
 assert.equal(roadContact(life,s,old,.01),'pedestrian');
 assert.deepEqual({life,s,old},before);
});

const map={spawn:[0,0],nodes:{a:[0,0],b:[0,-100]},
 roads:[{a:'a',b:'b',drive:true,width:7,oneway:1}],
 walkways:[{a:[-30,-50],b:[30,-50]}]};

test('a walker yields at the front of a slow car and resumes once it clears',()=>{
 const life=createCityLife(map,[],{cars:0,people:1}),p=life.people[0];
 Object.assign(p,{path:life.paths[0],x:0,z:-50,t:30,dir:1,wait:0});
 life.update(.05,{...point(0,-47.05),speed:.3,inCar:true});
 assert.equal(p.speed,0);
 assert.equal(p.x,0);
 for(let i=0;i<24;i++)life.update(.05,null);
 assert.ok(p.x>0);
});

test('ambient traffic brakes before crossing a broadside bumper and releases after clearance',()=>{
 const life=createCityLife(map,[],{cars:1,people:0}),car=life.cars[0];
 Object.assign(car,{x:0,z:-46,t:46,speed:8,heading:0});
 life.update(.1,{...point(0,-50,Math.PI/2),speed:0,inCar:true});
 assert.equal(car.stopped,'player');
 assert.equal(car.speed,0);
 assert.ok(car.z>=-46.43);
 const z=car.z;
 life.update(.1,null);
 assert.ok(car.z<z);
});
