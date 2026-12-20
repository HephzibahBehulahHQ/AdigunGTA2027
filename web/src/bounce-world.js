import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {carMesh} from './world.js';
import {createCharacterSystem} from './characters.js';
import {bodyPose} from './bounce-game.js';

export function world(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,350);
 scene.fog=new T.FogExp2(0x8c6684,.007);
 scene.add(new T.HemisphereLight(0xffedd9,0x5971ba,2.1));
 const sunlight=new T.DirectionalLight(0xffb56b,3);
 sunlight.position.set(13,10,6);scene.add(sunlight);
 const fill=new T.DirectionalLight(0xa6edff,2);
 fill.position.set(-5,7,-4);scene.add(fill);
 const sky=new T.Mesh(new T.SphereGeometry(290,48,32),new T.ShaderMaterial({
  side:T.BackSide,vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 dir;void main(){
   vec3 d=normalize(dir);float h=max(0.,d.y);
   float r=distance(d,normalize(vec3(.84,.082,.58)));
   vec3 c=mix(vec3(1.,.52,.32),vec3(.32,.23,.49),smoothstep(.0,.21,h));
   c=mix(c,vec3(.026,.06,.17),smoothstep(.18,.65,h));
   c+=vec3(.6,.32,.11)*exp(-9.*r)+vec3(.5,.8,.55)*(1.-smoothstep(.037,.038,r));
   gl_FragColor=vec4(c,1.);
  }`
 }));
 scene.add(sky);
 const parts=new Map(),unit=new T.BoxGeometry();
 function box(x,y,z,w,h,d,c,rot=0){
  const g=unit.clone().scale(w,h,d).rotateZ(rot).translate(x,y,z);
  if(!parts.has(c))parts.set(c,[]);parts.get(c).push(g);
 }
 const concrete=0x30374a,gold=0xffb94d,steel=0x17263b;
 box(0,-.7,-9,55,1.38,38,concrete);
 for(let i=-6;i<=6;i++){
  box(i*4,0,0,.03,.01,20,steel);
  box(i*4,.42,9.7,.15,.86,.15,steel);
  box(i*4,.86,9.7,.16,.07,.17,gold);
  box(i*4,.01,-5,2,.02,.1,0xabbccc);
 }
 for(let i=-4;i<=4;i++)box(0,0,i*2,.1+50,.01,.025,steel);
 box(0,.6,9.7,50,.06,.06,steel);
 box(0,-1.34,25,300,.12,180,0x335774);
 for(let i=0;i<320;i++)box(Math.sin(5.1*i)*80,-1.26,11+i%57,.6+(i%13)*.23,.02,.12,i%3?0x618099:0xc57977);
 for(let i=-16;i<24;i++){
  const h=7+(i*19+600)%14,x=i*6;
  box(x,h/2-2,82,5.9,h,7,steel);
  for(let j=1;j<h-2;j+=1.2)box(x,j,78.45,3.8,.22,.07,(i+j)%3<1?gold:0x435376);
 }
 for(let i=-6;i<16;i++){
  const h=7+(i*11+600)%17,z=i*5;
  box(81,h/2-2,z,7,h,4.9,steel);
  for(let j=1;j<h-2;j+=1.3)box(77.45,j,z,.07,.22,3.8,(i+j)%3<1?gold:0x435376);
 }
 for(const x of [-16,36,54]){
  const z=34;
  box(x,7,z,1.3,17,1.3,steel);
  box(x,15,z,20,.62,.62,steel,.14);
  box(x-1,18,z,8,.35,.4,steel,1.28);
  box(x+7,11,z,.13,10,.13,steel);
  box(x+7,6,z,.9,1,.9,gold);
  box(x-7,14,z,3,2,2,steel);
 }
 for(const [color,geos] of parts){
  scene.add(new T.Mesh(mergeGeometries(geos),new T.MeshStandardMaterial({color})));
  geos.forEach(g=>g.dispose());
 }
 unit.dispose();
 const car=carMesh(0x048eab,false,true),rig=car.getObjectByName('adigun-running-gear');
 scene.add(car,rig);
 const characters=createCharacterSystem(()=>new T.Group());
 const driver=characters.create(0xe19740,'Isaac');
 driver.position.set(-.8,-.14,.17);driver.scale.setScalar(1.31);car.add(driver);
 const crew=[[-6,4,0xd18d35],[6,4,0xfe644d],[8,3,0x457a8c]].map(([x,z,color],i)=>{
  const p=characters.create(color,'',i%2);p.position.set(x,0,z);p.rotation.y=Math.atan2(x,z);scene.add(p);return p;
 });
 for(const [x,z,c] of [[-12,5,0xc34037],[12,3,0xe29d3a]]){
  const parked=carMesh(c);parked.position.set(x,0,z);parked.rotation.y=x<0?-.75:.75;scene.add(parked);
 }
 const radial=document.createElement('canvas');radial.width=radial.height=128;
 const ctx=radial.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'#000f');g.addColorStop(.58,'#000c');g.addColorStop(1,'#0000');
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 const shadow=new T.Mesh(new T.PlaneGeometry(7.5,12),new T.MeshBasicMaterial({map:new T.CanvasTexture(radial),transparent:true,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.033;scene.add(shadow);
 const pads=rig.children.map(w=>{
  const pad=new T.Mesh(new T.TorusGeometry(.87,.037,6,40),new T.MeshBasicMaterial({color:0x3a8288}));
  pad.position.set(w.position.x,.05,w.position.z);pad.rotation.x=Math.PI/2;scene.add(pad);
  const rod=new T.Mesh(new T.CylinderGeometry(.13,.13,1,12),new T.MeshStandardMaterial({color:0xeeeeee}));
  rod.position.set(w.position.x*.82,1,w.position.z);scene.add(rod);
  return {pad,rod};
 });
 let close=false,scale=1,slow=0,fast=0,lastPaint=0;
 // Keep input, audio and HUD at native resolution. Only resize the WebGL buffer.
 function sampleFrame(now){
  const ms=now-lastPaint;
  lastPaint=now;
  if(ms<=0||document.hidden)return;
  slow=ms>65?slow+1:0;
  fast=ms<23?fast+1:0;
  const next=slow>=4?Math.max(.5,scale-.25):fast>=120?Math.min(1,scale+.25):scale;
  if(next!==scale){
   scale=next;slow=fast=0;
   resize();
  }
 }
 function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(1.5,devicePixelRatio)*scale);renderer.setSize(innerWidth,innerHeight,false);
  const r=Math.max(1,1.15/camera.aspect);
  camera.position.set(close?-5:-11,close?2.2:2.8,close?-10:-5).multiplyScalar(r);
  camera.lookAt(0,1.36,0);
 }
 resize();
 function render(s,dt,active){
  sampleFrame(performance.now());
  const pose=bodyPose(s);
  car.rotation.set(pose.x,0,pose.z);
  car.position.y=pose.y;
  characters.animate(driver,{near:true,mode:'drive',dt});
  crew.forEach(p=>characters.animate(p,{near:true,dt}));
  pads.forEach(({pad,rod},i)=>{
   const h=s.lifts[i].height;
   pad.material.color.setHex(h>.05?0x4effcf:i===active?0xffbe40:0x305a68);
   rod.scale.y=.57+h;rod.position.y=1+h*.5;
  });
  renderer.render(scene,camera);
 }
 return {resize,render,stats:()=>({...characters.stats(),scale,lifts:pads.map(({rod})=>rod.scale.y-.57)}),switchView(){close=!close;resize();},
 dispose(){scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}});renderer.dispose();}};
}