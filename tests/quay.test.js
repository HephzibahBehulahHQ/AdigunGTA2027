import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,start,cancel,tick,parse,record,target,stage} from '../web/src/quay-game.js';
import {QUAY_TEXT} from '../web/src/quay-text.js';

function run(){
 const s=fresh();start(s);
 function drive(keys,seconds){
  const input=Object.fromEntries(keys.split(' ').map(k=>[k,true]));
  for(let i=0;i<Math.round(seconds*100);i++)tick(s,input,.01);
 }
 return {s,drive};
}
function launch(side){
 const {s,drive}=run();
 drive('up',3);
 drive('interact',3.1);
 assert.ok(s.open);
 const first=side<0?'right':'left',second=side<0?'left':'right';
 drive(first,.84);drive('interact',.1);
 assert.equal(stage(s),'bags');
 drive(second,1.68);drive('interact',.1);
 assert.equal(stage(s),'board');
 drive(second,1.1);drive('up',1.8);drive('interact',.1);
 assert.equal(s.boat,side);
 return {s,drive};
}
for(const side of [-1,1])test('complete independent channel '+side+' with two bags, stop and replay',()=>{
 const {drive,s}=launch(side);
 drive('up',5.14);drive('down',.6);
 assert.equal(stage(s),'dock');
 assert.equal(target(s).x,side*7);
 drive('interact',.2);assert.equal(s.phase,'won');
 drive('interact',1);assert.equal(s.record.wins,1);
 const restored=parse(record(s));assert.deepEqual(restored.record,s.record);
 start(s);assert.deepEqual(s.bags,[false,false]);assert.equal(s.boat,0);assert.equal(s.record.wins,1);
 cancel(s);assert.equal(s.phase,'ready');
});
test('guard, patrol, collisions, timeout and interrupted hold',()=>{
 const {s,drive}=run();
 drive('up',4);assert.ok(s.z>-.3);
 drive('interact',2);drive('',.2);assert.equal(s.progress,0);
 drive('interact',3.2);drive('',12);assert.equal(s.reason,'caught');
 start(s);drive('',101);assert.equal(s.reason,'deadline');
 const chase=launch(1);chase.drive('',4);assert.equal(chase.s.reason,'caught');
 const wall=launch(-1);wall.drive('up',7);assert.equal(wall.s.reason,'wreck');
 const island=launch(-1);island.drive('up right',1);island.drive('up',1);assert.equal(island.s.reason,'wreck');
});
test('separate validated records and complete translated controls',()=>{
 const s=fresh();assert.deepEqual(parse(record(s)),record(s));
 for(const bad of [{version:2},{game:'relay'},{language:'xx'},{record:{wins:2,attempts:1,bestTime:2}},{record:{attempts:1,wins:1,bestTime:-1}}])assert.equal(parse({...record(s),...bad}),null);
 for(const q of Object.values(QUAY_TEXT)){
  for(const key of ['vault','bags','board','run','dock','up','down','left','right','sprint','interact','map','brief','title','scope'])assert.ok(q[key]);
  for(const reason of ['deadline','caught','wreck'])assert.ok(q.reasons[reason]);
 }
});
