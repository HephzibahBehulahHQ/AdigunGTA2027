import {test} from 'node:test';
import assert from 'node:assert/strict';
import {routeBearing} from '../web/src/route-bearing.js';

const state=()=>({x:4,z:6,heading:0,inCar:true,expedition:{active:true,phase:'route'},
 mission:{index:1,points:[{x:0,z:0},{x:4,z:-7}]}});
test('route cue follows checkpoint, yaw and vehicle position across full rotations',()=>{
 const s=state();
 for(const [i,arrow] of [...'↑↗→↘↓↙←↖'].entries()){
  s.heading=(i-32)*Math.PI/4;
  assert.deepEqual(routeBearing(s),{arrow,meters:13});
 }
 s.heading=0;s.mission.points[1]={x:7,z:10};
 assert.deepEqual(routeBearing(s),{arrow:'↘',meters:5});
 s.mission.index++;assert.equal(routeBearing(s),null);
});
test('no stale cue outside active driving',()=>{
 const s=state();
 for(const change of [{mission:null},{inCar:false},{expedition:{active:false,phase:'route'}},
  {expedition:{active:true,phase:'photo'}},{expedition:{active:true,phase:'tune'}}])
  assert.equal(routeBearing({...s,...change}),null);
});
