import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createCharacterSystem} from './characters.js';
import {walls,islands,sides,target} from './quay-game.js';

export function createQuayWorld(canvas,onError){
 const renderer=new T.WebGLRenderer({canvas,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.1,155);
 scene.background=new T.Color(0x9588a6);scene.fog=new T.FogExp2(0x9588a6,.018);
 scene.add(new T.HemisphereLight(0xfff0db,0xb5c6e0,1.9));
 const sun=new T.DirectionalLight(0xffdec0,2.4);sun.position.set(-20,25,-20);scene.add(sun);
 const blue=0x11283c,gold=0xe6ab4e,cream=0xe5d6ba,steel=0x52667c,teal=0x18b6af;
 const materials=new Map(),parts=new Map(),unit=new T.BoxGeometry();
 function material(color){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.5,metalness:color===gold?.45:.1}));
  return materials.get(color);
 }
 function box(x,y,z,w,h,d,c,parent){
  const m=new T.Mesh(unit,material(c));m.position.set(x,y,z);m.scale.set(w,h,d);
  if(parent)parent.add(m);
  else{
   m.updateMatrix();
   if(!parts.has(c))parts.set(c,[]);
   parts.get(c).push(unit.clone().applyMatrix4(m.matrix));
  }
  return m;
 }
 const group=()=>{const g=new T.Group();scene.add(g);return g;};
 const chars=createCharacterSystem(()=>new T.Group(),onError);
 const isaac=chars.create(blue,'Isaac'),guard=chars.create(0xa41f32,'Guard',1);
 scene.add(isaac,guard);
 box(0,-.55,-31,55,.15,95,0x075065);
 box(0,-.32,3,21,.62,20,steel);
 for(let i=-5;i<5;i++)for(let j=-3;j<6;j++)box(2*i+1,0,2*j+1,1.98,.04,1.98,(i+j)%2?0xa9a39c:0xc2bdb1);
 for(const [x,z,w,d,h] of [...walls,...islands]){
  box(x,h/2,z,w,h,d,blue);box(x,h,z,w+.05,.08,d+.05,gold);
  for(let i=-w/2+.24;i<w/2;i+=.48)box(x+i,h/2,z+d/2,.045,h,.07,steel);
 }
 for(const side of sides){
  box(side*1.6,.03,4,.065,.025,8,gold);
  for(const z of [-3,8])for(const x of (z===8?[2]:[5.4,8.6])){
   box(x*side,1.1,z,.35,2.2,.53,cream);box(x*side,2.2,z,.49,.16,.66,gold);
  }
  for(let i=0;i<12;i++){
   box(side*7,.04,-4-i*.25,3,.12,.233,0x91644c);
   box(side*7,.04,-65-i*.25,5,.12,.233,0x91644c);
  }
  box(side*7,.33,-66,5,.5,.5,teal);
  box(side*7,2,-69,6,4,4,blue);box(side*7,2,-66.95,3,3,.1,teal);
  for(let i=0;i<14;i++){
   const h=5+((i*7)%11),z=11-i*6;
   box(side*17,h/2,z,7,h,5.9,i%2?steel:blue);
   for(let j=1;j<h;j+=1.4)for(let k=-2;k<=2;k++)
    box(side*13.47,j,z+k,.08,.68,.67,(j+k+i)%3<1?gold:0x68839b);
  }
  box(side*13,0,-34,2,1.2,68,steel);
  for(let i=0;i<16;i++)box(side*11.96,.6,-5-i*4,.14,.8,.24,gold);
 }
 for(let i=0;i<230;i++)box(Math.sin(i*37)*11.8,-.46,-8-(i*7%57),.22+i%5*.26,.015,.04,i%4?0x147186:0x50acb2);
 for(const [color,geos] of parts){
  scene.add(new T.Mesh(mergeGeometries(geos),material(color)));
  geos.forEach(g=>g.dispose());
 }
 parts.clear();
 // Warm sconces, teller desks, queue rails and the open vault's cash trays.
 for(const d of sides){
  for(const z of [1,4,7]){
   box(d*9.68,1.4,z,.15,.7,.25,gold,scene);
   box(d*9.56,1.42,z,.14,.5,.18,cream,scene);
  }
  for(const x of [3.6,6.1]){
   box(d*x,1.35,4,.09,.55,.09,steel,scene);
   box(d*x,1.57,4,.88,.53,.12,blue,scene);
   box(d*x,1.57,4.07,.75,.41,.02,teal,scene);
  }
  for(const z of [5.5,6.5,7.5])box(d*2.7,.45,z,.08,.9,.08,gold,scene);
  box(d*2.7,.8,6.5,.06,.06,2,0xa32435,scene);
 }
 const vault=group();
 box(0,1.3,-.55,2.24,2.36,.1,0x040a10,vault);
 for(let i=0;i<4;i++){
  box(0,.35+i*.5,-.4,2,.05,.22,steel,vault);
  for(let j=-2;j<=2;j++)box(j*.36,.51+i*.5,-.4,.31,.25,.19,gold,vault);
 }
 const door=group();door.position.set(-1.22,1.3,-.48);
 const disc=new T.Mesh(new T.CylinderGeometry(1.16,1.16,.19,40),material(steel));
 disc.rotation.x=Math.PI/2;disc.position.x=1.22;door.add(disc);
 const wheel=new T.Group();door.add(wheel);wheel.position.set(1.22,0,.15);
 wheel.add(new T.Mesh(new T.TorusGeometry(.63,.06,8,32),material(gold)));
 for(let i=0;i<4;i++)box(0,0,0,1.35,.08,.09,gold,wheel).rotation.z=i*Math.PI/4;
 const cases=sides.map(side=>{
  const g=group();g.position.set(side*3,.26,0);
  box(0,0,0,.85,.46,.54,gold,g);box(0,.27,0,.32,.1,.09,blue,g);
  for(const x of [-.26,.26])box(x,0,0,.09,.49,.56,blue,g);
  return g;
 });
 const pack=box(0,1,0,.67,.67,.32,gold,isaac);pack.position.z=.29;
 function boat(color){
  const hull=group();
  const shape=new T.Shape();shape.moveTo(-.93,1.55);shape.lineTo(-.93,-.62);shape.quadraticCurveTo(-.86,-1.7,0,-2.14);
  shape.quadraticCurveTo(.86,-1.7,.93,-.62);shape.lineTo(.93,1.55);shape.closePath();
  const keel=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.53,bevelThickness:.09,bevelSize:.06,bevelSegments:2}),material(color));
  keel.rotation.x=Math.PI/2;hull.add(keel);
  box(0,.03,.35,1.5,.1,2.1,blue,hull);
  box(0,.38,-.6,1.56,.67,.2,steel,hull);
  for(const d of sides){
   box(.83*d,.18,.4,.18,.3,2.3,cream,hull);
   box(.4*d,-.06,1.65,.42,.8,.4,blue,hull);
  }
  box(0,.22,.55,1.31,.27,.39,steel,hull);
  box(0,.48,.75,1.31,.54,.11,blue,hull);
  for(const d of sides)box(d*.56,.09,1.21,.06,.04,.48,gold,hull);
  return hull;
 }
 const boats=sides.map(d=>{const b=boat(cream);b.position.set(d*7,0,-9);return b;});
 const wake=group();
 for(const d of sides){
  for(let i=0;i<13;i++){
   const line=box(d*(.82+i*.085),0,1.55+i*.35,.055,.018,.32,i%3?0xadd7d9:0xe6fcff,wake);
   line.rotation.y=d*.24;
  }
  for(const x of [4.6,9.4]){
   const buoy=new T.Mesh(new T.CylinderGeometry(.13,.25,.65,12),material(gold));
   buoy.position.set(d*x,-.23,-58);scene.add(buoy);
  }
 }
 const patrol=boat(0xb72331);
 box(0,.85,-.6,1.45,.15,.25,0xff3434,patrol);
 const rings=sides.map(()=>{
  const r=new T.Mesh(new T.TorusGeometry(1,.055,8,48),new T.MeshBasicMaterial({color:0xffcf53}));
  r.rotation.x=Math.PI/2;scene.add(r);return r;
 });
 let high=false;
 function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
 resize();
 function update(s,dt){
  const p=s.pursuer,goal=target(s);
  isaac.position.set(s.x,s.boat?.11:.03,s.z);isaac.rotation.y=s.heading;
  guard.position.set(p.x,.03,p.z);guard.rotation.y=p.heading||0;guard.visible=s.open&&!s.boat;
  chars.animate(isaac,{near:true,dt,speed:s.speed,mode:s.boat?'drive':'idle'});
  chars.animate(guard,{near:true,dt,speed:guard.visible?1.1:0});
  vault.visible=s.open;door.visible=!s.open;wheel.rotation.z=s.progress*2*Math.PI;
  pack.visible=!s.boat&&s.bags.some(Boolean);
  for(const [i,d] of sides.entries()){
   cases[i].visible=s.open&&!s.bags[i];
   const active=s.boat===d,b=boats[i];b.position.set(active?s.x:d*7,Math.sin(s.time*3)*.035,active?s.z:-9);
   b.rotation.y=active?s.heading:0;
   const r=rings[i];r.visible=!s.open?i===0:!s.bags[i]||s.bags.every(Boolean);
   r.position.set(s.open?d*Math.abs(goal.x):0,s.boat?-.34:.1,goal.z);
   r.scale.setScalar(s.boat?2.3:1.26);r.material.color.setHex(s.boat?0x30ffa3:0xffcf53);
  }
  wake.visible=!!s.boat&&s.speed>1;
  wake.position.set(s.x,-.42,s.z);
  wake.scale.z=.46+s.speed*.05+Math.sin(s.time*15)*.055;
  patrol.visible=!!s.boat&&s.time-s.departure>=3;patrol.position.set(p.x,0,p.z);patrol.rotation.y=p.heading||0;
  const scale=high?1.65:1,portrait=camera.aspect<.8;
  camera.position.set(s.x,(portrait?13:9)*scale,s.z+(s.boat?10:6)*scale);
  camera.lookAt(s.x,0,s.z-(s.boat?5:s.z>0?1.4+Math.min(s.z/5,2):1.4));renderer.render(scene,camera);
 }
 return {update,resize,setCamera:v=>{high=v==='high';},stats:()=>({characters:chars.stats(),guard:guard.visible,patrol:patrol.visible,cases:cases.map(c=>c.visible),vaultOpen:vault.visible}),
 dispose(){scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});renderer.dispose();}};
}
