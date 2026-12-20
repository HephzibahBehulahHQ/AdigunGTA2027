import * as THREE from 'three';
import {trafficWheelTemplate} from './world.js';

// The traffic simulation records actual lane travel. Junction snaps and
// population recycling must not spin the wheels by the relocation distance.
export function createTrafficWheels(scene,traffic){
 const template=trafficWheelTemplate();
 const batches=template.children.map(part=>{
  const batch=new THREE.InstancedMesh(part.geometry,part.material,traffic.length*4);
  batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  batch.frustumCulled=false; // visibility follows the corresponding car body
  batch.count=0;
  scene.add(batch);
  return batch;
 });
 const local=new THREE.Object3D(),world=new THREE.Matrix4();
 const poses=traffic.map(()=>({yaw:0,roll:0,heading:null,distance:0}));
 function update(dt){
  let index=0;
  for(const [i,{actor,mesh}] of traffic.entries()){
   const pose=poses[i];
   if(!mesh.visible){pose.heading=null;continue;}
   if(pose.heading===null||actor.distance<pose.distance){
    pose.yaw=0;
   }else if(dt>0){
    const delta=actor.heading-pose.heading;
    const turn=Math.atan2(Math.sin(delta),Math.cos(delta));
    const travel=actor.distance-pose.distance;
    if(travel>0&&Math.abs(turn)>.001){
     pose.yaw=THREE.MathUtils.clamp(Math.atan(3*turn/travel),-.55,.55);
    }else pose.yaw*=Math.exp(-dt*7);
   }
   pose.heading=actor.heading;
   pose.distance=actor.distance;
   pose.roll=(-actor.distance/(.8*mesh.scale.x))%(2*Math.PI);
   mesh.updateMatrix();
   for(const side of [-1,1])for(const z of [-2.5,2.5]){
    local.position.set(side*1.9,.8,z);
    local.rotation.set(side*pose.roll,(side<0?Math.PI:0)+(z<0?pose.yaw:0),0,'YXZ');
    local.updateMatrix();
    world.multiplyMatrices(mesh.matrix,local.matrix);
    for(const batch of batches)batch.setMatrixAt(index,world);
    index++;
   }
  }
  for(const batch of batches){batch.count=index;batch.instanceMatrix.needsUpdate=true;}
 }
 function stats(){
  return {batches:batches.length,wheels:batches[0].count,
   samples:poses.flatMap((p,id)=>p.heading===null?[]:[{id,roll:p.roll,distance:p.distance,yaw:p.yaw}])};
 }
 return {update,stats};
}
