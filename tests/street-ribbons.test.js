import test from 'node:test';
import assert from 'node:assert/strict';
import {streetRibbons} from '../web/src/street-ribbons.js';
import {createRoadSurfaces} from '../web/src/road-surfaces.js';
import {streetShadows} from '../web/src/street-shadows.js';
import {Scene,Object3D,Matrix4} from 'three';

const surfaces=createRoadSurfaces();
const edge=(a,b,extra={})=>({a,b,width:7,way:'road',...extra});
function road(nodes,roads){
 const cell={parts:new Map()};
 const stats=streetRibbons({nodes,roads},()=>cell,surfaces);
 for(const [geo] of cell.parts.values()){
  const {position,uv,normal}=geo.attributes;
  for(let i=0;i<position.count;i++){
   assert.equal(normal.getY(i),1);
   assert.equal(position.getX(i),uv.getX(i));
   assert.equal(position.getZ(i),uv.getY(i));
  }
 }
 return {stats,paint:cell.parts.get(surfaces.white)?.[0].attributes.position};
}
test('world-space paving and paint stay aligned across adjacent short links',()=>{
 const {stats,paint}=road({a:[0,0],b:[2,0],c:[16,0]},[edge('a','b'),edge('b','c')]);
 assert.equal(stats.markings,3);
 assert.deepEqual([...new Set(Array.from({length:paint.count},(_,i)=>paint.getX(i)))].sort((a,b)=>a-b),[1,2,4,9,12]);
 assert.equal(stats.junctions,0);
});
test('bends are closed and paint stops before intersections',()=>{
 const nodes={a:[-13,0],b:[0,0],c:[0,12],d:[12,0]};
 const links=[edge('a','b'),edge('b','c')];
 assert.equal(road(nodes,links).stats.junctions,1);
 const {paint}=road(nodes,[...links,edge('b','d',{way:'side'})]);
 for(let i=0;i<paint.count;i++)assert.ok(Math.hypot(paint.getX(i),paint.getZ(i))>=4);
 assert.equal(road(nodes,[edge('a','b',{oneway:-1}),edge('b','c',{drive:false})]).paint,undefined);
});
test('contact shadow count follows walking, parked cars and patrol visibility',()=>{
 const scene=new Scene(),batch=streetShadows(scene,8);
 const car=new Object3D(),person=new Object3D(),patrol=new Object3D();
 car.position.set(-5,.25,17);car.rotation.y=Math.PI/2;
 batch.update(car,person,false,[],[],[],[patrol],[]);
 assert.equal(batch.count(),3);
 const transform=new Matrix4();
 scene.children[0].getMatrixAt(0,transform);
 assert.equal(transform.elements[12],-5);
 assert.equal(transform.elements[14],17);
 assert.ok(Math.abs(transform.elements[2]+5.2)<.001);
 patrol.visible=false;
 batch.update(car,person,true,[],[],[],[patrol],[]);
 assert.equal(batch.count(),1);
});
