import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setHamburg,routeBetween,point} from '../web/src/geography.js';
import {createFreeDriveRoute} from '../web/src/free-drive-route.js';

function setup(){
 setHamburg({
  nodes:{a:[0,0],b:[100,0],c:[100,30],d:[100,50],e:[50,50],f:[0,50],g:[150,50],h:[160,50]},
  roads:['ab','bc','cd','de','ef','fa','gh','dg'].map(([a,b])=>({a,b,drive:a!=='d'||b!=='g'}))
 });
 return createFreeDriveRoute();
}
test('starts mid-block facing the next intersection and consumes several vertices at speed',()=>{
 const route=setup(),goal=point('d');
 assert.deepEqual(route.update({x:44,z:2},goal).points,[point('b'),point('c'),goal]);
 assert.deepEqual(route.update({x:80,z:-1},goal).points,[point('b'),point('c'),goal]);
 assert.deepEqual(route.update({x:101,z:34},goal).points,[goal]);
 assert.deepEqual(route.update({x:100,z:44},goal),{points:[],arrived:true,issue:null});
 assert.deepEqual(route.update(point('c'),goal).points,[goal]);
});
test('recovers after a wrong turn, goal change, deselection and manual clear',()=>{
 const route=setup(),goal=point('d');
 assert.deepEqual(route.update({x:50,z:0},goal).points,[point('b'),point('c'),goal]);
 assert.deepEqual(route.update(point('f'),goal).points,[point('e'),goal]);
 goal.x=0;goal.z=0;
 assert.deepEqual(route.update(point('f'),goal).points,[goal]);
 assert.deepEqual(route.update(point('f'),null),{points:[],arrived:false,issue:null});
 route.clear();
 assert.deepEqual(route.update({x:31,z:0},point('b')).points,[point('b')]);
});
test('unreachable destinations never leave a stale route or use a pedestrian shortcut',()=>{
 const route=setup(),goal=point('h'),unreachable={points:[],issue:'unreachable',arrived:false};
 assert.ok(route.update(point('a'),point('c')).points.length);
 assert.deepEqual(route.update(point('a'),goal),unreachable);
 assert.deepEqual(route.update(point('a'),goal),unreachable);
 assert.deepEqual(route.update(point('g'),goal).points,[goal]);
 assert.deepEqual(route.update({x:NaN,z:0},goal),unreachable);
});

for(const city of ['bremen','schwerin','potsdam','hannover','frankfurt','lubeck']){
 test(city+' follows actual roads between every pair of hubs',()=>{
  const map=JSON.parse(readFileSync(new URL('../public/maps/'+city+'.json',import.meta.url)));
  setHamburg(map);
  const route=createFreeDriveRoute();
  for(const a of Object.values(map.hubs))for(const b of Object.values(map.hubs)){
   if(a===b)continue;
   route.clear();
   const goal=point(b.node),expected=routeBetween(a.node,b.node);
   const initial=route.update(point(a.node),goal);
   assert.equal(initial.issue,null);assert.deepEqual(initial.points,expected.slice(1));
   for(const p of expected){
    const status=route.update(p,goal);
    assert.equal(status.issue,null);
    if(Math.hypot(goal.x-p.x,goal.z-p.z)<=6){
     assert.ok(status.arrived);assert.deepEqual(status.points,[]);
    }else{
     assert.ok(!status.arrived);assert.deepEqual(status.points.at(-1),goal);
     assert.notDeepEqual(status.points[0],p);
    }
   }
  }
 });
}
