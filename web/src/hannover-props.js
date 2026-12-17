// Original crew/toolbox models. Positions come from public OSM walkway contacts.
import * as THREE from 'three';
import {actionPoint} from './hannover-points.js';
export function createHannoverProps(scene){
 const root=new THREE.Group(),geometries=new Set(),materials=new Set();root.name='Hannover fictional crew';scene.add(root);
 function material(color){const m=new THREE.MeshStandardMaterial({color,roughness:.7});materials.add(m);return m;}
 const gold=material(0xe4b744),dark=material(0x263344),skin=material(0x89563c),cyan=material(0x25c5d5),purple=material(0x9265cc);
 function box(parent,size,pos,mat){const g=new THREE.BoxGeometry(...size);geometries.add(g);const mesh=new THREE.Mesh(g,mat);mesh.position.set(...pos);mesh.castShadow=true;parent.add(mesh);return mesh;}
 const toolbox=new THREE.Group();toolbox.name='Crew toolbox';root.add(toolbox);box(toolbox,[.65,.32,.32],[0,.16,0],gold);box(toolbox,[.26,.08,.08],[0,.36,0],dark);for(const x of [-.22,.22])box(toolbox,[.045,.34,.34],[x,.16,0],dark);
 const crew=[];for(const [id,name,coat] of [['friederiken','Hephzibah',cyan],['ufer','Oluwole',purple]]){const person=new THREE.Group(),p=actionPoint(id);person.name=name;person.position.set(p.x,0,p.z);root.add(person);box(person,[.46,.65,.25],[0,1.08,0],coat);box(person,[.28,.32,.28],[0,1.58,0],skin);for(const x of [-.14,.14])box(person,[.17,.65,.2],[x,.37,0],dark);const arms=[-.31,.31].map(x=>box(person,[.13,.58,.16],[x,1.05,0],coat));crew.push({person,arms});}
 let elapsed=0,disposed=false;
 return {update(s,dt=0){if(disposed)return;elapsed+=Math.max(0,Number.isFinite(dt)?dt:0);for(const {person,arms} of crew){person.rotation.y=Math.atan2(s.x-person.position.x,s.z-person.position.z);arms[1].rotation.x=Math.sin(elapsed*1.6)*.08;}
 const e=s.expedition;toolbox.visible=e.phase!=='failed';if(e.hasToolkit){const heading=s.inCar?s.carHeading:s.heading;const x=s.inCar?s.carX:s.x,z=s.inCar?s.carZ:s.z;toolbox.position.set(x+Math.cos(heading)*.48,s.inCar?.85:.57,z-Math.sin(heading)*.48);toolbox.rotation.y=heading;}
 else{const p=actionPoint(e.visited.includes('friederiken')?'friederiken':'schiffgraben');toolbox.position.set(p.x+.7,0,p.z);toolbox.rotation.y=.3;}},stats(){return {crewContacts:crew.length,toolboxVisible:toolbox.visible,disposed};},dispose(){if(disposed)return;disposed=true;scene.remove(root);for(const g of geometries)g.dispose();for(const m of materials)m.dispose();}};
}
