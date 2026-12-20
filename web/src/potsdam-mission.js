import {reserveEnergy,restoreEnergy} from './vehicle-energy.js';
import {playerProfile,validProfile} from './world-travel.js';
import {createState,tick,toggleVehicle,distance} from './simulation.js';
import {hamburg,hub,routeBetween} from './geography.js';
export const REGION_SAVE='hb-adigungta2027-potsdam-v1';

export const STOPS=['hunter','nauen','brandenburg'];
export const BEACONS=[
 {name:'Jägertor',x:-32.42,z:45.04,pulse:2,offset:1,way:'671021509'},
 {name:'Nauener Tor',x:306.49,z:-61.25,pulse:3,offset:3,way:'28428568'},
 {name:'Brandenburger Tor',x:-344.45,z:386.57,pulse:4,offset:2,way:'1410049228'}
];
const initial=()=>({active:false,completed:false,stage:0,phase:'route',remaining:900,lit:[],pulse:1,offset:0,hold:0,wins:0,bestTime:null});
function reset(s){
 const {completed,wins,bestTime}=s.expedition;
 s.expedition={...initial(),completed,wins,bestTime};
}
export function createRegionState(){
 const s=createState();s.city='hamburg';s.story.completed=true;s.story.step=5;
 const [x,z]=hamburg().spawn;s.x=s.carX=x;s.z=s.carZ=z;
 const next=routeBetween(s,hub(STOPS[0])).find(p=>distance(s,p)>5);
 s.heading=s.carHeading=next?Math.atan2(x-next.x,z-next.z):0;
 s.expedition=initial();return s;
}
function route(s){const e=s.expedition,points=routeBetween(s.inCar?s:{x:s.carX,z:s.carZ},hub(STOPS[e.stage]));s.result=null;s.mission={id:1,title:'Potsdam',type:'delivery',checkpointRadius:3.5,points,index:0,remaining:e.remaining,elapsed:0,reward:0,holdRemaining:0,phase:'route'};}

export function startRegionMission(s){
 if(s.expedition.active)return false;
 reset(s);s.expedition.active=true;route(s);return true;
}
export function access(s){
 const e=s.expedition;
 if(!e.active)return 'free';
 if(e.phase==='route')return s.inCar?'route':'again';
 const car=s.inCar?s:{x:s.carX,z:s.carZ};
 if(distance(car,hub(STOPS[e.stage]))>25)return s.inCar?'park':'again';
 if(s.inCar)return Math.abs(s.speed)>.5?'park':'exit';
 return distance(s,BEACONS[e.stage])<2.6?'tune':'walk';
}
export function adjust(s,key,delta){
 if(access(s)!=='tune'||!['pulse','offset'].includes(key)||Math.abs(delta)!==1)return false;
 const e=s.expedition,base=key==='pulse'?1:0;
 e[key]=(e[key]-base+delta+4)%4+base;e.hold=0;return true;
}
export function aligned(e){
 const b=BEACONS[e.stage];return e.pulse===b.pulse&&e.offset===b.offset;
}
function complete(s){
 const e=s.expedition;
 e.lit.push(STOPS[e.stage]);e.hold=0;
 if(e.stage===STOPS.length-1){
  const reward=e.completed?0:1900;
  e.active=false;e.completed=true;e.wins++;
  e.bestTime=Math.min(e.bestTime??Infinity,900-e.remaining);
  s.cash+=reward;s.result={won:true,reward};
 }else{
  e.stage++;e.phase='route';e.pulse=1;e.offset=0;route(s);
 }
}
export function tickRegion(s,input,dt,colliders){
 if(!(dt>0)||!Number.isFinite(dt))return;
 const e=s.expedition;
 if(e.active)e.remaining=Math.max(0,e.remaining-dt);
 tick(s,input,dt,colliders);
 if(!e.active)return;
 if(!e.remaining||s.health<=0||s.vehicle<=0||s.result&&!s.result.won){
  e.active=false;e.hold=0;s.mission=null;s.result={won:false,reward:0};return;
 }
 if(s.result?.won){s.result=null;e.phase='tune';}
 if(s.mission)s.mission.remaining=e.remaining;
 e.hold=input.sync&&access(s)==='tune'&&aligned(e)&&Math.abs(s.speed)<.05?e.hold+dt:0;
 if(e.hold>=2-1e-8)complete(s);
}
export function recoverRegion(s){
 reserveEnergy(s);const fresh=createRegionState();
 for(const key of ['x','z','carX','carZ','heading','carHeading','speed','health','vehicle','inCar','wanted','police','rivals','result','mission'])s[key]=fresh[key];
 reset(s);
}
export function regionSnapshot(s){return {version:1,region:'potsdam',player:Object.fromEntries(['x','z','carX','carZ','heading','carHeading','health','vehicle','cash','inCar','armor','car','owned','energy','tuning','language','voiceLanguage'].map(k=>[k,structuredClone(s[k])])),expedition:{...s.expedition,lit:[...s.expedition.lit],hold:0}};}
export function restoreRegion(value){try{if(value?.version!==1||value.region!=='potsdam')return null;const p=value.player,e=value.expedition,s=createRegionState(),[min,max]=hamburg().bounds;if(!p||!e)return null;for(const k of ['x','carX'])if(!Number.isFinite(p[k])||p[k]<min[0]||p[k]>max[0])return null;for(const k of ['z','carZ'])if(!Number.isFinite(p[k])||p[k]<min[1]||p[k]>max[1])return null;for(const k of ['heading','carHeading','health','vehicle','cash'])if(!Number.isFinite(p[k]))return null;if(p.health<0||p.health>100||p.vehicle<0||p.vehicle>100||p.cash<0||p.cash>1e9||typeof p.inCar!=='boolean'||typeof e.active!=='boolean'||typeof e.completed!=='boolean'||!Number.isInteger(e.stage)||e.stage<0||e.stage>=STOPS.length||!['route','tune'].includes(e.phase)||!Number.isFinite(e.remaining)||e.remaining<0||e.remaining>900||e.active&&(e.remaining<=0||p.health<=0||p.vehicle<=0))return null;if(!Array.isArray(e.lit)||e.lit.length>3||e.lit.some((id,i)=>id!==STOPS[i])||e.lit.length!==(e.lit.length===3?3:e.stage)||e.lit.length===3&&(!e.completed||e.active||e.stage!==2))return null;if(!Number.isSafeInteger(e.wins)||e.wins<0||e.completed!==(e.wins>0))return null;
 if(!e.wins?e.bestTime!==null:(!Number.isFinite(e.bestTime)||e.bestTime<=0||e.bestTime>900))return null;
 if(!Number.isInteger(e.pulse)||e.pulse<1||e.pulse>4||!Number.isInteger(e.offset)||e.offset<0||e.offset>3)return null;
 const profile={...playerProfile(s),...Object.fromEntries(['cash','health','vehicle','armor','car','owned','energy','tuning','language','voiceLanguage'].filter(k=>p[k]!==undefined).map(k=>[k,p[k]]))};if(!validProfile(profile))return null;profile.energy=restoreEnergy(profile.energy);Object.assign(s,Object.fromEntries(['x','z','carX','carZ','heading','carHeading','inCar'].map(k=>[k,p[k]])),profile);s.expedition={active:e.active,completed:e.completed,stage:e.stage,phase:e.phase,remaining:e.remaining,lit:[...e.lit],wins:e.wins,bestTime:e.bestTime,pulse:e.pulse,offset:e.offset,hold:0};if(e.active&&e.phase==='route')route(s);return s;}catch{return null;}}
export {toggleVehicle};
