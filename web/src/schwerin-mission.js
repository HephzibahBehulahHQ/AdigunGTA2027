import {reserveEnergy,restoreEnergy} from './vehicle-energy.js';
import {playerProfile,validProfile} from './world-travel.js';
import {createState,tick,toggleVehicle,distance} from './simulation.js';
import {hamburg,hub,routeBetween} from './geography.js';
export const REGION_SAVE='hb-adigungta2027-schwerin-v1';
export const STOPS=['station','lake','palace'];
export function createRegionState(){const s=createState();s.city='hamburg';s.story.completed=true;s.story.step=5;const [x,z]=hamburg().spawn;s.x=s.carX=x;s.z=s.carZ=z;const path=routeBetween(s,hub(STOPS[1])),next=path.find(p=>distance(s,p)>5);s.heading=s.carHeading=next?Math.atan2(-(next.x-x),-(next.z-z)):0;s.expedition={active:false,completed:false,stage:0,phase:'route',remaining:900,shots:[]};return s;}
function route(s){const e=s.expedition,points=routeBetween(s.inCar?s:{x:s.carX,z:s.carZ},hub(STOPS[e.stage]));s.result=null;s.mission={id:1,title:'Schwerin',type:'delivery',checkpointRadius:3.5,points,index:0,remaining:e.remaining,elapsed:0,reward:0,holdRemaining:0,phase:'route'};}
export function startRegionMission(s){if(s.expedition.active)return false;s.expedition={...s.expedition,active:true,stage:0,phase:'route',remaining:900,shots:[]};route(s);return true;}
export function cameraAccess(s){
 const e=s.expedition;
 if(!e.active||e.phase!=='photo')return 'route';
 const stop=hub(STOPS[e.stage]);
 if(distance(s,stop)>18)return 'near';
 if(s.inCar)return Math.abs(s.speed)>.5?'park':'exit';
 if(distance({x:s.carX,z:s.carZ},stop)>25)return 'park';
 return 'camera';
}
export const framed=angle=>Number.isFinite(angle)&&Math.abs(angle)<=.05;
export function submitPhoto(s,angle){
 if(cameraAccess(s)!=='camera'||!framed(angle))return false;
 const e=s.expedition;
 e.shots.push(STOPS[e.stage]);
 if(e.stage===STOPS.length-1){
  const reward=e.completed?0:1750;
  e.active=false;e.completed=true;s.cash+=reward;s.result={won:true,reward};
 }else{e.stage++;e.phase='route';route(s);}
 return true;
}
export function tickRegion(s,input,dt,colliders){
 const e=s.expedition;
 if(e.active)e.remaining=Math.max(0,e.remaining-dt);
 tick(s,input,dt,colliders);
 if(!e.active)return;
 if(!e.remaining||s.health<=0||s.vehicle<=0||s.result&&!s.result.won){
  e.active=false;s.mission=null;s.result={won:false,reward:0};return;
 }
 if(s.result?.won){s.result=null;e.phase='photo';}
 if(s.mission)s.mission.remaining=e.remaining;
}
export function recoverRegion(s){reserveEnergy(s);const fresh=createRegionState();for(const key of ['x','z','carX','carZ','heading','carHeading','speed','health','vehicle','inCar','wanted','police','rivals','result','mission'])s[key]=fresh[key];s.expedition={...s.expedition,active:false,stage:0,phase:'route',remaining:900,shots:[]};}
export function regionSnapshot(s){return {version:1,region:'schwerin',player:Object.fromEntries(['x','z','carX','carZ','heading','carHeading','health','vehicle','cash','inCar','armor','car','owned','energy','tuning','language','voiceLanguage'].map(k=>[k,structuredClone(s[k])])),expedition:{...s.expedition,shots:[...s.expedition.shots]}};}
export function restoreRegion(value){try{if(value?.version!==1||value.region!=='schwerin')return null;const p=value.player,e=value.expedition,s=createRegionState(),[min,max]=hamburg().bounds;if(!p||!e)return null;for(const k of ['x','carX'])if(!Number.isFinite(p[k])||p[k]<min[0]||p[k]>max[0])return null;for(const k of ['z','carZ'])if(!Number.isFinite(p[k])||p[k]<min[1]||p[k]>max[1])return null;for(const k of ['heading','carHeading','health','vehicle','cash'])if(!Number.isFinite(p[k]))return null;if(p.health<0||p.health>100||p.vehicle<0||p.vehicle>100||p.cash<0||p.cash>1e9||typeof p.inCar!=='boolean'||typeof e.active!=='boolean'||typeof e.completed!=='boolean'||!Number.isInteger(e.stage)||e.stage<0||e.stage>=STOPS.length||!['route','photo'].includes(e.phase)||!Number.isFinite(e.remaining)||e.remaining<0||e.remaining>900||e.active&&(e.remaining<=0||p.health<=0||p.vehicle<=0))return null;if(!Array.isArray(e.shots)||e.shots.length>3||e.shots.some((id,i)=>id!==STOPS[i])||e.shots.length!==(e.shots.length===3?3:e.stage)||e.shots.length===3&&(!e.completed||e.active||e.stage!==2))return null;const profile={...playerProfile(s),...Object.fromEntries(['cash','health','vehicle','armor','car','owned','energy','tuning','language','voiceLanguage'].filter(k=>p[k]!==undefined).map(k=>[k,p[k]]))};if(!validProfile(profile))return null;profile.energy=restoreEnergy(profile.energy);Object.assign(s,Object.fromEntries(['x','z','carX','carZ','heading','carHeading','inCar'].map(k=>[k,p[k]])),profile);s.expedition={active:e.active,completed:e.completed,stage:e.stage,phase:e.phase,remaining:e.remaining,shots:[...e.shots]};if(e.active&&e.phase==='route')route(s);return s;}catch{return null;}}
export {toggleVehicle};
