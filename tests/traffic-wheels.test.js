import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createTrafficWheels} from '../web/src/traffic-wheels.js';

test('traffic uses two batches and both outward-facing wheels roll forward together',()=>{
 const scene=new THREE.Scene(),mesh=new THREE.Group(),actor={heading:0,distance:0};
 mesh.scale.setScalar(.6);mesh.position.set(1,.25,-2);
 const wheels=createTrafficWheels(scene,[{actor,mesh}]);
 wheels.update(0);
 actor.distance=.48*Math.PI/2;
 wheels.update(.1);
 assert.equal(scene.children.length,2);
 for(const batch of scene.children){
  assert.equal(batch.count,4);
  const matrix=new THREE.Matrix4();
  for(let i=0;i<4;i++){
   batch.getMatrixAt(i,matrix);
   const p=new THREE.Vector3().setFromMatrixPosition(matrix);
   assert.ok(p.distanceTo(new THREE.Vector3(1+(i<2?-1:1)*1.14,.73,-2+(i%2?1:-1)*1.5))<1e-5);
   const outward=new THREE.Vector3(1,0,0).transformDirection(matrix);
   assert.equal(Math.sign(outward.x),i<2?-1:1);
   assert.ok(new THREE.Vector3(0,1,0).transformDirection(matrix).z<-.99);
  }
 }
});

test('junction yaw wraps, pause holds, hidden cars clear, recycled poses do not roll',()=>{
 const scene=new THREE.Scene(),mesh=new THREE.Group(),actor={heading:Math.PI-.03,distance:50};
 const wheels=createTrafficWheels(scene,[{actor,mesh}]);
 wheels.update(.1);
 actor.heading=-Math.PI+.03;actor.distance+=1;
 wheels.update(.1);
 const turning=wheels.stats();
 assert.ok(turning.samples[0].yaw>0&&turning.samples[0].yaw<.2);
 wheels.update(0);assert.deepEqual(wheels.stats(),turning);
 mesh.visible=false;wheels.update(.1);
 assert.equal(wheels.stats().wheels,0);
 mesh.visible=true;mesh.position.x=400;actor.heading=1;
 wheels.update(.1);
 assert.equal(wheels.stats().samples[0].roll,turning.samples[0].roll);
 assert.equal(wheels.stats().samples[0].yaw,0);
});
