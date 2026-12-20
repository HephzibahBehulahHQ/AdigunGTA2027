import * as THREE from 'three';
const tire=new THREE.TorusGeometry(.63,.17,4,16),rim=new THREE.TorusGeometry(.485,.025,4,16),hub=new THREE.CylinderGeometry(.12,.12,.08,8),unit=new THREE.BoxGeometry(1,1,1);
export function addVehicleWheels(parent,{rubber,chrome,animated=false,batch}){
 const rig=new THREE.Group();rig.name='adigun-running-gear';
 for(const side of [-1,1])for(const z of [-2.5,2.5]){
  const wheel=new THREE.Group(),roll=new THREE.Group();wheel.position.set(side*1.9,.8,z);wheel.userData.front=z<0;wheel.add(roll);rig.add(wheel);
  const tread=new THREE.Mesh(tire,rubber);tread.rotation.y=Math.PI/2;roll.add(tread);
  const lip=new THREE.Mesh(rim,chrome);lip.rotation.y=Math.PI/2;lip.position.x=side*.175;roll.add(lip);
  const centre=new THREE.Mesh(hub,chrome);centre.rotation.z=Math.PI/2;centre.position.x=side*.16;roll.add(centre);
  for(let i=0;i<5;i++){const angle=i*Math.PI*2/5,spoke=new THREE.Mesh(unit,chrome);spoke.position.set(side*.175,Math.sin(angle)*.25,Math.cos(angle)*.25);spoke.scale.set(.035,.065,.46);spoke.rotation.x=-angle;roll.add(spoke);}
  batch(roll);
  if(!animated){wheel.updateMatrix();for(const mesh of [...roll.children]){mesh.geometry.applyMatrix4(wheel.matrix);roll.remove(mesh);parent.add(mesh);}}
 }
 if(animated)parent.add(rig);
}
export function wheelMotion(previous,next,dt,{radius=.52,wheelbase=3.25}={}){
 const none={valid:false,distance:0,roll:0,steer:0};
 if(!previous||!next||!(dt>0)||!(radius>0)||!(wheelbase>0)||!Number.isFinite(radius)||![previous.x,previous.z,previous.heading,next.x,next.z,next.heading,dt,wheelbase].every(Number.isFinite))return none;
 const dx=next.x-previous.x,dz=next.z-previous.z,length=Math.hypot(dx,dz);
 // Imported/recovered poses are not wheel travel. This bound exceeds native movement.
 if(length>120*dt+3)return none;
 const turn=Math.atan2(Math.sin(next.heading-previous.heading),Math.cos(next.heading-previous.heading)),heading=previous.heading+turn/2,distance=-dx*Math.sin(heading)-dz*Math.cos(heading);
 const steer=Math.abs(distance)>.01?Math.max(-.55,Math.min(.55,Math.atan(wheelbase*turn/distance))):0;
 return {valid:true,distance,roll:-distance/radius,steer};
}
export function applyWheelPose(car,roll,steer){
 const rig=car.getObjectByName('adigun-running-gear');if(!rig)return;
 // Positive yaw turns left. Rotate in the tilted column's local plane.
 const column=car.getObjectByName('driver-steering');
 if(column)column.rotation.z=steer*10;
 for(const wheel of rig.children){wheel.rotation.y=wheel.userData.front?steer:0;wheel.children[0].rotation.x=roll;}
}
export function wheelPose(car){const rig=car.getObjectByName('adigun-running-gear');return rig?rig.children.map(w=>({front:w.userData.front,steer:w.rotation.y,roll:w.children[0].rotation.x})):[];}
