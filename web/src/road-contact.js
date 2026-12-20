// Half extents of the shared 3.6 × 8 m shell at the city renderer's scales.
const width=1.8*.65,length=4*.65,carWidth=1.8*.6,carLength=4*.6;
const walkerRadius=.3;

// Clip the entire translation against each separating axis. The simulation
// applies steering before translation, so the heading is fixed during a step.
function entryTime(player,old,actor,walker,padding=0){
 const dx=old.x-actor.x,dz=old.z-actor.z;
 const vx=player.x-old.x,vz=player.z-old.z;
 if(Math.abs(dx)>6+Math.abs(vx)||Math.abs(dz)>6+Math.abs(vz))return Infinity;
 const c=Math.cos(player.heading??0),s=Math.sin(player.heading??0);
 const x=dx*c-dz*s,z=dx*s+dz*c,u=vx*c-vz*s,v=vx*s+vz*c;
 let enter=-Infinity,exit=Infinity;
 function clip(offset,delta,radius){
  if(Math.abs(delta)<1e-12)return Math.abs(offset)<radius;
  const center=-offset/delta,span=radius/Math.abs(delta);
  enter=Math.max(enter,center-span);
  exit=Math.min(exit,center+span);
  return enter<exit&&exit>0&&enter<=1;
 }
 if(walker){
  const r=walkerRadius+padding;
  if(!clip(x,u,width+r)||!clip(z,v,length+r))return Infinity;
  // Trim the corners of the expanded box to match a round walking body.
  const diagonal=width+length+Math.SQRT2*r;
  if(!clip(x+z,u+v,diagonal)||!clip(x-z,u-v,diagonal))return Infinity;
 }else{
  const angle=(actor.heading??0)-(player.heading??0);
  const cos=Math.cos(angle),sin=Math.sin(angle),a=Math.abs(cos),b=Math.abs(sin);
  if(!clip(x,u,width+a*carWidth+b*carLength)||
     !clip(z,v,length+b*carWidth+a*carLength)||
     !clip(x*cos-z*sin,u*cos-v*sin,carWidth+a*width+b*length)||
     !clip(x*sin+z*cos,u*sin+v*cos,carLength+b*width+a*length))return Infinity;
 }
 // Permit even a tiny separating move from an existing overlap, but never
 // allow a step that initially moves deeper and exits through the far side.
 if(enter<=0&&(vx||vz)&&dx*vx+dz*vz>=0)return Infinity;
 return Math.max(0,enter);
}

// Static probes used by the ambient simulation before it advances an actor.
export function playerFootprint(player,actor,walker){
 return entryTime(player,player,actor,walker,walker ? .15 : 0)===0;
}

// Compare against the actual, current poses. Ambient motion is advanced
// separately and can stop or turn, so don't extrapolate those poses here.
export function roadContact(life,s,old,dt){
 if(!s?.inCar||!old||!(dt>0)||s.x===old.x&&s.z===old.z)return null;
 let first=Infinity,result=null;
 for(const p of life.people){
  const t=entryTime(s,old,p,true);
  if(t<first){first=t;result='pedestrian';}
 }
 for(const car of life.cars){
  const t=entryTime(s,old,car,false);
  if(t<first){first=t;result='traffic';}
 }
 return result;
}
