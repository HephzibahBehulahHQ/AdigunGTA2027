import * as T from 'three';
import {inPolygon,roadInfo} from './geography.js';

const cyan=0x40f9ff;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const valid=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z);
const phases=['waiting','boarding','riding','leaving'];

// Try the verge on each side before falling back to an unobstructed road point.
// Do not use the player's stateful collision cache for a visual placement query.
function pickupPoint(map,p){
 const edge=roadInfo(p).edge;
 let angle=0;
 if(edge){
  const [x,z]=map.nodes[edge.a],[u,v]=map.nodes[edge.b];
  angle=Math.atan2(u-x,z-v);
 }
 for(const turn of [0,Math.PI,.785,-.785,2.356,-2.356,1.571,-1.571]){
  const q={x:p.x+3.15*Math.cos(angle+turn),z:p.z+3.15*Math.sin(angle+turn)};
  if(map.buildings.some(b=>(b.base||0)<2.3&&inPolygon(q,b.p)))continue;
  if(map.water.some(poly=>inPolygon(q,poly)))continue;
  return q;
 }
 return {x:p.x+3.15*Math.cos(angle),z:p.z+3.15*Math.sin(angle)};
}

function walk(path,progress){
 const lengths=path.slice(1).map((p,i)=>distance(p,path[i]));
 let at=progress*lengths.reduce((sum,n)=>sum+n,0);
 for(let i=0;i<lengths.length;i++){
  const len=lengths[i];
  if(at>len&&i<lengths.length-1){at-=len;continue;}
  const a=path[i],b=path[i+1],fraction=len?Math.min(1,at/len):1;
  return {x:a.x+(b.x-a.x)*fraction,z:a.z+(b.z-a.z)*fraction,
   heading:Math.atan2(a.x-b.x,a.z-b.z)};
 }
}

// Preserve the licensed seated leg pose, resting forearms on the lap instead
// of reaching out for an imaginary second steering wheel.
function restArms(actor){
 const rig=actor.userData.character?.rig;
 if(!rig)return;
 for(const side of ['l','r']){
  const sign=side==='l'?-1:1;
  for(const [joint,end,x,y,z] of [['upperarm','lowerarm',.25,1.08,-.035],['lowerarm','hand',.13,1.01,-.32]]){
   const bone=rig.root.getObjectByName(joint+'_'+side),child=rig.root.getObjectByName(end+'_'+side);
   if(!bone||!child)continue;
   const target=actor.localToWorld(new T.Vector3(sign*x,y,z));
   const direction=target.sub(bone.getWorldPosition(new T.Vector3())).normalize();
   direction.applyQuaternion(bone.parent.getWorldQuaternion(new T.Quaternion()).invert());
   bone.quaternion.setFromUnitVectors(child.position.clone().normalize(),direction);
  }
 }
 rig.mode='seated-passenger';
}

export function createRidePassenger(scene,characters,map){
 const actor=characters.create(0x20cfc8,'Passenger',1);
 const marker=new T.Group(),material=new T.MeshBasicMaterial({color:cyan,toneMapped:false});
 const halo=new T.Mesh(new T.RingGeometry(.74,.867,40),material);
 halo.rotation.x=-Math.PI/2;
 const pointer=new T.Mesh(new T.ConeGeometry(.31,.44,6),material);
 pointer.rotation.z=Math.PI;marker.add(halo,pointer);
 let snapshot=null,pickup=null,waiting=null,status=null,time=0;
 function hide(){
  if(!status)return;
  characters.animate(actor,{near:false,dt:0});
  scene.remove(actor,marker);status=null;
 }
 function set(next){
  if(!phases.includes(next?.phase)||!valid(next.pickup)){
   hide();snapshot=pickup=waiting=null;time=0;return;
  }
  if(!pickup||distance(next.pickup,pickup)>.001){
   pickup={x:next.pickup.x,z:next.pickup.z};
   waiting=pickupPoint(map,pickup);
  }
  snapshot=next;
 }
 function update(car,dt,attract){
  if(!snapshot||attract){hide();return;}
  if(!status)scene.add(actor,marker);
  const {phase}=snapshot,progress=T.MathUtils.clamp(snapshot.progress||0,0,1);
  const heading=car.rotation.y,c=Math.cos(heading),s=Math.sin(heading),p=car.position;
  const local=(x,z)=>({x:p.x+c*x+s*z,z:p.z-s*x+c*z});
  const seated=phase==='riding';
  let pose;
  if(seated)pose={...local(.52,.15),heading};
  else if(phase==='waiting'){
   pose={...waiting,heading:Math.atan2(waiting.x-pickup.x,waiting.z-pickup.z)};
  }else if(phase==='boarding'){
   // Route around the nearest end of the car when the curb is on its left.
   const dx=waiting.x-p.x,dz=waiting.z-p.z,side=c*dx-s*dz,along=s*dx+c*dz;
   const path=[waiting];
   if(side<1.53){
    const end=along<0?-3.12:3.12;
    if(side<0&&Math.abs(along)<3.12)path.push(local(-1.68,end));
    path.push(local(1.68,end));
   }
   path.push(local(1.62,-.13));pose=walk(path,progress);
  }else pose=walk([local(1.62,-.13),local(3.84,.85)],progress);
  // Align this rig's eye height with the window sill and the seat cushion.
  actor.position.set(pose.x,seated?.326:.2,pose.z);
  actor.rotation.y=pose.heading;actor.scale.setScalar(seated?.85:1);
  time+=dt;
  const walking=phase==='boarding'||phase==='leaving';
  characters.animate(actor,{near:true,mode:seated?'drive':'idle',dt,
   speed:walking?1.65:0,phase:progress*12});
  if(seated)restArms(actor);
  marker.visible=phase==='waiting';marker.position.set(waiting.x,.234,waiting.z);
  pointer.position.y=2.23+.085*Math.sin(time*4);
  status={phase,progress,x:pose.x,z:pose.z,heading:pose.heading,seated,visible:actor.visible,
   marker:marker.visible,model:actor.userData.character?.rig?'behulah-woman':null};
 }
 return {set,update,stats:()=>status};
}
