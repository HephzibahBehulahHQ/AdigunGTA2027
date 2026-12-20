import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {carMesh} from '../web/src/world.js';
import {wheelMotion,applyWheelPose,wheelPose} from '../web/src/vehicle-wheels.js';
const at=(x=0,z=0,heading=0)=>({x,z,heading});
test('wheel roll follows actual forward/reverse displacement, not a held throttle',()=>{
 const forward=wheelMotion(at(),at(0,-2),.1),reverse=wheelMotion(at(),at(0,2),.1),blocked=wheelMotion(at(),at(),.1);
 assert.equal(forward.valid,true);assert.ok(Math.abs(forward.roll+2/.52)<1e-10);assert.ok(Math.abs(reverse.roll-2/.52)<1e-10);assert.equal(blocked.roll,0);assert.equal(blocked.steer,0);
});
test('wheel yaw follows signed path curvature and handles heading wrap',()=>{
 const left=wheelMotion(at(),at(0,-2,.1),.1),right=wheelMotion(at(),at(0,-2,-.1),.1),wrap=wheelMotion(at(0,0,Math.PI-.01),at(0,2,-Math.PI+.01),.1);
 assert.ok(left.steer>0&&right.steer<0);assert.ok(Math.abs(wrap.steer)<.1);assert.ok(Math.abs(left.steer+right.steer)<1e-10);
});
test('paused, invalid and recovered/imported poses do not invent wheel travel',()=>{
 for(const motion of [wheelMotion(null,at(),.1),wheelMotion(at(),at(0,-2),0),wheelMotion(at(),at(500,500),.1),wheelMotion(at(),at(NaN,0),.1),wheelMotion(at(),null,.1),wheelMotion(at(),at(),.1,{radius:0})])assert.equal(motion.valid,false);
});
test('only front road wheels steer while all four rollers turn; gameplay inputs stay untouched',()=>{
 const previous=at(),next=at(0,-2,.1),copy=structuredClone({previous,next}),motion=wheelMotion(previous,next,.1),car=carMesh(0xd4af37,false,true);
 applyWheelPose(car,motion.roll,motion.steer);const wheels=wheelPose(car);assert.equal(wheels.length,4);assert.equal(wheels.filter(w=>w.front).length,2);for(const w of wheels){assert.equal(w.roll,motion.roll);assert.equal(w.steer,w.front?motion.steer:0);}assert.deepEqual({previous,next},copy);
});
test('original vehicle surfaces are finite and fit the former neutral exterior bounds',()=>{
 for(const police of [false,true])for(const animated of [false,true]){
  const car=carMesh(0xd4af37,police,animated),bounds=new THREE.Box3().setFromObject(car);assert.ok(bounds.min.x>=-2.131&&bounds.max.x<=2.131);assert.ok(bounds.min.z>=-3.996&&bounds.max.z<=3.981);assert.ok(bounds.min.y>=-.00001&&bounds.max.y<=(police?2.951:2.491));
  let triangles=0,meshes=0;car.traverse(m=>{if(!m.isMesh)return;meshes++;const p=m.geometry.getAttribute('position');for(const v of p.array)assert.ok(Number.isFinite(v));triangles+=(m.geometry.index?.count||p.count)/3;});assert.ok(triangles<3500);assert.ok(meshes<=(police?(animated?19:11):(animated?16:8)));
 }
});

test('police roof lights remain separately attached and toggle independently after batching',()=>{
 const car=carMesh(0xffffff,true);assert.equal(car.userData.red.parent,car);assert.equal(car.userData.blue.parent,car);car.userData.red.visible=false;assert.equal(car.userData.blue.visible,true);assert.equal(car.children.filter(m=>m.visible).length,car.children.length-1);
});

test('player column tracks steering on its own tilted axis and centres without drift',()=>{
 const car=carMesh(0xd4af37,false,true),column=car.getObjectByName('driver-steering');
 const centre=column.position.clone();
 for(const angle of [.4,-.3,0]){
  applyWheelPose(car,2,angle);
  assert.equal(column.rotation.z,angle*10);
  assert.equal(column.rotation.x,-.45);
  assert.deepEqual(column.position,centre);
 }
 assert.equal(column.children.length,1);
 assert.equal(carMesh().getObjectByName('driver-steering'),undefined);
});
