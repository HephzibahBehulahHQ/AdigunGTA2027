import {cabinTrim} from './cabin-trim.js';
import * as THREE from 'three';
import {energyLevel,electric} from './vehicle-energy.js';

export function instruments(s){
 const speed=Math.round(Math.abs(s.speed)*3.6);
 return {speed,gear:s.speed<-.5?'R':'D',energy:Math.ceil(energyLevel(s)),ev:electric(s)};
}

function draw(ctx,{speed,gear,energy,ev}){
 ctx.fillStyle='#061019';ctx.fillRect(0,0,768,192);
 const cyan='#6cf4f4',gold='#ffd46b';
 ctx.fillStyle=cyan;
 for(let i=0;i<36;i++){
  ctx.fillStyle=i<Math.ceil(speed/7)?(i>28?gold:cyan):'#263746';
  ctx.fillRect(18+i*20.5,12,16,12);
 }
 ctx.textAlign='center';ctx.textBaseline='middle';
 function label(text,x,y,size,color){
  ctx.fillStyle=color;ctx.font='bold '+size+'px Arial';ctx.fillText(text,x,y);
 }
 label(gear,73,109,88,gear==='R'?gold:cyan);
 label(speed,247,113,128,'#ffffff');
 label('km/h',437,123,48,cyan);
 const tint=energy<=20?gold:cyan;
 label(energy+'%',640,95,65,tint);
 ctx.fillStyle='#263746';ctx.fillRect(542,143,194,16);
 ctx.fillStyle=tint;ctx.fillRect(542,143,194*energy/100,16);
 if(ev)label('ϟ',530,92,48,tint);
}

// A slightly taller interior windscreen gives the driver a clear sight line
// on narrow screens. The exterior, road geometry and collision sizes stay fixed.
function windshield(car,active){
 for(const part of car.children){
  if(!part.isMesh)continue;
  const g=part.geometry;
  if(!g.boundingBox)g.computeBoundingBox();
  if(g.boundingBox.max.y<2.2)continue;
  if(active&&!part.userData.exterior){
   const interior=g.clone(),v=interior.attributes.position;
   for(let i=0;i<v.count;i++){
    const y=v.getY(i);
    if(y>1.92)v.setY(i,y+Math.min(1,(y-1.92)/.43)*.28);
   }
   interior.computeBoundingBox();interior.computeBoundingSphere();
   part.userData.exterior=g;part.userData.interior=interior;
  }
  if(part.userData.exterior)part.geometry=active?part.userData.interior:part.userData.exterior;
 }
}

// One in-world display per renderer, independent of garage mesh swaps.
export function createCockpit(scene,camera){
 let display,ctx,last,dash,trim;
 const eye=new THREE.Vector3();
 function update(car,s,active){
  if(!active&&!display?.visible)return;
  if(!display){
   const canvas=document.createElement('canvas');canvas.width=768;canvas.height=192;
   ctx=canvas.getContext('2d');
   const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
   display=new THREE.Mesh(new THREE.PlaneGeometry(.76,.19),new THREE.MeshBasicMaterial({map,toneMapped:false}));
   // A recessed charcoal fascia and brushed trim below the windscreen.
   dash=new THREE.Group();
   function strip(y,z,h,d,color){
    const piece=new THREE.Mesh(new THREE.BoxGeometry(3.12,h,d),new THREE.MeshStandardMaterial({color}));
    piece.position.set(0,y,z);dash.add(piece);
   }
   strip(1.45,-1.33,.90,.76,0x191f28);
   strip(1.71,-.94,.014,.025,0x89969f);
   strip(1.68,-.94,.022,.025,0x070b12);
   trim=cabinTrim(dash);
   scene.add(dash);
   display.name='driver-instruments';scene.add(display);
  }
  display.visible=dash.visible=active;
  camera.near=active?.015:.1;
  const wheel=car.getObjectByName('driver-steering');
  wheel.position.y=active?1.72:1.91;
  wheel.scale.setScalar(active&&camera.aspect<.8?.68:1);
  if(wheel.visible===active)windshield(car,active);
  wheel.visible=!active;
  if(!active){camera.fov=58;camera.updateProjectionMatrix();return;}
  trim(wheel);
  dash.position.copy(car.position);dash.scale.copy(car.scale);dash.quaternion.copy(car.quaternion);
  const fov=camera.aspect<.8?82:74;
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
  eye.set(-.8,2.27,.12).applyQuaternion(car.quaternion).multiplyScalar(car.scale.x).add(car.position);
  camera.position.copy(eye);
  camera.quaternion.copy(car.quaternion);
  camera.rotateX(-.135);
  display.position.set(-.8,2.038,-1.08).applyQuaternion(car.quaternion).multiplyScalar(car.scale.x).add(car.position);
  const width=Math.min(.62,camera.aspect*1.28);
  display.scale.copy(car.scale).multiplyScalar(width/.76);display.quaternion.copy(car.quaternion);display.rotateX(-.32);
  const next=instruments(s);
  if(!last||Object.keys(next).some(k=>last[k]!==next[k])){
   draw(ctx,next);display.material.map.needsUpdate=true;last=next;
  }
 }
 return {update,reading:()=>display?.visible?last:null};
}
