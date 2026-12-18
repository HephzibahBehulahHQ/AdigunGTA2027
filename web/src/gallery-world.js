import * as THREE from 'three';
import {createCharacterSystem} from './characters.js';
import {CATERING_POINTS} from './gallery-catering.js';
import {CATERING_TEXT} from './gallery-catering-text.js';
import {GALLERY_WALLS,GALLERY_POINTS,GUARD_ROUTES,guardAt,galleryRayLength} from './gallery-game.js';
export function createGalleryWorld(canvas,{catering=false,onError=()=>{}}={}) {
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x0b1220);
 const ambient=new THREE.HemisphereLight(0xffefd0,0x243b53,3);scene.add(ambient);
 const sun=new THREE.DirectionalLight(0xffffff,2);sun.position.set(-15,30,10);scene.add(sun);
 const camera=new THREE.OrthographicCamera(-22,22,25,-25,.1,150);
 const materials=new Map();
 const mat=c=>{if(!materials.has(c))materials.set(c,new THREE.MeshLambertMaterial({color:c}));return materials.get(c);};
 function box(parent,x,y,z,w,h,d,c) {const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);parent.add(m);return m;}
 box(scene,0,-.2,0,28,.4,36,0xb7b9b3);
 for(let x=-13;x<14;x+=2)for(let z=-17;z<18;z+=2)box(scene,x,.015,z,1.97,.03,1.97,(x+z)%4===0?0xcbd0ce:0xaeb8bb);
 for(const w of GALLERY_WALLS)box(scene,w.x,1.5,w.z,w.w,3,w.d,0x34445b);
 // Low perimeter preserves visibility in the cutaway interior.
 for(const x of [-14,14])box(scene,x,.6,0,.3,1.2,36,0x65768a);
 for(const z of [-18,18])box(scene,0,.6,z,28,1.2,.3,0x65768a);
 for(const x of [-11,-5,5,11]) {
  const frame=box(scene,x,1.2,-17.5,2.7,2.4,.15,0xc0a354);
  box(frame,0,0,-.1,2.3,1.95,.15,[0x5482aa,0xb78056,0x866297,0x5c8876][Math.round((x+11)/6)%4]);
 }
 for(const x of [-8,8]) {box(scene,x,.6,5,1.2,1.2,1.2,0xddd4bb);const sculpture=new THREE.Mesh(new THREE.IcosahedronGeometry(.7,0),mat(0xc3a75d));sculpture.position.set(x,1.8,5);scene.add(sculpture);}
 const target=new THREE.Group();target.position.set(GALLERY_POINTS.painting.x,0,GALLERY_POINTS.painting.z);scene.add(target);
 box(target,0,.7,0,2.3,1.4,.6,0xbda354);const artwork=box(target,0,1.65,0,2,1.5,.3,0x42c8b3);
 box(target,-.4,1.7,-.2,.4,.7,.08,0xffd77b);box(target,.4,1.4,-.2,.5,.4,.08,0x265d82);
 const power=box(scene,-11,1,-12,1,2,.7,0x4f7a8a);box(scene,-11,1.2,-12.4,.6,.35,.08,0xf5c15d);
 const exit=box(scene,-11,.05,15,3,.1,3,0x4aab86);
 // Parked extraction van is an objective prop, not a driveable vehicle.
 box(scene,-11,.7,17,2,1.4,1.8,0x315278);box(scene,-11,1.4,16.7,1.8,.7,1.1,0x21384e);
 function person(c) {
  const g=new THREE.Group();box(g,0,1,0,.6,.8,.4,c);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),mat(0xb8805b));head.position.y=1.65;g.add(head);
  for(const x of [-.18,.18])box(g,x,.4,0,.2,.6,.25,0x202c42);
  box(g,0,1.2,.28,.25,.2,.15,0xe7d2a4);scene.add(g);return g;
 }
 const player=person(0xeee8d5),loot=box(player,.5,.9,0,.5,.6,.4,0xc0a354);
 const guards=GUARD_ROUTES.map(()=>person(0x294e7a));
 const cones=guards.map(()=>{
  const vertices=[0,.04,0];for(let i=0;i<=24;i++){const a=-.7+i*1.4/24;vertices.push(Math.sin(a),.04,Math.cos(a));}
  const indices=[];for(let i=1;i<=24;i++)indices.push(0,i,i+1);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
  const m=new THREE.MeshBasicMaterial({color:0xf9c761,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false});const mesh=new THREE.Mesh(geo,m);scene.add(mesh);return mesh;
 });
 const staff=catering?createCharacterSystem(()=>new THREE.Group(),onError):null;
 const isaac=staff?.create('#647488','Isaac',0),supervisor=staff?.create('#906eb3','Hephzibah',1);
 const staffLabels=[];let labelLanguage=null,lastTime=performance.now(),lastPlayer={x:-11,z:14};
 function label(key,x,z){const c=document.createElement('canvas');c.width=768;c.height=144;const tex=new THREE.CanvasTexture(c),m=new THREE.SpriteMaterial({map:tex,depthTest:true}),sprite=new THREE.Sprite(m);sprite.scale.set(5.5,1.03,1);sprite.position.set(x,2.8,z);scene.add(sprite);staffLabels.push({key,c,tex,m,sprite});}
 let serviceTray,staffLine,apron;
 if(catering){isaac.add(loot);scene.add(isaac,supervisor);supervisor.position.set(CATERING_POINTS.supervisor.x,0,CATERING_POINTS.supervisor.z);supervisor.rotation.y=Math.PI;label('supervisor',-11,12);label('tray',-7,14);label('table',7,14);label('locked',0,9.6);
 for(const p of [CATERING_POINTS.tray,CATERING_POINTS.table]){box(scene,p.x,.85,p.z,2,.15,1.3,0x825d41);for(const x of [-.8,.8])for(const z of [-.45,.45])box(scene,p.x+x,.4,p.z+z,.1,.8,.1,0x35434e);}
 serviceTray=new THREE.Group();box(serviceTray,0,0,0,.9,.07,.55,0xc1d0da);for(const x of [-.32,0,.32]){const cup=new THREE.Mesh(new THREE.CylinderGeometry(.08,.06,.18,12),mat(0xf2eee1));cup.position.set(x,.12,0);serviceTray.add(cup);}scene.add(serviceTray);staffLine=box(scene,0,.025,9.5,27,.05,.12,0xdbaa42);apron=box(isaac,0,1,.24,.48,.65,.08,0xf0e8d5);apron.visible=false;box(apron,.13,.15,.05,.13,.1,.025,0xe6ba4c);}
 function resize(){const a=canvas.clientWidth/canvas.clientHeight,halfH=Math.max(26,18/a);camera.left=-halfH*a;camera.right=halfH*a;camera.top=halfH;camera.bottom=-halfH;camera.position.set(0,55,26);camera.lookAt(0,0,0);camera.updateProjectionMatrix();renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);}
 resize();
 return {resize,render(s){if(catering){const now=performance.now(),dt=Math.min(.1,(now-lastTime)/1000);lastTime=now;const speed=dt?Math.hypot(s.x-lastPlayer.x,s.z-lastPlayer.z)/dt:0;lastPlayer={x:s.x,z:s.z};player.visible=false;isaac.position.set(s.x,0,s.z);isaac.rotation.y=s.angle+Math.PI;staff.animate(isaac,{near:true,dt,speed,phase:s.elapsed*6,mode:s.catering.talk?'talk':'idle'});staff.animate(supervisor,{near:true,dt,speed:0,mode:s.catering.talk?'talk':'idle'});const a=isaac.userData.character;a.color=s.catering.uniform?'#eee8d5':'#647488';a.rig?.shirt?.color.set(a.color);apron.visible=s.catering.uniform;staffLine.visible=!s.catering.access;
 serviceTray.visible=true;if(s.catering.tray==='carried'){isaac.updateMatrixWorld(true);const hand=isaac.getObjectByName('hand_r');if(hand){serviceTray.position.copy(hand.getWorldPosition(new THREE.Vector3()));serviceTray.position.y+=.08;}else serviceTray.position.set(s.x+.4,1,s.z);}else{const p=s.catering.tray==='table'?CATERING_POINTS.table:CATERING_POINTS.tray;serviceTray.position.set(p.x,.98,p.z);}for(const l of staffLabels){if(l.key==='tray')l.sprite.visible=s.catering.tray==='shelf';if(l.key==='locked')l.sprite.visible=!s.catering.access;}
 if(labelLanguage!==s.language){labelLanguage=s.language;for(const l of staffLabels){const ctx=l.c.getContext('2d');ctx.fillStyle='#10243fee';ctx.fillRect(0,0,768,144);ctx.fillStyle='#f9df9e';ctx.textAlign='center';ctx.textBaseline='middle';let size=50;do{ctx.font='bold '+size+'px system-ui';size--;}while(ctx.measureText(CATERING_TEXT[s.language][l.key]).width>740&&size>16);ctx.fillText(CATERING_TEXT[s.language][l.key],384,72);l.tex.needsUpdate=true;}}
 const aview=canvas.clientWidth/canvas.clientHeight,hh=12;camera.left=-hh*aview;camera.right=hh*aview;camera.top=hh;camera.bottom=-hh;camera.position.set(s.x,32,s.z+16);camera.lookAt(s.x,0,s.z);camera.updateProjectionMatrix();}player.position.set(s.x,0,s.z);player.rotation.y=s.angle;loot.visible=s.painting;artwork.material=mat(s.painting?0x9b7bb9:0x42c8b3);ambient.intensity=s.power>0?1:3;power.material=mat(s.power>0?0x50c99d:0x4f7a8a);exit.material=mat(s.painting?0x5befad:0x4a7b6d);guards.forEach((g,i)=>{const p=guardAt(i,s.elapsed),r=s.power>0?3.8:8;g.position.set(p.x,0,p.z);g.rotation.y=p.angle;cones[i].position.set(p.x,0,p.z);cones[i].rotation.y=p.angle;const attr=cones[i].geometry.getAttribute('position');for(let j=0;j<=24;j++){const a=-.7+j*1.4/24,len=galleryRayLength(p,p.angle+a,r);attr.setXYZ(j+1,Math.sin(a)*len,.04,Math.cos(a)*len);}attr.needsUpdate=true;});renderer.render(scene,camera);},stats:()=>({characters:staff?.stats(),catering:catering?{trayPosition:serviceTray.position.toArray(),uniformVisible:apron.visible,staffBoundaryVisible:staffLine.visible}:null,guards:2,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles}),dispose(){for(const l of staffLabels){l.tex.dispose();l.m.dispose();}scene.traverse(o=>{o.geometry?.dispose();if(o.material&&!materials.has(o.material.color?.getHex()))o.material.dispose();});materials.forEach(m=>m.dispose());renderer.dispose();}};
}
