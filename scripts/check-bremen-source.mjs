// Source preparation check, not a mission or a published region entry.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createState,tick,toggleVehicle,distance} from '../web/src/simulation.js';
import {setHamburg,hub,routeBetween} from '../web/src/geography.js';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';
export function checkBremenSource(map) {
 setHamburg(map);
 const colliders=createHamburgColliders(map),s=createState();s.city='hamburg';
 [s.x,s.z]=map.spawn;s.carX=s.x;s.carZ=s.z;
 const legs=[];
 for(const goal of ['ostertor','tiefer','wall']) {
  const points=routeBetween(s,hub(goal)),next=points.find(p=>distance(s,p)>5);
  assert.ok(points.length>1,'Source stops must be connected');
  if(legs.length===0&&next)s.heading=s.carHeading=Math.atan2(-(next.x-s.x),-(next.z-s.z));
  s.result=null;
  s.mission={id:1,title:'Source route feasibility only',type:'delivery',checkpointRadius:3.5,points,index:0,remaining:900,elapsed:0,reward:0,holdRemaining:0,phase:'route'};
  const last=points.at(-1),angle=Math.atan2(-(last.x-s.x),-(last.z-s.z));
  const reverse=Math.abs(Math.atan2(Math.sin(angle-s.heading),Math.cos(angle-s.heading)))>1.8;
  let frames=0;
  while(s.mission&&frames++<40000) {
   const target=s.mission.points[s.mission.index];if(!target)break;
   const desired=Math.atan2(-(target.x-s.x),-(target.z-s.z))+(reverse?Math.PI:0);
   const error=Math.atan2(Math.sin(desired-s.heading),Math.cos(desired-s.heading));
   const speed=Math.abs(error)>.8?4:Math.abs(error)>.3?8:24;
   tick(s,reverse?{down:s.speed>-speed+1,brake:s.speed<-speed-1,left:error<-.04,right:error>.04}:{up:s.speed<speed-1,brake:s.speed>speed+1,left:error>.04,right:error<-.04},.025,colliders);
  }
  assert.equal(s.result?.won,true,'Input-driven source leg failed: '+goal);
  for(let i=0;i<100;i++)tick(s,{brake:true},.025,colliders);
  toggleVehicle(s);assert.equal(s.inCar,false);
  const footDistance=distance(s,hub(goal)),blocked=colliders.some(c=>c.hit(s,.5));
  assert.ok(footDistance<18,'Parked exit must reach the source hub');assert.equal(blocked,false,'Vehicle exit must be outside collision geometry');
  legs.push({to:goal,frames,footDistance,exitInsideCollider:blocked,vehicle:s.vehicle});
  toggleVehicle(s);assert.equal(s.inCar,true);
 }
 return {status:'Source driving feasibility only; no Bremen mission, menu entry or published destination',legs};
}
if(process.argv[1]===fileURLToPath(import.meta.url)) {
 const bytes=fs.readFileSync(new URL('../public/maps/bremen.json',import.meta.url));
 const result={checkedAt:new Date().toISOString(),mapSha256:createHash('sha256').update(bytes).digest('hex'),...checkBremenSource(JSON.parse(bytes))};
 fs.writeFileSync(new URL('../docs/geography/bremen-driving.json',import.meta.url),JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify(result));
}
