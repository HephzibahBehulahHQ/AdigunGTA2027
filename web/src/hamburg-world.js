import {createEmergencyDisplay} from './emergency-display.js';
import {createRidePassenger} from './ride-passenger.js';
import {createTrafficWheels} from './traffic-wheels.js';
import {createRearView} from './rear-view.js';
import {createCockpit} from './cockpit.js';
import {applyWheelPose,wheelMotion,wheelPose} from './vehicle-wheels.js';
import {createCharacterSystem,detailedPedestrians} from './characters.js';
import {addEnergyMarker} from './energy-marker.js';
import {harborDestination} from './harbor-mission.js';
import {createCityLife,signalColor} from './city-life.js';
import {streetMaterials,frontCounts,prepareFront} from './street-front.js';
import {facadeGeometry} from './facades.js';
import {LANDMARKS,explorationTarget} from './landmarks.js';
import {createRoadSurfaces} from './road-surfaces.js';
import {driverGrip} from './driver-grip.js';
import {activeTrace,createRoadArrows} from './road-arrows.js';
import {streetShadows} from './street-shadows.js';
import {streetRibbons} from './street-ribbons.js';
import {createTreeClearance} from './tree-clearance.js';
import {leafTexture} from './tree-crown.js';
import {streetTemplates,featurePlacement} from './street-detail.js';
import {createHamburgColliders} from './hamburg-collision.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {carMesh} from './world.js';
import {hamburg,hub} from './geography.js';
import {storyTarget} from './chapter.js';
import {CARS,random} from './simulation.js';
const unit=new THREE.BoxGeometry(1,1,1);

import {roadContact} from './road-contact.js';
import {createIncidentHud} from './incident-hud.js';
export function createHamburgWorld(canvas,{incidentAudio,routeForState,regional=false,onCharacterError=()=>{},targetForState=()=>null}={}){
 const map=hamburg(),rand=random(2027),renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x99acb5);scene.fog=new THREE.Fog(0x99acb5,180,750);const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,3000);scene.add(new THREE.HemisphereLight(0xc9e3f2,0x645344,2.4));const sun=new THREE.DirectionalLight(0xffdfb8,2.6);sun.position.set(-450,800,400);scene.add(sun);
 const surfaces=createRoadSurfaces(),waterMat=new THREE.MeshStandardMaterial({color:0x376976,roughness:.26,metalness:.4});
 const buildingMats=streetMaterials(),frontages=frontCounts();const roofMat=new THREE.MeshStandardMaterial({color:0x454b50,roughness:.9,side:THREE.DoubleSide}),parkMat=new THREE.MeshStandardMaterial({color:0x667c46,side:THREE.DoubleSide});
 const cells=new Map();function cell(x,z){const key=Math.floor(x/180)+','+Math.floor(z/180);if(!cells.has(key))cells.set(key,{x:Math.floor(x/180)*180+90,z:Math.floor(z/180)*180+90,meshes:[],parts:new Map()});return cells.get(key);}
 function addGeometry(geo,material,x,z){if(geo.index){const expanded=geo.toNonIndexed();geo.dispose();geo=expanded;}const c=cell(x,z);if(!c.parts.has(material))c.parts.set(material,[]);c.parts.get(material).push(geo);}
 const ribbons=streetRibbons(map,cell,surfaces);
 const [min,max]=map.bounds;const land=new THREE.Mesh(new THREE.PlaneGeometry(max[0]-min[0]+300,max[1]-min[1]+300),new THREE.MeshStandardMaterial({color:0x9b9d8b}));land.rotation.x=-Math.PI/2;land.position.set((min[0]+max[0])/2,-.3,(min[1]+max[1])/2);scene.add(land);
 const colliders=[];
 for(const b of map.buildings){if(b.p.length<3)continue;const profile=LANDMARKS.find(l=>l.building===b.id),cx=b.p.reduce((s,p)=>s+p[0],0)/b.p.length,cz=b.p.reduce((s,p)=>s+p[1],0)/b.p.length;const g=facadeGeometry(b,profile);
  const style=prepareFront(g.walls,b,profile);
  frontages.total++;frontages[style]++;
  addGeometry(g.walls,buildingMats[style],cx,cz);addGeometry(g.roof,roofMat,cx,cz);if(g.gable)addGeometry(g.gable,roofMat,cx,cz);}
 for(const park of map.parks||[]){const g=new THREE.ShapeGeometry(new THREE.Shape(park.p.map(p=>new THREE.Vector2(p[0],-p[1]))));g.rotateX(-Math.PI/2);g.translate(0,-.22,0);addGeometry(g,parkMat,park.p[0][0],park.p[0][1]);}
 for(const poly of map.water){if(poly.length<3)continue;try{const shape=new THREE.Shape(poly.map(p=>new THREE.Vector2(p[0],-p[1]))),g=new THREE.ShapeGeometry(shape);g.rotateX(-Math.PI/2);const mesh=new THREE.Mesh(g,waterMat);mesh.position.y=-.12;scene.add(mesh);}catch{}}
 colliders.push(...createHamburgColliders(map));
 for(const c of cells.values())for(const [material,parts] of c.parts){const geo=mergeGeometries(parts,false);if(geo){const mesh=new THREE.Mesh(geo,material);scene.add(mesh);c.meshes.push(mesh);}parts.forEach(p=>p.dispose());}for(const c of cells.values())c.parts.clear();
 const clearance=createTreeClearance(),templates=streetTemplates(),propMats={trunk:new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}),leaf:new THREE.MeshStandardMaterial({vertexColors:true,map:leafTexture(),roughness:1}),metal:new THREE.MeshStandardMaterial({color:0x53616a,metalness:.5,roughness:.5}),light:new THREE.MeshStandardMaterial({color:0xffe6a3,emissive:0xffd77f,emissiveIntensity:.3}),wood:new THREE.MeshStandardMaterial({color:0x896746})},propGroups=new Map(),featureCounts={tree:0,lamp:0,bench:0};
 for(const f of map.features||[]){if(!templates[f.kind])continue;const p=featurePlacement(f);if(colliders.some(c=>c.hit?.(p,0)))continue;const c=cell(p.x,p.z);if(!propGroups.has(c))propGroups.set(c,{});const groups=propGroups.get(c);(groups[f.kind]||= []).push(p);featureCounts[f.kind]++;}
 const matrix=new THREE.Matrix4(),rotation=new THREE.Quaternion(),axis=new THREE.Vector3(0,1,0);for(const [c,groups]of propGroups)for(const[kind,placements]of Object.entries(groups))for(const[mat,geo]of templates[kind]){const mesh=new THREE.InstancedMesh(geo,propMats[mat],placements.length);placements.forEach((p,i)=>{matrix.compose(new THREE.Vector3(p.x,.18,p.z),rotation.setFromAxisAngle(axis,p.angle),new THREE.Vector3(p.scale,p.scale,p.scale));mesh.setMatrixAt(i,matrix);});mesh.computeBoundingSphere();scene.add(mesh);c.meshes.push(mesh);if(kind==="tree"){mesh.userData.tree=true;clearance.register(mesh,mat);}}
 addEnergyMarker(scene,map.spawn);const player=carMesh(CARS[0].color,false,true);player.scale.setScalar(.65);scene.add(player);let selected=-1,mode='chase',previousMode='chase',elapsed=0;let previousVehiclePose=null,wheelRoll=0,wheelSteer=0;
 function human(color,role=''){const g=new THREE.Group(),cloth=new THREE.MeshStandardMaterial({color}),skin=new THREE.MeshStandardMaterial({color:0x996c50}),dark=new THREE.MeshStandardMaterial({color:0x1d2b37});function part(x,y,z,w,h,d,m,parent=g){const v=new THREE.Mesh(unit,m);v.position.set(x,y,z);v.scale.set(w,h,d);parent.add(v);return v;}part(0,1.1,0,.52,.7,.32,cloth);const limbs=[];for(const [x,y,w,h,m]of [[-.17,.8,.2,.8,dark],[.17,.8,.2,.8,dark],[-.35,1.4,.16,.65,cloth],[.35,1.4,.16,.65,cloth]]){const pivot=new THREE.Group();pivot.position.set(x,y,0);part(0,-h/2,0,w,h,.2,m,pivot);g.add(pivot);limbs.push(pivot);}const head=new THREE.Mesh(new THREE.SphereGeometry(.23,10,8),skin);head.position.y=1.7;g.add(head);g.userData.limbs=limbs;if(role==='Emil'){const hat=new THREE.Mesh(new THREE.CylinderGeometry(.3,.34,.15,12),new THREE.MeshStandardMaterial({color:0xf5b338}));hat.position.y=1.92;g.add(hat);}if(role==='Nia'){part(.24,1.72,0,.1,.24,.14,dark);part(.2,1.58,-.18,.08,.07,.28,dark);}if(role==='Leonie'){part(0,1.13,-.19,.18,.24,.03,new THREE.MeshStandardMaterial({color:0xffffff}));}if(role==='Kade'){part(0,1.92,-.03,.5,.1,.5,dark);}if(role==='Mara'){part(.48,.65,0,.25,.36,.15,dark);}return g;}
 const compactCharacters=matchMedia('(pointer:coarse)').matches,pedestrianDetailLimit=compactCharacters?2:8,characters=createCharacterSystem(human,onCharacterError);let activeSpeaker=null,speakerPlaying=false,interactionLeft=0;

 let passenger=null;
 let driver=null,grip=null;
 const controls=new WeakMap();
 const drivers={isaac:characters.create(0xd4af37,'Isaac'),hephzibah:characters.create(0xae75dc,'Hephzibah',1)};
 let driverId='isaac',person=drivers.isaac;
 scene.add(person);
 function chooseDriver(id){
  const next=id==='hephzibah'?'hephzibah':'isaac';
  if(next===driverId)return;
  // Restore full-body geometry before the character system can reuse the rig.
  driver?.restore();driver=grip=null;
  characters.animate(person,{near:false});scene.remove(person);
  driverId=next;person=drivers[next];scene.add(person);
 }
 const npcs=[];for(const [name,key,color,dx,dz] of (regional?[]:[['Nia','hafencity',0x22d3ee,3,3],['Emil','hafencity',0xd4af37,-3,3],['Mara','hafencity',0xf97316,3,-3],['Kade','jungfernstieg',0xa78bfa,3,3],['Leonie','park',0xde7b88,2,2]])){const g=characters.create(color,name,['Nia','Mara','Leonie'].includes(name)?1:0),p=key==='park'?harborDestination(1):hub(key);g.position.set(p.x+dx,.2,p.z+dz);const label=document.createElement('canvas');label.width=256;label.height=64;const ctx=label.getContext('2d');ctx.fillStyle='#0b1220dd';ctx.fillRect(0,0,256,64);ctx.fillStyle='#f8fafc';ctx.font='bold 34px Arial';ctx.textAlign='center';ctx.fillText(name,128,45);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(label),transparent:true}));sprite.position.y=2.6;sprite.scale.set(1.3,.325,1);g.add(sprite);scene.add(g);npcs.push({name,key,mesh:g,label:sprite,dx,dz});}
 const staticColliders=[...colliders],life=createCityLife(map,staticColliders),traffic=life.cars.map((actor,i)=>{const mesh=carMesh([0x4d7180,0xb7b9b4,0x9f4f3d,0xc0ad71][i%4],false,false,{sharedWheels:true});mesh.scale.setScalar(.6);scene.add(mesh);return {actor,mesh};}),walkers=life.people.map((actor,i)=>{const mesh=characters.create([0x367b91,0x7d536f,0x626e53,0xab7a4d,0x6a75a0][i%5],'',i%2);scene.add(mesh);return {actor,mesh};});colliders.push({contact:(s,old,dt)=>roadContact(life,s,old,dt),hit:(p,r,from)=>life.trafficHit(p,r,from)});
 const signalPositions=[];for(const control of map.trafficControls||[]){if(control.kind!=='traffic_signals')continue;const road=map.roads.find(r=>r.a===control.id||r.b===control.id);if(!road)continue;const a=map.nodes[road.a],b=map.nodes[road.b],len=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;signalPositions.push({x:control.p[0]-dz*(road.width/2+.6),z:control.p[1]+dx*(road.width/2+.6),axis:Math.abs(dx)>Math.abs(dz)?0:1});}
 const poleGeo=new THREE.CylinderGeometry(.07,.1,3.8,5),poleMat=new THREE.MeshStandardMaterial({color:0x454c50}),poles=new THREE.InstancedMesh(poleGeo,poleMat,signalPositions.length),heads=new THREE.InstancedMesh(unit,poleMat,signalPositions.length),bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,6,5),new THREE.MeshBasicMaterial({color:0xffffff}),signalPositions.length*3);const sm=new THREE.Matrix4(),sc=new THREE.Color();signalPositions.forEach((p,i)=>{sm.makeTranslation(p.x,1.9,p.z);poles.setMatrixAt(i,sm);sm.compose(new THREE.Vector3(p.x,3.6,p.z),new THREE.Quaternion(),new THREE.Vector3(.36,1.05,.26));heads.setMatrixAt(i,sm);for(let n=0;n<3;n++){sm.makeTranslation(p.x,3.94-n*.34,p.z+.18);bulbs.setMatrixAt(i*3+n,sm);bulbs.setColorAt(i*3+n,sc.set(0x18202a));}});scene.add(poles,heads,bulbs);let signalFrame=-1;
 let streetSigns=0;const signObjects=[];const signed=new Set();for(const pass of [0,1])for(const r of map.roads){if(signed.has(r.name)||!r.name||r.name===r.kind||r.drive===false)continue;const a=map.nodes[r.a],b=map.nodes[r.b],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<12)continue;const x=(a[0]+b[0])/2-(b[1]-a[1])/len*(r.width/2+1),z=(a[1]+b[1])/2+(b[0]-a[0])/len*(r.width/2+1);if(pass===0&&Math.hypot(x-map.spawn[0],z-map.spawn[1])>500)continue;if(staticColliders.some(c=>c.hit({x,z},.3)))continue;const c=document.createElement('canvas');c.width=512;c.height=100;const ctx=c.getContext('2d');ctx.fillStyle='#153c70';ctx.fillRect(0,0,512,100);ctx.strokeStyle='#e6eef7';ctx.lineWidth=7;ctx.strokeRect(4,4,504,92);ctx.fillStyle='#ffffff';ctx.font='bold 34px Arial';ctx.textAlign='center';ctx.fillText(r.name,256,61,490);const sign=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));sign.position.set(x,3.4,z);sign.scale.set(3.2,.625,1);scene.add(sign);const post=new THREE.Mesh(poleGeo,poleMat);post.scale.y=3.10/3.8;post.position.set(x,1.55,z);scene.add(post);signObjects.push({sign,post,x,z});signed.add(r.name);streetSigns++;}

 const cops=[],rivals=[],emergency=createEmergencyDisplay();const gold=new THREE.MeshBasicMaterial({color:0xd4af37}),ring=new THREE.Mesh(new THREE.TorusGeometry(6,.12,8,48),gold);ring.rotation.x=Math.PI/2;scene.add(ring);const beacon=new THREE.Mesh(new THREE.OctahedronGeometry(1.3),gold);scene.add(beacon);
 const rainGeo=new THREE.BufferGeometry(),rainArray=new Float32Array(600);for(let i=0;i<600;i++)rainArray[i]=(rand()-.5)*100;rainGeo.setAttribute('position',new THREE.BufferAttribute(rainArray,3));const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xc2dae9,size:.12,transparent:true,opacity:.6}));scene.add(rain);
 function resize(quality='auto'){if(quality==='4k'){renderer.setPixelRatio(1);renderer.setSize(3840,2160,false);camera.aspect=3840/2160;}else{renderer.setPixelRatio(quality==='low'?1:Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;}camera.updateProjectionMatrix();}
 const roadArrows=createRoadArrows(scene);
 const shadows=streetShadows(scene,traffic.length+walkers.length+npcs.length+16);
 const trafficWheels=createTrafficWheels(scene,traffic);
 let rearView;
 const cockpit=createCockpit(scene,camera);
 const ray=new THREE.Raycaster(),look=new THREE.Vector3(),desired=new THREE.Vector3();
 const incidentHud=createIncidentHud(incidentAudio);

 function update(s,dt,attract=false,visualDt=dt){incidentHud.update(s,attract||dt===0);elapsed+=dt;interactionLeft=Math.max(0,interactionLeft-visualDt);if(selected!==s.car){scene.remove(player);const fresh=carMesh(CARS[s.car].color,false,true);player.clear();while(fresh.children.length)player.add(fresh.children[0]);scene.add(player);selected=s.car;}player.position.set(s.inCar?s.x:s.carX,.25,s.inCar?s.z:s.carZ);player.rotation.y=s.inCar?s.heading:s.carHeading;
  const vehiclePose={x:player.position.x,z:player.position.z,heading:player.rotation.y},motion=wheelMotion(previousVehiclePose,vehiclePose,dt);
  if(motion.valid){wheelRoll=(wheelRoll+motion.roll)%(Math.PI*2);wheelSteer+=(motion.steer-wheelSteer)*(1-Math.exp(-dt*12));}
  chooseDriver(s.driver);
  applyWheelPose(player,wheelRoll,wheelSteer);previousVehiclePose=vehiclePose;person.visible=true;person.rotation.y=s.heading;
  if(s.inCar){const side=-.52,forward=-.16;person.position.set(s.x+Math.cos(s.heading)*side+Math.sin(s.heading)*forward,.30,s.z-Math.sin(s.heading)*side+Math.cos(s.heading)*forward);person.scale.setScalar(.85);}else{person.position.set(s.x,.2,s.z);person.scale.setScalar(1);}
  for(const npc of npcs){const p=npc.key==='park'?harborDestination(1):npc.name==='Emil'&&s.mission?.harborMission?harborDestination(0):hub(npc.name==='Nia'&&s.story.step===3?'berliner-tor':npc.key);npc.mesh.position.set(p.x+npc.dx,.2,p.z+npc.dz);const d=Math.hypot(npc.mesh.position.x-s.x,npc.mesh.position.z-s.z);npc.mesh.visible=d<120;npc.label.visible=d<35;if(d<10)npc.mesh.rotation.y=Math.atan2(-(s.x-npc.mesh.position.x),-(s.z-npc.mesh.position.z));characters.animate(npc.mesh,{near:d<(compactCharacters?28:42),dt:activeSpeaker===npc.name?(speakerPlaying?visualDt:0):dt,mode:activeSpeaker===npc.name?'talk':'idle'});}
  for(const c of cells.values())for(const m of c.meshes)m.visible=Math.hypot(c.x-s.x,c.z-s.z)<(attract?650:480);
  for(const entry of signObjects)entry.sign.visible=entry.post.visible=Math.hypot(entry.x-s.x,entry.z-s.z)<480;
  life.update(dt,attract?null:s);for(const {actor:t,mesh}of traffic){mesh.position.set(t.x,.25,t.z);mesh.rotation.y=t.heading;mesh.visible=Math.hypot(t.x-s.x,t.z-s.z)<350;}const detailed=detailedPedestrians(life.people,s,pedestrianDetailLimit);for(const [i,{actor:p,mesh}]of walkers.entries()){mesh.position.set(p.x,.2,p.z);mesh.rotation.y=p.heading;mesh.visible=Math.hypot(p.x-s.x,p.z-s.z)<230;characters.animate(mesh,{near:mesh.visible&&detailed.has(i),dt,speed:mesh.visible?p.speed:0,phase:p.gait});}characters.animate(person,{near:true,steering:s.inCar,dt:activeSpeaker==='Player'?(speakerPlaying?visualDt:0):interactionLeft>0?visualDt:dt,speed:s.inCar||dt===0?0:s.speed,phase:s.elapsed*9,mode:s.inCar?'drive':activeSpeaker==='Player'?'talk':interactionLeft>0?'interact':'idle'});
  if(signalFrame!==Math.floor(life.time)){signalFrame=Math.floor(life.time);signalPositions.forEach((p,i)=>{const color=signalColor(p.axis,life.time);for(let n=0;n<3;n++)bulbs.setColorAt(i*3+n,sc.set(['red','amber','green'][n]===color?[0xff3d35,0xffbb33,0x4ed079][n]:0x18202a));});bulbs.instanceColor.needsUpdate=true;}

  for(const [list,source,police] of [[cops,s.police,true],[rivals,s.rivals,false]]){for(let i=0;i<source.length;i++){if(!list[i]){list[i]=carMesh(police?0xf8fafc:[0xc25e52,0xa78bfa,0x2b9095][i],police);list[i].scale.setScalar(.65);scene.add(list[i]);}list[i].visible=true;list[i].position.set(source[i].x,.25,source[i].z);list[i].rotation.y=source[i].heading||0;}for(let i=source.length;i<list.length;i++)list[i].visible=false;}
  emergency.update(cops,dt);
  roadArrows.update(s,attract?null:activeTrace(s,routeForState));
  shadows.update(player,person,s.inCar,traffic,walkers,npcs,cops,rivals);
  const target=targetForState(s)||storyTarget(s)||s.mission?.points[s.mission.index]||(s.mission?.harborMission?harborDestination(s.mission.stage):null)||explorationTarget(s)||(regional?{x:map.spawn[0],z:map.spawn[1]}:hub('hafencity'));ring.visible=beacon.visible=!s.mission||s.mission.phase==='route'||s.mission.phase==='handoff';ring.position.set(target.x,.5,target.z);beacon.position.set(target.x,9+Math.sin(elapsed*2),target.z);beacon.rotation.y=elapsed;
  const night=s.clock>19.5||s.clock<6;sun.intensity=night?.45:2.6;scene.background.set(night?0x182b3b:s.weather==='rain'?0x738a98:0x99acb5);scene.fog.color.copy(scene.background);rain.visible=s.weather==='rain';if(rain.visible){rain.position.set(s.x,20,s.z);for(let i=1;i<600;i+=3){rainArray[i]-=dt*30;if(rainArray[i]<-20)rainArray[i]=40;}rainGeo.attributes.position.needsUpdate=true;}
  if(mode==='cockpit'&&!s.inCar)mode=previousMode;
  passenger?.update(player,dt,attract);
  trafficWheels.update(dt);
  const inside=mode==='cockpit'&&!attract;
  const leaving=!!cockpit.reading()&&!inside;
  if(leaving){rearView?.dispose();rearView=null;}
  cockpit.update(player,s,inside);
  const rig=person.userData.character.rig;
  if(rig&&s.inCar){
   if(!driver){
    driver=controls.get(rig.root)??driverGrip(rig.root);
    controls.set(rig.root,driver);
   }
   grip=driver.update(player.getObjectByName('driver-steering'),inside);
  }else{
   driver?.restore();grip=null;
  }
  if(inside){
   clearance.update(camera.position,look,false);
   person.visible=!!rig;
   rearView??=createRearView(scene);
   rearView.render(renderer,player,camera.aspect,dt);
   look.set(0,0,-1).applyQuaternion(camera.quaternion).add(camera.position);
   renderer.render(scene,camera);
   return;
  }
  look.set(s.x,s.inCar?2:1.3,s.z);if(attract){desired.set(s.x+Math.sin(elapsed*.04)*100+50,95,s.z+Math.cos(elapsed*.04)*100);look.set(s.x,7,s.z-70);}else if(mode==='top')desired.set(s.x+10,100,s.z+30);else{if(mode==='vehicle'&&s.inCar){look.y=1.47;desired.set(s.x-Math.cos(s.heading)*5.5-Math.sin(s.heading)*1.4,1.98,s.z+Math.sin(s.heading)*5.5-Math.cos(s.heading)*1.4);}else{const back=s.inCar?24:7;desired.set(s.x+Math.sin(s.heading)*back+(s.inCar?4:2),s.inCar?16:2.8,s.z+Math.cos(s.heading)*back);}const dir=desired.clone().sub(look),len=dir.length();ray.set(look,dir.normalize());ray.far=len;const hits=ray.intersectObjects([...cells.values()].flatMap(c=>c.meshes.filter(m=>m.visible&&!m.userData.tree)),false);if(hits[0])desired.copy(look).addScaledVector(dir,Math.max(mode==='vehicle'?1.2:4,hits[0].distance-(mode==='vehicle'?.4:2)));}
  camera.position.lerp(desired,leaving?1:attract?.04:1-Math.exp(-dt*5));camera.lookAt(look);clearance.update(camera.position,look,!attract);renderer.render(scene,camera);
 }
 const spawn=regional?{x:map.spawn[0],z:map.spawn[1]}:hub('hafencity');camera.position.set(spawn.x+70,95,spawn.z+100);camera.lookAt(spawn.x,0,spawn.z);
 return {disposeHud:incidentHud.dispose,renderer,scene,camera,colliders,traffic,update,resize,
  setRidePassenger(snapshot){
   if(!regional)return;
   if(snapshot&&!passenger)passenger=createRidePassenger(scene,characters,map);
   passenger?.set(snapshot);
  },
  setSpeaker(name,playing=true){activeSpeaker=name;speakerPlaying=playing;},pauseSpeaker(){speakerPlaying=false;},interact(){interactionLeft=2;},hasPresentation(){return !!activeSpeaker||interactionLeft>0;},getCamera(){return mode;},toggleVehicleView(view='vehicle'){
  if(mode===view)mode=previousMode;
  else{
   if(mode!=='vehicle'&&mode!=='cockpit')previousMode=mode;
   mode=view;
  }
 },setCamera(v){mode=v;},relocate(s){previousVehiclePose=null;wheelRoll=wheelSteer=0;life.focus(s,true);camera.position.set(s.x+Math.sin(s.heading)*24+4,16,s.z+Math.cos(s.heading)*24);camera.lookAt(s.x,2,s.z);},stats(){const v=new THREE.Vector2();renderer.getDrawingBufferSize(v);return {renderer:'Three.js WebGLRenderer',emergency:emergency.stats(),cameraMode:mode,driver:driverId,driverGrip:grip,roadArrows:roadArrows.stats(),contactShadows:shadows.count(),ribbons,clearance:clearance.stats(),frontages,passenger:passenger?.stats()??null,instruments:cockpit.reading(),rearView:rearView?.stats()??null,trafficWheels:trafficWheels.stats(),vehicleWheels:wheelPose(player),steeringAngle:player.getObjectByName('driver-steering')?.rotation.z,guidanceTarget:{x:ring.position.x,z:ring.position.z,visible:ring.visible},characters:{...characters.stats(),playerName:person.userData.character.role,detailedPedestrianLimit:pedestrianDetailLimit,cameraDistance:camera.position.distanceTo(look),cameraHeight:camera.position.y},region:map.name+' OSM district',width:v.x,height:v.y,buildings:map.buildings.length,roadSegments:map.roads.length,parks:map.parks.length,streetFeatures:featureCounts,landmarkProfiles:(regional?[]:LANDMARKS).filter(l=>l.building).map(l=>l.id),storyCharacters:npcs.length,traffic:traffic.length,pedestrians:walkers.length,streetSigns,signalHeads:signalPositions.length,ambient:life.stats(),drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles};}};
}
