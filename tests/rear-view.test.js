import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {positionRearCamera,createRearView} from '../web/src/rear-view.js';

test('rear camera follows the car and mirrored projection preserves driver left and right',()=>{
 const car=new THREE.Group(),rear=new THREE.PerspectiveCamera(26,4,.1,180);
 car.position.set(-11,.25,35);car.scale.setScalar(.65);
 for(const angle of [0,Math.PI/2,-Math.PI,4.24]){
  car.rotation.y=angle;
  positionRearCamera(rear,car);rear.updateMatrixWorld();
  const project=(x,z)=>car.localToWorld(new THREE.Vector3(x,1,z)).project(rear);
  assert.ok(project(0,-12).z>1);
  for(const side of [-1,1]){
   const point=project(side*3,15);
   assert.ok(Math.abs(point.z)<1&&Math.abs(point.x)<1&&Math.abs(point.y)<1);
   assert.equal(Math.sign(-point.x),side);
  }
 }
});

test('mirror skips paused frames, hides itself during rendering and releases its buffer',()=>{
 const scene=new THREE.Scene(),car=new THREE.Group(),view=createRearView(scene);
 const glass=scene.getObjectByName('rear-view-monitor');
 let disposed=false,buffer=null;
 const renderer={
  getRenderTarget:()=>buffer,
  setRenderTarget:v=>{buffer=v;},
  render:()=>{assert.equal(glass.visible,false);assert.equal(buffer.width,384);}
 };
 glass.material.uniforms.feed.value.renderTarget?.addEventListener('dispose',()=>{disposed=true;});
 view.render(renderer,car,1.8,0);
 view.render(renderer,car,1.8,0);
 assert.equal(view.stats().frames,1);
 view.render(renderer,car,.4,.1);
 assert.equal(view.stats().frames,2);
 assert.equal(buffer,null);
 view.dispose();
 assert.equal(scene.children.length,0);
 assert.ok(disposed);
});
