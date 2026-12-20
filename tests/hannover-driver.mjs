import {roadContact} from '../web/src/road-contact.js';
// Input-only driver. Follow the actual centre checkpoint on close/tight streets;
// a fixed lane offset can leave a strict 3.5m checkpoint outside a turn's orbit.
export function routeKeys(s,cars,memory){
 if(memory.life)return trafficKeys(s,memory);
 if(!memory.initialized){const end=s.mission.points.at(-1),angle=Math.atan2(-(end.x-s.x),-(end.z-s.z));memory.reverse=Math.abs(Math.atan2(Math.sin(angle-s.heading),Math.cos(angle-s.heading)))>1.8;memory.initialized=true;}
 const elapsed=memory.remaining===undefined?0:Math.max(0,memory.remaining-s.expedition.remaining);memory.remaining=s.expedition.remaining;memory.stopped=Math.abs(s.speed)<.5?(memory.stopped||0)+elapsed:0;
 memory.trail||=[];const previous=memory.trail.at(-1);if(!previous||Math.hypot(s.x-previous.x,s.z-previous.z)>2){memory.trail.push({x:s.x,z:s.z});if(memory.trail.length>40)memory.trail.shift();}
 if(memory.escape&&(s.expedition.remaining<memory.escapeUntil||Math.hypot(s.x-memory.escape.x,s.z-memory.escape.z)<1.5))memory.escape=null;
 // At tangent contact a safe forward sample can gain only millimetres.
 // Match trafficHit's separation epsilon so reversing into a queue isn't
 // selected when the other direction already increases the clearance.
 const corridorClear=point=>{for(let i=1;i<=12;i++){const t=i/12,q={x:s.x+(point.x-s.x)*t,z:s.z+(point.z-s.z)*t};if(memory.clear&&!memory.clear(q))return false;if(cars.some(c=>{const before=Math.hypot(s.x-c.x,s.z-c.z),distance=Math.hypot(q.x-c.x,q.z-c.z);return distance<2.7&&distance<=before+1e-8;}))return false;}return true;};
 if(!memory.escape&&memory.stopped>3){memory.stopped=0;const goal=s.mission.points[s.mission.index],candidates=[...[...memory.trail].reverse().filter(p=>Math.hypot(s.x-p.x,s.z-p.z)>5&&Math.hypot(s.x-p.x,s.z-p.z)<10),...Array.from({length:16},(_,i)=>({x:s.x+Math.sin(i*Math.PI/8)*8,z:s.z+Math.cos(i*Math.PI/8)*8}))].filter(corridorClear);candidates.sort((a,b)=>Math.hypot(a.x-goal.x,a.z-goal.z)-Math.hypot(b.x-goal.x,b.z-goal.z));memory.escape=candidates[0];memory.escapeUntil=s.expedition.remaining-4;}
 if(memory.escape){const p=memory.escape,angle=Math.atan2(-(p.x-s.x),-(p.z-s.z));let reverse=Math.abs(Math.atan2(Math.sin(angle-s.heading),Math.cos(angle-s.heading)))>1.8;const front={x:s.x-Math.sin(s.heading)*.8,z:s.z-Math.cos(s.heading)*.8},back={x:s.x+Math.sin(s.heading)*.8,z:s.z+Math.cos(s.heading)*.8};if(!corridorClear(reverse?back:front)&&corridorClear(reverse?front:back))reverse=!reverse;const desired=angle+(reverse?Math.PI:0),error=Math.atan2(Math.sin(desired-s.heading),Math.cos(desired-s.heading)),v=s.speed*(reverse?-1:1),keys=[];if(v<-.5||v>6)keys.push(' ');else if(v<5)keys.push(reverse?'s':'w');if(reverse?error<-.04:error>.04)keys.push('a');if(reverse?error>.04:error<-.04)keys.push('d');if(Math.abs(error)>.3&&!keys.includes(' '))keys.push(' ');return keys;}

 const reverse=memory.reverse,p=s.mission.points[s.mission.index],before=s.mission.points[Math.max(0,s.mission.index-1)],after=s.mission.points[Math.min(s.mission.points.length-1,s.mission.index+1)],a=s.mission.index?before:p,b=s.mission.index?p:after,len=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=-(b.z-a.z)/len,nz=(b.x-a.x)/len;
 let target=p,avoiding=false;
 const direction=reverse?-1:1,fx=-Math.sin(s.heading)*direction,fz=-Math.cos(s.heading)*direction,dx=(b.x-a.x)/len,dz=(b.z-a.z)/len;
 const obstacle=cars.map(c=>({...c,ahead:(c.x-s.x)*fx+(c.z-s.z)*fz,lateral:Math.abs(-(c.x-s.x)*fz+(c.z-s.z)*fx)})).filter(c=>c.ahead>0&&c.ahead<25&&c.lateral<3.5).sort((a,b)=>a.ahead-b.ahead)[0];
 if(obstacle){const along=(obstacle.x-a.x)*dx+(obstacle.z-a.z)*dz,center={x:a.x+dx*along,z:a.z+dz*along};
 const candidates=[2.6,-2.6,2.8,-2.8,3.2,-3.2].map(offset=>({mid:{x:center.x+nx*offset,z:center.z+nz*offset},point:{x:center.x+dx*6+nx*offset,z:center.z+dz*6+nz*offset}})).filter(q=>(!memory.clear||memory.clear(q.mid)&&memory.clear(q.point))&&cars.every(c=>Math.hypot(c.x-q.mid.x,c.z-q.mid.z)>2.55&&Math.hypot(c.x-q.point.x,c.z-q.point.z)>2.55)&&corridorClear(q.point));candidates.sort((a,b)=>Math.hypot(a.point.x-s.x,a.point.z-s.z)-Math.hypot(b.point.x-s.x,b.point.z-s.z));if(candidates.length){target=candidates[0].point;avoiding=true;}}

 const desired=Math.atan2(-(target.x-s.x),-(target.z-s.z))+(reverse?Math.PI:0),error=Math.atan2(Math.sin(desired-s.heading),Math.cos(desired-s.heading));let speed=Math.abs(error)>.8?4:Math.abs(error)>.3?8:24;if(avoiding)speed=Math.min(speed,5);

 for(const c of cars){const x=c.x-s.x,z=c.z-s.z,ahead=x*fx+z*fz,lateral=Math.abs(-x*fz+z*fx);if(!avoiding&&ahead>0&&ahead<Math.max(10,Math.abs(s.speed)*2)&&lateral<2.8)speed=Math.min(speed,Math.max(0,(ahead-5)*.8));}
 const keys=[];if(reverse?s.speed>-speed+1:s.speed<speed-1)keys.push(reverse?'s':'w');if(reverse?s.speed<-speed-1:s.speed>speed+1)keys.push(' ');if(reverse?error<-.04:error>.04)keys.push('a');if(reverse?error>.04:error<-.04)keys.push('d');if(Math.abs(error)>.3&&!keys.includes(' '))keys.push(' ');return keys;
}

// Short vehicle arcs in both gears let the driver back out of a blocked lane.
// Each arc is checked against the same swept footprints as the renderer.
function trafficKeys(s,m){
 const target=s.mission.points[s.mission.index];
 const distance=p=>Math.hypot(target.x-p.x,target.z-p.z);
 const near=a=>Math.hypot(s.x-a.x,s.z-a.z)<26;
 const scene={cars:m.life.cars.filter(near),people:m.life.people.filter(near)};
 const pathReady=p=>distance(p)<2.6;
 // A clear 0.4 m search endpoint can lie beyond a narrow building contact.
 // Check the immediately departing footprint with the same native clearance
 // predicate before accepting an arc; never steer through that contact.
 const hit=(p,before)=>{const distance=Math.hypot(p.x-before.x,p.z-before.z),part=distance?Math.min(.025/distance,1):1;const first={x:before.x+(p.x-before.x)*part,z:before.z+(p.z-before.z)*part};return !m.clear(first)||!m.clear(p)||roadContact(scene,p,before,.025);};
 const root={x:s.x,z:s.z,heading:s.heading,cost:0,depth:0,gear:Math.sign(s.speed)};
 const queue=[root],seen=new Set();
 let best=null,least=Infinity;
 for(let iteration=0;iteration<220&&queue.length;iteration++){
  const p=queue.pop();
  if(p.depth>0&&(pathReady(p)||p.depth>=8)){best=p;break;}
  for(const gear of [1,-1])for(const turn of [0,1,-1]){
   let q=p;
   for(let j=0;j<4;j++){
    const heading=q.heading+.4*gear*turn*2.6/12;
    const next={x:q.x-Math.sin(heading)*.4*gear,z:q.z-Math.cos(heading)*.4*gear,heading,inCar:true};
    if(hit(next,q)){q=null;break;}
    q=next;
   }
   if(!q)continue;
   const cell=[Math.round(q.x),Math.round(q.z),Math.round(Math.sin(q.heading)*4),Math.round(Math.cos(q.heading)*4),gear].join(',');
   if(seen.has(cell))continue;
   seen.add(cell);
   q.gear=gear;q.depth=p.depth+1;q.first=p.first||{gear,turn};
   q.cost=p.cost+1.6+(p.gear&&gear!==p.gear?1.7:0)+Math.abs(turn)*.05;
   const angle=Math.atan2(q.x-target.x,q.z-target.z)-q.heading;
   q.rank=q.cost+distance(q)*1.6+(1-gear*Math.cos(angle))*1.6;
   if(distance(q)<least){least=distance(q);best=q;}
   let index=queue.length;
   while(index&&queue[index-1].rank<q.rank)index--;
   queue.splice(index,0,q);
  }
 }
 if(!best)return [' '];
 const {gear,turn}=best.first;
 const keys=turn?[turn>0?'a':'d']:[];
 const speed=s.speed*gear;
 if(speed<5)keys.push(gear>0?'w':'s');
 else if(speed>7)keys.push(' ');
 return keys;
}
