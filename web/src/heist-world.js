import * as THREE from 'three';
import {createCharacterSystem} from './characters.js';
import {BUILDINGS,TRUCK,STASH,CARGO} from './heist-game.js';
// Original geometry, fictional depot. No map/photo or borrowed game assets.
export function createHeistWorld(canvas,onCharacterError=()=>{}){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0x10202b);const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x263e48,100,230);const camera=new THREE.PerspectiveCamera(48,1,.1,350);scene.add(new THREE.HemisphereLight(0xc8e5f5,0x243627,2.4));const sun=new THREE.DirectionalLight(0xffdaa1,3);sun.position.set(-30,70,-40);scene.add(sun);
 const mats=new Map();const mat=c=>{if(!mats.has(c))mats.set(c,new THREE.MeshLambertMaterial({color:c}));return mats.get(c);};
 function box(parent,x,y,z,w,h,d,color){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));o.position.set(x,y,z);parent.add(o);return o;}
 box(scene,0,-.3,-24,120,.5,190,0x46534c);box(scene,0,-.02,-24,19,.15,180,0x29343b);box(scene,0,-.02,13,113,.16,17,0x29343b);for(let z=-107;z<60;z+=8)box(scene,0,.08,z,.15,.02,3,0xddd4b3);
 for(const [i,b] of BUILDINGS.entries()){const h=10+i%3*3;box(scene,b.x,h/2,b.z,b.w,h,b.d,[0x7d817c,0x777e85,0x98785d][i%3]);box(scene,b.x,h+.2,b.z,b.w+1,.5,b.d+1,0x344452);for(let z=b.z-b.d/2+3;z<b.z+b.d/2-2;z+=5){box(scene,b.x+(b.x<0?b.w/2+.03:-b.w/2-.03),5,z,.08,2,2.5,0x8db7c7);}const side=b.x<0?1:-1;box(scene,b.x+side*(b.w/2+.1),2.3,b.z, .16,4.6,6,0x344653);}
 // Depot boundary, lights and cargo stacks remain outside the drive corridor.
 for(let z=-108;z<=60;z+=12)for(const x of [-55,55]){box(scene,x,2,z,.2,4,.2,0xa0a8a6);box(scene,x,4,z,4,.15,.3,0x9ca7a9);}for(const x of [-57,57])box(scene,x,1.9,-24,.15,3.8,180,0x6a7777);
 for(let i=0;i<8;i++){const x=i%2?-44:44,z=-102+i*19;box(scene,x,1.3,z,7,2.6,4,[0x805241,0x3c6667,0x9a854a][i%3]);for(let k=-2;k<3;k++)box(scene,x+k*1.1,1.3,z+2.03,.12,2.5,.05,0x28383d);}
 function wheels(g,zs,width){for(const z of zs)for(const x of [-width,width]){const tire=new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,.42,12),mat(0x111b22));tire.rotation.z=Math.PI/2;tire.position.set(x,.65,z);g.add(tire);box(g,x*1.02,.65,z,.45,.5,.5,0xa4a8a6);}}
 const truck=new THREE.Group();truck.position.set(TRUCK.x,0,TRUCK.z);scene.add(truck);box(truck,0,1.65,-2.5,3.7,2.8,2.7,0x334856);box(truck,0,1.9,.65,3.8,3.5,5.4,0x7f9399);box(truck,0,2.15,-3.9,3.1,1.1,.08,0x162f40);box(truck,0,.65,0,3.7,.45,8,0x172b33);wheels(truck,[-2.8,2.5],1.9);const door=new THREE.Group();door.position.set(-1.85,0,3.45);box(door,1.85,1.95,0,3.6,3.2,.18,0x516a76);box(door,2,1.9,.15,.2,.6,.15,0xd4b544);truck.add(door);
 const cases=new THREE.Group();for(let i=0;i<3;i++)box(cases,(i-1)*.8,1,1.8,.7,1,.9,0xc3a03d);truck.add(cases);
 const car=new THREE.Group();scene.add(car);box(car,0,.85,0,2.2,.8,4.4,0xd1ad39);box(car,0,1.5,-.15,1.9,.8,2.2,0x9a8b4e);box(car,0,1.62,-1.28,1.7,.55,.09,0x1c3e53);box(car,0,1.6,.98,1.7,.5,.08,0x1c3e53);wheels(car,[-1.4,1.4],1.12);for(const x of [-.8,.8]){box(car,x,.9,-2.23,.4,.25,.1,0xffe6a3);box(car,x,.9,2.23,.4,.25,.1,0xb32f2b);}
 function lowPerson(color){const g=new THREE.Group();box(g,0,1.15,0,.65,.8,.42,color);box(g,0,1.85,0,.42,.45,.42,0x8f6048);const legs=[box(g,-.18,.4,0,.23,.8,.27,0x182833),box(g,.18,.4,0,.23,.8,.27,0x182833)];for(const x of [-.45,.45])box(g,x,1.1,0,.18,.8,.22,color);g.userData.limbs=legs;return g;}
 const characters=createCharacterSystem(lowPerson,onCharacterError),compact=matchMedia('(pointer:coarse)').matches;
 const player={g:characters.create(0x4d929c,'Isaac',0)},guards=[{g:characters.create(0x313e6d,'depot guard',0)},{g:characters.create(0x313e6d,'depot guard',1)}];scene.add(player.g,...guards.map(g=>g.g));
 const loot=box(player.g,0,1,.4,.65,.5,.3,0xd5b448);
 function ring(x,z,color,r){const mesh=new THREE.Mesh(new THREE.TorusGeometry(r,.12,8,40),mat(color));mesh.rotation.x=Math.PI/2;mesh.position.set(x,.2,z);scene.add(mesh);return mesh;}
 const cargoRing=ring(CARGO.x,CARGO.z,0xe5bd48,2.8),stashRing=ring(STASH.x,STASH.z,0x44c999,4.5);box(scene,STASH.x,1.1,STASH.z,2,2.2,1.5,0x2a6054); // Stash scenery is decorative; endpoint remains reachable from either side.
 const beacon=new THREE.Mesh(new THREE.ConeGeometry(1,2.4,4),mat(0x45e6a2));beacon.position.set(STASH.x,8,STASH.z);scene.add(beacon);
 const target=new THREE.Vector3();let previous={x:0,z:18},motion=0;
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}resize();
 function render(s,dt=0){car.position.set(s.car.x,0,s.car.z);car.rotation.y=s.car.angle;player.g.position.set(s.x,0,s.z);player.g.visible=!s.inCar;loot.visible=s.loot;door.rotation.y=s.opened?-Math.PI*.65:0;cases.visible=!s.loot;cargoRing.visible=!s.loot;stashRing.visible=s.loot;beacon.visible=s.loot;
 const speed=dt?Math.hypot(s.x-previous.x,s.z-previous.z)/dt:0;if(speed>.1){player.g.rotation.y=Math.atan2(s.x-previous.x,s.z-previous.z);motion+=dt*10;}characters.animate(player.g,{near:!s.inCar,dt,speed,phase:motion,mode:s.phase==='sealed'&&s.tool>0?'interact':'idle'});previous={x:s.x,z:s.z};const nearestGuard=s.guards[0]&&Math.hypot(s.guards[0].x-s.x,s.guards[0].z-s.z)<Math.hypot(s.guards[1].x-s.x,s.guards[1].z-s.z)?0:1;for(let i=0;i<2;i++){const g=guards[i],p=s.guards[i],d=Math.hypot(p.x-s.x,p.z-s.z);g.g.position.set(p.x,0,p.z);g.g.rotation.y=Math.atan2(s.x-p.x,s.z-p.z);characters.animate(g.g,{near:d<28&&(!compact||i===nearestGuard),dt,speed:s.alarm?5.7:0,phase:s.elapsed*8});}
 target.set(s.x,0,s.z);const portrait=camera.aspect<.8;camera.position.set(s.x+(portrait?15:23),portrait?39:33,s.z+(portrait?33:29));camera.lookAt(target);renderer.render(scene,camera);}
 function dispose(){scene.traverse(o=>o.geometry?.dispose());for(const m of mats.values())m.dispose();renderer.dispose();}
 return {render,resize,dispose,stats:()=>({drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,originalGeometry:true,characters:characters.stats()})};
}
