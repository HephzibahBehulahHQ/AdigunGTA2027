import * as THREE from 'three';
import {BEACONS,STOPS} from './potsdam-mission.js';

export function gateLights(scene,camera){
 const lamps=BEACONS.map(b=>{
  const group=new THREE.Group();
  group.position.set(b.x,0,b.z);
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.13,.25,1.35,12),new THREE.MeshStandardMaterial({color:0x233349}));
  post.position.y=.69;group.add(post);
  const glow=new THREE.MeshBasicMaterial({color:0xffbc53});
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.48,12),glow);
  cap.position.y=1.6;group.add(cap);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.45,.045,6,36),glow);
  ring.rotation.x=Math.PI/2;ring.position.y=.16;group.add(ring);
  const rods=[],dialFace=new THREE.Group();
  dialFace.position.y=2.1;group.add(dialFace);
  const rack=new THREE.Mesh(new THREE.BoxGeometry(1.14,.42,.09),post.material);
  dialFace.add(rack);
  for(let n=0;n<4;n++){
   const rod=new THREE.Mesh(new THREE.BoxGeometry(.14,.08,.05),new THREE.MeshBasicMaterial());
   rod.position.set((n-1.5)*.24,0,.07);dialFace.add(rod);rods.push(rod);
  }
  scene.add(group);
  return {group,glow,rods,dialFace};
 });
 return s=>{
  const e=s.expedition;
  lamps.forEach(({group,glow,rods,dialFace},i)=>{
   const lit=e.lit.includes(STOPS[i]),current=e.active&&i===e.stage;
   group.visible=lit||current;
   if(!group.visible)return;
   glow.color.setHex(lit?0x46ffbf:0xffbc53);
   dialFace.lookAt(camera.position);
   const dial=BEACONS[i];
   rods.forEach((rod,n)=>{
    rod.material.color.setHex(n<dial.pulse?(lit?0x46ffbf:0xffbc53):0x304050);
    rod.scale.y=lit?2:n>=dial.pulse?1:2.5+Math.sin((s.elapsed*.65+(dial.offset+n)/4)*Math.PI*2);
   });
  });
 };
}
