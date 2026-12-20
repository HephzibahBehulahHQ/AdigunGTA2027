import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {driverGrip} from '../web/src/driver-grip.js';
import {carMesh} from '../web/src/world.js';
import {applyWheelPose} from '../web/src/vehicle-wheels.js';

// Exercise both shipped skeletons. Omit only the image decode in Node.
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1});
for(const file of ['adigun-man','adigun-man-mobile','behulah-woman','behulah-woman-mobile'])test(file+' keeps both grips on the rim through turns and restores the full figure',async()=>{
 const bytes=await fs.readFile(new URL('../public/characters/'+file+'.glb',import.meta.url));
 const gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const root=gltf.scene,actor=new T.Group();
 root.rotation.y=Math.PI;actor.add(root);actor.scale.setScalar(.85);
 const mixer=new T.AnimationMixer(root);
 mixer.clipAction(gltf.animations.find(c=>c.name==='Idle_Loop')).play();
 const car=carMesh(0xd4af37,false,true),wheel=car.getObjectByName('driver-steering');
 car.scale.setScalar(.65);car.position.set(380,.25,-71);
 const driver=driverGrip(root),originals=[];
 root.traverse(m=>{if(m.isSkinnedMesh)originals.push([m,m.geometry,m.visible]);});
 for(const cockpit of [false,true]){
  wheel.position.y=cockpit?1.72:1.91;
  wheel.scale.setScalar(cockpit&&file.endsWith('-mobile')?.68:1);
  for(let i=0;i<80;i++){
   const angle=Math.sin(i*.25)*.55;
   car.rotation.y=actor.rotation.y=i*.31;
   actor.position.set(-.52,.05,-.16).applyQuaternion(car.quaternion).add(car.position);
   applyWheelPose(car,i,angle);
   mixer.update(.08);
   const report=driver.update(wheel,cockpit);
   assert.ok(report.grips.every(g=>g.error<.005),JSON.stringify(report));
   assert.ok(Math.abs(report.turn)<=.62);
   const centre=wheel.getWorldPosition(new T.Vector3());
   for(const g of report.grips){
    const grip=new T.Vector3(...g.position);
    assert.ok(Math.abs(grip.distanceTo(centre)-wheel.scale.x*.65*.3)<.005);
   }
  }
 }
 const material=file.startsWith('behulah-')?'MI_Superhero_Female':'MI_Superhero_Male';
 const skin=originals.find(([m])=>m.material.name===material);
 assert.ok(skin[0].visible&&skin[0].geometry.index.count>0);
 assert.ok(skin[0].geometry.index.count<skin[1].index.count);
 driver.restore();
 for(const [mesh,geometry,visible] of originals){
  assert.equal(mesh.geometry,geometry);
  assert.equal(mesh.visible,visible);
 }
});
