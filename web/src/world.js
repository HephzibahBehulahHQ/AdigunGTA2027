import {addVehicleWheels} from './vehicle-wheels.js';
import {addOriginalCarShell} from './car-shell.js';
import {addEnergyMarker} from './energy-marker.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
function batch(parent){
 const groups=new Map();parent.updateMatrixWorld(true);
 for(const m of [...parent.children]){if(!m.isMesh||m.isInstancedMesh||m.material.map)continue;const a=m.material;const key=[a.color?.getHex(),a.emissive?.getHex(),a.emissiveIntensity,a.roughness,a.metalness,a.opacity,a.type].join('/');if(!groups.has(key))groups.set(key,{material:a,geometries:[]});const geo=m.geometry.clone();m.updateMatrix();geo.applyMatrix4(m.matrix);groups.get(key).geometries.push(geo);parent.remove(m);}
 for(const {material,geometries} of groups.values()){const mesh=new THREE.Mesh(mergeGeometries(geometries,false),material);parent.add(mesh);geometries.forEach(g=>g.dispose());}
}
import { GRID, CARS, random, nearestGrid } from './simulation.js';
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.72,...extra});
const unit=new THREE.BoxGeometry(1,1,1);
function box(parent,x,y,z,w,h,d,material){const m=new THREE.Mesh(unit,material);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;}
export function trafficWheelTemplate(){
 const g=new THREE.Group();
 addVehicleWheels(g,{rubber:mat(0x11151c),chrome:mat(0xabb7bf,{metalness:.55,roughness:.3}),animated:true,batch});
 return g.children[0].children.find(w=>w.position.x>0).children[0];
}
export function carMesh(color=0xd4af37,police=false,animated=false,{sharedWheels=false}={}){
 const g=new THREE.Group(),paint=mat(color,{metalness:.62,roughness:.27}),glass=mat(0x718b98,{metalness:.1,roughness:.1,transparent:true,opacity:.22,depthWrite:false}),rubber=mat(0x11151c),chrome=mat(0xabb7bf,{metalness:.55,roughness:.3});
 addOriginalCarShell(g,{paint,glass,rubber,chrome});
 box(g,0,1.42,3.4,3.5,.15,.65,rubber);box(g,0,.7,-3.9,3.5,.36,.15,rubber);
 if(!sharedWheels)addVehicleWheels(g,{rubber,chrome,animated,batch});
 const front=mat(0xffe6ba,{emissive:0xffe6ba,emissiveIntensity:2}),rear=mat(0xff3048,{emissive:0xff1232,emissiveIntensity:1.8});
 for(const x of [-1.25,1.25]){box(g,x,1.2,-3.96,.85,.25,.07,front);box(g,x,1.25,3.94,.85,.2,.08,rear);}
 // Original left-hand-drive interior, contained inside the existing collision envelope.
 const interior=new THREE.Group();interior.name='vehicle-interior';g.add(interior);
 for(const x of [-.8,.8]){box(interior,x,1.53,.2,.85,.18,1.1,rubber);box(interior,x,1.88,.65,.85,.78,.18,rubber);}
 box(interior,0,1.75,-1.35,3.05,.32,.45,rubber);
 const steering=new THREE.Mesh(new THREE.TorusGeometry(.3,.045,6,16),rubber);steering.name='steering-wheel';steering.position.set(-.8,1.95,-.85);steering.rotation.x=-.45;
 if(animated){
  // Batch rim, hub and spokes separately from the fixed dashboard.
  const pivot=new THREE.Group();pivot.name='driver-steering';
  pivot.position.copy(steering.position);pivot.rotation.x=steering.rotation.x;
  steering.position.set(0,0,0);steering.rotation.x=0;
  const leather=mat(0x424952,{roughness:.5});
  steering.material=leather;pivot.add(steering);
  box(pivot,0,0,.01,.19,.15,.09,leather);
  box(pivot,0,0,0,.59,.045,.045,leather);
  box(pivot,0,-.15,0,.055,.3,.045,leather);
  batch(pivot);interior.add(pivot);
 }else interior.add(steering);
 box(interior,0,1.48,.5,.3,.2,1.2,animated?rubber:paint);

 if(police){box(g,0,2.65,.3,2.5,.25,.6,mat(0x172236));g.userData.red=box(g,-.7,2.85,.3,1,.2,.6,mat(0xf53f52,{emissive:0xf53f52,emissiveIntensity:2}));g.userData.blue=box(g,.7,2.85,.3,1,.2,.6,mat(0x3e81ff,{emissive:0x3e81ff,emissiveIntensity:2}));}
 batch(interior);const signals=police?[g.userData.red,g.userData.blue]:[];for(const light of signals)g.remove(light);batch(g);for(const light of signals)g.add(light);return g;
}
function sign(parent,text,x,y,z,color='#d4af37',width=22){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const c=canvas.getContext('2d');c.fillStyle='#0b1220';c.fillRect(0,0,512,128);c.fillStyle=color;c.font='bold 54px Arial';c.textAlign='center';c.fillText(text,256,84);const tx=new THREE.CanvasTexture(canvas);tx.colorSpace=THREE.SRGBColorSpace;const p=new THREE.Mesh(new THREE.PlaneGeometry(width,width/4),new THREE.MeshBasicMaterial({map:tx}));p.position.set(x,y,z);parent.add(p);return p;}
export function createWorld(canvas){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x657488);scene.fog=new THREE.FogExp2(0x657488,.0026);
 const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,1600);
 scene.add(new THREE.HemisphereLight(0xb3d4ff,0x42343b,2.6));const sun=new THREE.DirectionalLight(0xffc595,3.2);sun.position.set(-180,260,-150);scene.add(sun);
 const ground=mat(0x3d4b44),road=mat(0x293540),pavement=mat(0x8c938f),yellow=mat(0xc9a959),dark=mat(0x1b2b36),green=mat(0x467456),gold=mat(0xd4af37,{metalness:.6,roughness:.4});
 box(scene,0,-1.5,0,540,2,540,ground);
 box(scene,405,-3,0,265,.6,1100,mat(0x20556a,{metalness:.5,roughness:.24}));
 for(let z=-510;z<510;z+=26){box(scene,410,-2.5,z,260,.05,.3,mat(0x62969c,{transparent:true,opacity:.25}));}
 for(const v of GRID){box(scene,v,-.15,0,19,.3,505,road);box(scene,0,-.15,v,505,.3,19,road);for(const q of [-1,1]){box(scene,v+q*11,.15,0,2,.4,505,pavement);box(scene,0,.15,v+q*11,505,.4,2,pavement);}}
 const markings=[];
 for(const a of GRID)for(let b=-246;b<246;b+=10)if(Math.abs(b-nearestGrid(b))>14){markings.push([a,.06,b,.18,.04,4]);markings.push([b,.06,a,4,.04,.18]);}
 const stripe=new THREE.InstancedMesh(unit,yellow,markings.length);const helper=new THREE.Object3D();markings.forEach(([x,y,z,w,h,d],i)=>{helper.position.set(x,y,z);helper.scale.set(w,h,d);helper.updateMatrix();stripe.setMatrixAt(i,helper.matrix);});scene.add(stripe);
 for(const x of GRID)for(const z of GRID){for(let n=-6;n<=6;n+=3){box(scene,x+n,.08,z+14,1.1,.07,4,mat(0xd4d7cf));box(scene,x+14,.08,z+n,4,.07,1.1,mat(0xd4d7cf));}}
 const rand=random(2027),colliders=[],windows=[],buildings=[];
 const buildingMats=[0x4c6069,0x63767b,0x566373,0x8a8880,0x384b5a,0x7d7773].map(c=>mat(c,{metalness:.18,roughness:.65}));
 for(let ix=0;ix<6;ix++)for(let iz=0;iz<6;iz++){
  const cx=(GRID[ix]+GRID[ix+1])/2,cz=(GRID[iz]+GRID[iz+1])/2;
  if((ix===3&&iz===4)||(ix===4&&iz===3)){box(scene,cx,.1,cz,46,.3,46,green);for(let n=0;n<10;n++){const x=cx+(rand()-.5)*37,z=cz+(rand()-.5)*37;box(scene,x,2,z,.6,4,.6,mat(0x634f3f));const tree=new THREE.Mesh(new THREE.IcosahedronGeometry(3+rand()*1.5,1),mat(0x3b6753));tree.position.set(x,5,z);scene.add(tree);}box(scene,cx,.4,cz,4,.5,46,pavement);continue;}
  for(const dx of [-13,13])for(const dz of [-13,13]){
   const x=cx+dx,z=cz+dz,w=16+rand()*5,d=16+rand()*5,h=9+rand()*45+(iz<2?rand()*24:0);
   box(scene,x,h/2,z,w,h,d,buildingMats[Math.floor(rand()*buildingMats.length)]);box(scene,x,h+.5,z,w+1,1,d+1,dark);box(scene,x,h+1.5,z,4,2,6,mat(0x93a0a0));
   colliders.push({x,z,w,d});buildings.push({x,z,w,d,h});
   for(let yy=4;yy<h-2;yy+=4)for(let xx=-w/2+2;xx<w/2-1;xx+=3.8)if(rand()>.16){for(const side of [-1,1])windows.push({x:x+xx,y:yy,z:z+side*(d/2+.03),w:1.6,h:1.65,d:.06});}
   for(let yy=4;yy<h-2;yy+=4)for(let zz=-d/2+2;zz<d/2-1;zz+=4.5)if(rand()>.3)for(const side of [-1,1])windows.push({x:x+side*(w/2+.03),y:yy,z:z+zz,w:.06,h:1.65,d:1.7});
  }
 }
 const windowMat=mat(0xc9c5a1,{emissive:0xe9b86b,emissiveIntensity:.3,metalness:.3,roughness:.3}),win=new THREE.InstancedMesh(unit,windowMat,windows.length);
 windows.forEach((v,i)=>{helper.position.set(v.x,v.y,v.z);helper.scale.set(v.w,v.h,v.d);helper.updateMatrix();win.setMatrixAt(i,helper.matrix);win.setColorAt(i,new THREE.Color(i%5===0?0x8ddbe5:i%3===0?0xffd798:0x71878d));});scene.add(win);
 // Waterfront promenade, cargo port and original skyline.
 box(scene,263,0,0,18,1,510,pavement);for(let z=-240;z<245;z+=16){box(scene,269,1.4,z,.3,2.8,.3,dark);box(scene,269,2,z,.2,.2,16,dark);}
 for(let i=0;i<5;i++){box(scene,295,.2,-160+i*28,62,1,12,mat(0x85867c));box(scene,281,13,-160+i*28,2,26,2,gold);box(scene,302,26,-160+i*28,45,2,2,gold);box(scene,322,20,-160+i*28,.2,12,.2,dark);}
 const containers=[mat(0x9e593c),mat(0x346378),mat(0x688266)];for(let i=0;i<12;i++)box(scene,239,2.5,-198+i*13,12,5,7,containers[i%3]);
 for(let i=0;i<15;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(50+rand()*50,70+rand()*100,5),mat(0x586776));m.position.set(-520+i*75,15,-460-rand()*80);scene.add(m);}
 // Garage and headquarters signs face the approach roads.
 sign(scene,'ADIGUN MOTOR WORKS',34,11,101,'#22d3ee',31);sign(scene,'BEHULAH / 2027',-36,48,-98,'#d4af37',26);sign(scene,'THE GOLD RESERVE',104,15,29,'#d4af37',30);
 for(const x of [-216,-72,72,216])for(const z of [-216,-72,72,216]){box(scene,x+12,5,z+12,.35,10,.35,dark);box(scene,x+10,10,z+12,4,.3,.5,gold);box(scene,x+8.5,9.7,z+12,1.5,.25,1,mat(0xffe3ab,{emissive:0xffd09a,emissiveIntensity:2}));}
 batch(scene);
 addEnergyMarker(scene,[0,112]);const player=carMesh(CARS[0].color);scene.add(player);
 const person=new THREE.Group();box(person,0,1.1,0,.9,1.4,.6,mat(0xd4af37));const head=new THREE.Mesh(new THREE.SphereGeometry(.35,10,8),mat(0x825a42));head.position.y=2.15;person.add(head);for(const x of [-.24,.24])box(person,x,.35,0,.25,.7,.3,dark);scene.add(person);
 const traffic=[];for(let i=0;i<32;i++){const g=carMesh([0xbdc7cb,0x864d46,0x2d6878,0x49637a,0xc0ad85][i%5]);scene.add(g);traffic.push({mesh:g,lane:GRID[i%7],offset:rand()*460-230,vertical:i%2===0,dir:i%4<2?1:-1,speed:9+rand()*7});}
 const pedestrians=[];for(let i=0;i<32;i++){const g=person.clone();const x=GRID[i%7]+13,z=rand()*460-230;g.position.set(x,0,z);scene.add(g);pedestrians.push({mesh:g,x,z,dir:i%2?1:-1});}
 const cops=[],rivals=[];
 const ring=new THREE.Mesh(new THREE.TorusGeometry(8,.18,8,64),new THREE.MeshBasicMaterial({color:0xd4af37}));ring.rotation.x=Math.PI/2;scene.add(ring);
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,35,8),new THREE.MeshBasicMaterial({color:0xd4af37,transparent:true,opacity:.45}));scene.add(beam);
 const beacon=new THREE.Mesh(new THREE.OctahedronGeometry(1.8),new THREE.MeshBasicMaterial({color:0xffde85}));scene.add(beacon);
 const destinationLight=new THREE.Mesh(new THREE.CylinderGeometry(8,8,1,32,1,true),new THREE.MeshBasicMaterial({color:0xd4af37,transparent:true,opacity:.17,side:THREE.DoubleSide}));scene.add(destinationLight);
 const rainGeo=new THREE.BufferGeometry(),rainArray=new Float32Array(900);for(let i=0;i<900;i++)rainArray[i]=(rand()-.5)*120;rainGeo.setAttribute('position',new THREE.BufferAttribute(rainArray,3));const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xb8cfe1,size:.17,transparent:true,opacity:.65}));scene.add(rain);
 let selectedCar=-1,lastTime=0,mode='chase';
 function resize(quality='auto'){
  if(quality==='4k'){renderer.setPixelRatio(1);renderer.setSize(3840,2160,false);camera.aspect=3840/2160;}
  else{renderer.setPixelRatio(quality==='low'?1:Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;}
  camera.updateProjectionMatrix();
 }
 function update(s,dt,attract=false){
  if(selectedCar!==s.car){scene.remove(player);const fresh=carMesh(CARS[s.car].color);while(player.children.length){const c=player.children[0];player.remove(c);}while(fresh.children.length)player.add(fresh.children[0]);scene.add(player);selectedCar=s.car;}
  player.position.set(s.inCar?s.x:s.carX,0,s.inCar?s.z:s.carZ);player.rotation.y=s.inCar?s.heading:s.carHeading;person.visible=!s.inCar;person.position.set(s.x,0,s.z);person.rotation.y=s.heading;
  for(const t of traffic){t.offset+=t.speed*dt*t.dir;if(Math.abs(t.offset)>245)t.offset=-Math.sign(t.offset)*244;const pos=t.vertical?{x:t.lane+4*t.dir,z:t.offset}:{x:t.offset,z:t.lane-4*t.dir};t.mesh.position.set(pos.x,0,pos.z);t.mesh.rotation.y=t.vertical?(t.dir>0?Math.PI:0):(t.dir>0?-Math.PI/2:Math.PI/2);}
  for(const p of pedestrians){p.z+=dt*p.dir*1.6;if(Math.abs(p.z)>245)p.dir*=-1;p.mesh.position.set(p.x,0,p.z);}
  for(let i=0;i<s.police.length;i++){if(!cops[i]){cops[i]=carMesh(0xf8fafc,true);scene.add(cops[i]);}cops[i].visible=true;cops[i].position.set(s.police[i].x,0,s.police[i].z);cops[i].rotation.y=s.police[i].heading;cops[i].userData.red.visible=Math.sin(s.elapsed*12)>0;cops[i].userData.blue.visible=!cops[i].userData.red.visible;}
  for(let i=s.police.length;i<cops.length;i++)cops[i].visible=false;
  for(let i=0;i<s.rivals.length;i++){if(!rivals[i]){rivals[i]=carMesh([0xd95654,0x9f87d5,0x3ba9a5][i]);scene.add(rivals[i]);}rivals[i].visible=true;rivals[i].position.set(s.rivals[i].x,0,s.rivals[i].z);rivals[i].rotation.y=s.rivals[i].heading||0;}for(let i=s.rivals.length;i<rivals.length;i++)rivals[i].visible=false;
  const target=s.mission?.points[s.mission.index]||{x:0,z:72};const visible=!s.mission||s.mission.phase==='route';
  for(const m of [ring,beam,beacon,destinationLight])m.visible=visible;
  ring.position.set(target.x,.3,target.z);ring.rotation.z=s.elapsed*.3;beam.position.set(target.x,18,target.z);beacon.position.set(target.x,13+Math.sin(s.elapsed*2),target.z);beacon.rotation.y=s.elapsed;destinationLight.position.set(target.x,1,target.z);
  const night=s.clock>19.5||s.clock<6;windowMat.emissiveIntensity=night?1.1:.25;sun.intensity=night?.5:3.2;renderer.toneMappingExposure=night?1.05:1.35;
  const fog=night?0x14273b:s.weather==='rain'?0x566b7a:0x657488;scene.fog.color.setHex(fog);scene.background.setHex(fog);
  rain.visible=s.weather==='rain';if(rain.visible){rain.position.set(s.x,25,s.z);const a=rainGeo.attributes.position;for(let i=1;i<900;i+=3){a.array[i]-=dt*32;if(a.array[i]<-25)a.array[i]=45;}a.needsUpdate=true;}
  const targetCamera=new THREE.Vector3();
  if(attract){const t=lastTime*.025;targetCamera.set(Math.sin(t)*115+20,97,Math.cos(t)*100+145);camera.position.lerp(targetCamera,.025);camera.lookAt(12,5,35);}
  else if(mode==='top'){targetCamera.set(s.x+12,95,s.z+35);camera.position.lerp(targetCamera,1-Math.exp(-dt*5));camera.lookAt(s.x,0,s.z-5);}
  else{const back=s.inCar?34:17,up=s.inCar?25:13;targetCamera.set(s.x+Math.sin(s.heading)*back+10,up,s.z+Math.cos(s.heading)*back);camera.position.lerp(targetCamera,1-Math.exp(-dt*5));camera.lookAt(s.x,1,s.z-3);}
  lastTime+=dt;renderer.render(scene,camera);
 }
 camera.position.set(105,100,215);camera.lookAt(0,0,20);
 return {renderer,scene,camera,colliders,traffic,update,resize,setCamera(v){mode=v;},stats(){const v=new THREE.Vector2();renderer.getDrawingBufferSize(v);return {renderer:'Three.js WebGLRenderer',width:v.x,height:v.y,buildings:buildings.length,traffic:traffic.length,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles};}};
}
