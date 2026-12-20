import * as T from 'three';
import {witnessTrace} from './chapter.js';

const limit=10,range=75,spacing=7;
const phases=new WeakMap();
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// Preserve the approach leg. A line from the car to the next checkpoint
// would cut across corners when a driver drifts away from the mapped road.
export function activeTrace(s,selected){
 if(!s.inCar||s.result||s.navigationIssue)return null;
 if(s.expedition?.active&&s.expedition.phase!=='route')return null;
 const route=s.mission||s.exploration;
 if(route){
  if(route.phase&&route.phase!=='route')return null;
  return {points:route.points,index:route.index};
 }
 if(s.expedition?.active)return null;
 if(s.expedition)return selected?.(s);
 if(s.story?.active)return {points:s.navigation,index:s.navIndex};
 return s.story?.witness?witnessTrace(s):null;
}

export function sampleArrows(player,trace,emit){
 if(!trace?.points?.length)return 0;
 const {points,index=0}=trace;
 const from=Math.max(1,index);
 if(from>=points.length)return 0;
 let offsets=phases.get(points);
 if(!offsets){offsets=[0];phases.set(points,offsets);}
 for(let j=offsets.length;j<from;j++)offsets.push((offsets[j-1]+distance(points[j-1],points[j]))%spacing);
 let count=0,along=0,phase=offsets[from-1];
 for(let i=from;i<points.length&&count<limit&&along<range;i++){
  const a=points[i-1],b=points[i];
  const length=distance(a,b);
  if(length<.01)continue;
  const dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
  // Anchor arrows to the road. They stay still as the vehicle moves.
  const projected=(player.x-a.x)*dx+(player.z-a.z)*dz;
  const start=along===0?Math.max(0,Math.min(length,projected)):0;
  if(along===0&&Math.hypot(a.x+dx*start-player.x,a.z+dz*start-player.z)>18)return 0;
  const first=(spacing*1.5-phase)%spacing;
  for(let d=first;d<length&&count<limit;d+=spacing){
   const ahead=along+d-start;
   if(ahead<4||ahead>range)continue;
   const x=a.x+dx*d,z=a.z+dz*d;
   if(Math.hypot(player.x-x,player.z-z)<3.6)continue;
   emit(count++,x,z,Math.atan2(-dx,-dz),ahead);
  }
  phase=(phase+length)%spacing;
  along+=length-start;
 }
 return count;
}

export function createRoadArrows(scene){
 const geometry=new T.BufferGeometry(),vertices=[],colors=[];
 function chevron(scale,y,tint){
  const color=new T.Color(tint);
  for(const sign of [-1,1]){
   const tip=[0,y,-.92*scale],wing=[sign*.98*scale,y,.02*scale];
   const base=[sign*.98*scale,y,.78*scale],middle=[0,y,-.16*scale];
   for(const p of [tip,wing,base,base,middle,tip]){
    vertices.push(...p);colors.push(color.r,color.g,color.b);
   }
  }
 }
 chevron(1.2,0,0x042636);chevron(1,.012,0x51f6ff);
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
 const arrows=new T.InstancedMesh(geometry,material,limit);
 arrows.name='Road guidance';
 arrows.instanceMatrix.setUsage(T.DynamicDrawUsage);
 arrows.frustumCulled=false;arrows.count=0;arrows.visible=false;
 scene.add(arrows);
 const pose=new T.Object3D();
 let first=null;
 function place(i,x,z,heading,ahead){
  if(i===0)first={x,z,heading};
  pose.position.set(x,.28,z);pose.rotation.y=heading;
  pose.scale.setScalar(Math.min(1,(range+5-ahead)/17));
  pose.updateMatrix();
  arrows.setMatrixAt(i,pose.matrix);
 }
 return {
  update(s,trace){
   first=null;
   arrows.count=sampleArrows(s,trace,place);
   arrows.visible=arrows.count>0;
   if(arrows.visible)arrows.instanceMatrix.needsUpdate=true;
  },
  stats:()=>({count:arrows.count,first})
 };
}
