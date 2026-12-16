import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {setHamburg,roadInfo,hub} from '../web/src/geography.js';
import {LANDMARKS,landmarkDestination,explorationTarget} from '../web/src/landmarks.js';
import {facadeGeometry} from '../web/src/facades.js';
import {createState,enterHamburg,startExploration,startStory,snapshot,validateSave,tick,distance} from '../web/src/simulation.js';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';
const map=JSON.parse(fs.readFileSync('public/maps/hamburg.json'));setHamburg(map);
test('indexed road distances match exhaustive source-edge measurements',()=>{
 let seed=2027;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
 for(let i=0;i<150;i++){const p={x:-1500+rand()*6500,z:-4000+rand()*6500};let distance=Infinity,edge=null;for(const r of map.roads){const a=map.nodes[r.a],b=map.nodes[r.b],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.z-a[1])*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(p.x-a[0]-dx*t,p.z-a[1]-dz*t);if(d<distance){distance=d;edge=r;}}const actual=roadInfo(p);assert.equal(actual.distance,distance);assert.equal(actual.edge,edge);}
});
test('landmark profiles preserve wall footprint and separate meter-scaled roofs',()=>{
 for(const l of LANDMARKS.filter(l=>l.building)){const b=map.buildings.find(b=>b.id===l.building),g=facadeGeometry(b,l);assert.ok([...g.walls.attributes.position.array].every(Number.isFinite));assert.equal(g.walls.attributes.position.count,b.p.length*6);assert.ok(Math.abs(g.walls.attributes.uv.getY(2)-(g.height-(b.base||0))/3.2)<.00001);assert.ok(g.roof.attributes.position.count>=3);assert.equal(!!g.gable,l.id==='museum');g.walls.dispose();g.roof.dispose();g.gable?.dispose();}
 assert.equal(map.parks.length,60);assert.equal(map.features.length,11592);
});
test('all three optional landmark routes can be driven with real collisions and award only once',()=>{
 for(const l of LANDMARKS){const s=enterHamburg(createState()),colliders=createHamburgColliders(map);assert.ok(startExploration(s,l.id));const saved=validateSave(snapshot(s));assert.equal(saved.exploration.id,l.id);assert.equal(saved.exploration.index,0);let frames=0;
 while(s.exploration&&frames++<60000){const t=explorationTarget(s),desired=Math.atan2(-(t.x-s.x),-(t.z-s.z)),err=Math.atan2(Math.sin(desired-s.heading),Math.cos(desired-s.heading)),v=Math.abs(err)>.8?5:Math.abs(err)>.3?10:25;tick(s,{up:s.speed<v-1,brake:s.speed>v+1,left:err>.04,right:err<-.04},.025,colliders);}
 assert.equal(s.exploration,null,`${l.id} must be reachable through driving`);assert.ok(distance(s,landmarkDestination(l.id))<11);assert.deepEqual(s.discoveries,[l.id]);assert.equal(s.cash,1750);s.speed=0;assert.ok(startExploration(s,l.id));tick(s,{},.025,colliders);assert.equal(s.cash,1750);assert.equal(validateSave(snapshot(s)).discoveries[0],l.id);
 }
});
test('optional GPS cannot replace an active story and saves reject unknown or repeated discovery IDs',()=>{
 const s=enterHamburg(createState());startExploration(s,'museum');startStory(s);assert.equal(s.exploration,null);assert.equal(startExploration(s,'spiegel'),false);assert.equal(startExploration(s,'unknown'),false);let v=snapshot(s);v.discoveries=['museum','museum'];assert.equal(validateSave(v),null);v=snapshot(s);v.exploration={id:'museum'};assert.equal(validateSave(v),null);v=snapshot(s);v.discoveries=['unknown'];assert.equal(validateSave(v),null);
 const old=snapshot(enterHamburg(createState()));delete old.discoveries;delete old.exploration;assert.deepEqual(validateSave(old).discoveries,[]);
});
