import assert from 'node:assert/strict';
import test from 'node:test';
import {Scene} from 'three';
import {activeTrace,createRoadArrows,sampleArrows} from '../web/src/road-arrows.js';
import {createFreeDriveRoute} from '../web/src/free-drive-route.js';
import {setHamburg} from '../web/src/geography.js';
const p=(x,z)=>({x,z});
const path=[p(0,0),p(0,-25),p(200,-25)];
const samples=(from,points=path,index=1)=>{
 const out=[];
 sampleArrows(from,{points,index},(i,x,z,yaw,range)=>out.push({x,z,yaw,range}));
 return out;
};
test('guidance follows the road through the corner without pointing through the block',()=>{
 const points=samples(p(2,-1));
 assert.equal(points.length,10);
 const dense=Array.from({length:101},(_,i)=>p(0,-i));
 assert.equal(samples(p(0,0),dense).length,10);
 assert.equal(samples(p(0,-2),dense,3)[0].z,-10.5);
 assert.ok(points.every(v=>(v.x===0||v.z===-25)&&v.range<=75));
 assert.equal(points.at(-1).yaw,-Math.PI/2);
 assert.equal(points[0].z,-10.5);
 assert.equal(samples(p(0,-3))[0].z,-10.5);
 assert.ok(samples(p(0,-24),path,2).every(v=>v.x>0));
 assert.deepEqual(samples(p(50,50)),[]);
 assert.deepEqual(samples(p(0,0),path,3),[]);
});
test('road guidance never changes coordinates or advances a mission',()=>{
 const s={inCar:true,x:0,z:0,mission:{points:path,index:1,phase:'route'},expedition:{active:true,phase:'route'}};
 const original=structuredClone(s),scene=new Scene(),layer=createRoadArrows(scene);
 layer.update(s,activeTrace(s));
 assert.equal(scene.children.length,1);
 assert.equal(layer.stats().count,10);
 assert.deepEqual(s,original);
 for(const change of [{inCar:false},{navigationIssue:'blocked'},{mission:null},{result:{won:true}},{expedition:{active:true,phase:'handoff'}}]){
  layer.update(s,activeTrace({...s,...change},()=>{throw Error('mission fell back to free drive');}));
  assert.deepEqual(layer.stats(),{count:0,first:null});
  assert.equal(scene.children[0].visible,false);
 }
});
test('no road arrows across the synthetic approach from an off-road position',()=>{
 setHamburg({nodes:{a:[0,0],b:[0,-100]},roads:[{a:'a',b:'b',drive:true}]});
 const route=createFreeDriveRoute(),s=p(12,-5),goal=p(0,-100);
 const trace=route.trace(s,goal);
 const arrows=samples(s,trace.points,trace.index);
 assert.ok(arrows.length>0&&arrows.every(v=>v.x===0));
 assert.equal(route.trace(goal,goal),null);
});
