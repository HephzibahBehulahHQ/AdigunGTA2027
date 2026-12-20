import {hamburg,nearestNode,point,roadInfo,routeBetween,routeLength} from './geography.js';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const valid=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z);
const copy=p=>({x:p.x,z:p.z});
const arrivalRadius=6, corridor=5;

function projection(p,a,b){
 const dx=b.x-a.x,dz=b.z-a.z;
 const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
 const x=a.x+t*dx,z=a.z+t*dz;
 return {x,z,distance:Math.hypot(p.x-x,p.z-z)};
}

// Keep the segment behind the player internally. A sparse road can be over
// 100 m long, so snapping to the nearest node can send a driver back half a block.
function plan(position,goal){
 const target=nearestNode(goal);
 if(target===null)return null;
 const {edge}=roadInfo(position);
 if(!edge)return null;
 // At Grunthalplatz a pedestrian way and three driving edges share the same
 // endpoint. roadInfo breaks ties by source order, not transport mode.
 if(edge.drive===false){
  const start=nearestNode(position);
  if(distance(position,point(start))>corridor)return null;
  const path=routeBetween(start,target);
  if(distance(goal,path.at(-1))>.001)path.push(copy(goal));
  return path;
 }
 const a=point(edge.a),b=point(edge.b),from=projection(position,a,b);
 const options=[];
 const starts=distance(from,a)<.001?[edge.a]:distance(from,b)<.001?[edge.b]:[edge.a,edge.b];
 for(const id of starts){
  const path=routeBetween(id,target);
  const cost=distance(from,path[0])+routeLength(path);
  if(distance(goal,path.at(-1))>.001)path.push(copy(goal));
  options.push({cost,path});
 }
 const path=options.sort((a,b)=>a.cost-b.cost)[0].path;
 // Start on the junction itself when the chosen route departs along the same
 // edge. Prepending its far end would create two opposite, overlapping legs.
 if(distance(from,path[0])>.001)path.unshift(copy(from));
 // A player away from the street needs to rejoin it before following the lane.
 if(from.distance>corridor){path.unshift(copy(position));path.approach=true;}
 return path;
}

function progress(position,path){
 let best=Infinity,index=0;
 for(let i=1;i<path.length;i++){
  const d=projection(position,path[i-1],path[i]).distance;
  if(d<best){best=d;index=i;}
 }
 // Retain genuine turns, even on densely split streets. Skip a reached vertex
 // and any duplicate coordinates, including when a single frame crossed several.
 while(index<path.length&&distance(position,path[index])<=1)index++;
 return {distance:best,index};
}

export function createFreeDriveRoute(){
 let map,destination,route,failedAt;
 function clear(){map=destination=route=failedAt=null;}
 function update(position,goal){
  const empty={points:[],arrived:false,issue:null};
  if(!goal){clear();return empty;}
  const unavailable={...empty,issue:'unreachable'};
  if(!valid(position)||!valid(goal)){clear();return unavailable;}
  if(distance(position,goal)<=arrivalRadius){clear();return {...empty,arrived:true};}
  const current=hamburg();
  if(map!==current||!destination||distance(goal,destination)>.001){
   clear();map=current;destination=copy(goal);
  }
  if(failedAt&&distance(position,failedAt)<1)return unavailable;
  let match=route&&progress(position,route);
  if(!match||match.distance>corridor){
   try{route=plan(position,goal);}
   catch(error){
    if(error.message!=='No connected Hamburg road route')throw error;
    route=null;
   }
   if(!route){failedAt=copy(position);return unavailable;}
   failedAt=null;match=progress(position,route);
  }
  return {...empty,points:route.slice(match.index)};
 }
 function trace(position,goal){
  const result=update(position,goal);
  if(!result.points.length)return null;
  const index=route.length-result.points.length;
  return {points:route,index:route.approach?Math.max(index,2):index};
 }
 return {update,clear,trace};
}
