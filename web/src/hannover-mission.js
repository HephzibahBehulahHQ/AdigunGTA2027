import {findVehicleExit} from './vehicle-access.js';
import {reserveEnergy,restoreEnergy} from './vehicle-energy.js';
import {playerProfile,validProfile,profileFields,regionFields} from './world-travel.js';
import {createState,tick,toggleVehicle as baseToggleVehicle,distance} from './simulation.js';
import {hamburg,hub,routeBetween} from './geography.js';
import {actionPoint} from './hannover-points.js';
export const REGION_SAVE='hephzibah-behulah-adigun-hannover-v1';
export const STOPS=['schiffgraben','friederiken','ufer'];
export const BRIEF={
 en:'I am Oluwole, your Hannover coordinator. Isaac, start at Am Hohen Ufer. Recover the crew toolbox at the Schiffgraben road access, deliver it to Friederikenplatz and return to Am Hohen Ufer to report. Park beside each gold marker, leave the car with F, walk beside the case or crew point and hold E for two seconds without moving. The toolbox travels with you until delivery. You have fifteen minutes. First completion pays eighteen hundred; replays pay nothing. This is a fictional crew job on a bounded real street map, not work for a real public institution.',
 de:'Ich bin Oluwole, dein Koordinator in Hannover. Isaac, starte an der Straße Am Hohen Ufer. Hole den Werkzeugkoffer an der Straßenzufahrt Schiffgraben ab, bringe ihn zum Friederikenplatz und kehre zur Straße Am Hohen Ufer zurück, um Bericht zu erstatten. Parke an jeder Goldmarkierung, steige mit F aus, gehe zum Koffer oder Treffpunkt und halte E zwei Sekunden lang, ohne dich zu bewegen. Der Koffer bleibt bis zur Übergabe bei dir. Du hast fünfzehn Minuten. Der erste Abschluss bringt achtzehnhundert; Wiederholungen zahlen nichts. Dies ist ein fiktiver Auftrag auf einem begrenzten echten Straßenausschnitt, kein Auftrag einer echten öffentlichen Einrichtung.',
 yo:'Èmi ni Oluwole, olùdarí iṣẹ́ rẹ ní Hannover. Isaac, bẹ̀rẹ̀ ní Am Hohen Ufer. Gba àpótí irinṣẹ́ ẹgbẹ́ ní ọ̀nà ìwọlé Schiffgraben, gbé e lọ sí Friederikenplatz, kí o padà sí Am Hohen Ufer láti jábọ̀. Dúró lẹ́gbẹ̀ẹ́ àmì wúrà, jáde pẹ̀lú F, rìn sí àpótí tàbí ibi ìpàdé, kí o di E mú fún ìṣẹ́jú-àáyá méjì láìrìn. Àpótí náà wà lọ́wọ́ rẹ títí di ìgbà tí o bá fi lé wọn lọ́wọ́. O ní ìṣẹ́jú mẹ́ẹ̀ẹ́dógún. Ìparí àkọ́kọ́ san ẹgbẹ̀rún kan àti ọgọ́rùn-ún mẹ́jọ; ìtúnṣe iṣẹ́ kò san owó. Iṣẹ́ àròsọ ni lórí máàpù ojú-ọ̀nà gidi tó ní ààlà, kì í ṣe iṣẹ́ ilé iṣẹ́ ìjọba gidi.',
 pcm:'Na Oluwole, your Hannover coordinator. Isaac, start for Am Hohen Ufer. Collect the crew toolbox for Schiffgraben road access, deliver am for Friederikenplatz and return Am Hohen Ufer to report. Park near each gold marker, comot motor with F, walk near the case or crew point and hold E for two seconds without moving. The toolbox go follow you until delivery. You get fifteen minutes. First finish pays eighteen hundred; replay no pay. Na fictional crew work for bounded real street map, no be work for any real public institution.'
};
function freshJob(completed=false){return {active:false,completed,stage:0,phase:'route',remaining:900,progress:0,visited:[],hasToolkit:false};}
export function createRegionState(){const s=createState();s.city='hamburg';s.story.completed=true;s.story.step=5;const[x,z]=hamburg().spawn;s.x=s.carX=x;s.z=s.carZ=z;const next=routeBetween(s,hub(STOPS[0])).find(p=>distance(s,p)>5);s.heading=s.carHeading=next?Math.atan2(-(next.x-x),-(next.z-z)):0;s.expedition=freshJob();return s;}
function route(s){const e=s.expedition;s.result=null;s.mission={id:1,title:'Leine toolkit return',type:'delivery',checkpointRadius:3.5,points:routeBetween(s.inCar?s:{x:s.carX,z:s.carZ},hub(STOPS[e.stage])),index:0,remaining:e.remaining,elapsed:0,reward:0,holdRemaining:0,phase:'route'};}
export function startRegionMission(s){if(s.expedition.active)return false;if(s.expedition.phase==='failed'||s.health<=0||s.vehicle<=0)recoverRegion(s);s.expedition=freshJob(s.expedition.completed);s.expedition.active=true;route(s);return true;}
export function regionHandoff(s){const e=s.expedition;if(!e.active||e.phase!=='handoff')return 'location';if(distance({x:s.carX,z:s.carZ},hub(STOPS[e.stage]))>=25||s.inCar&&Math.abs(s.speed)>.5)return 'park';if(s.inCar)return 'exit';if(distance(s,actionPoint(STOPS[e.stage]))>=3)return 'location';if(Math.abs(s.speed)>.5)return 'still';if(e.hasToolkit!==(e.stage===1))return 'cargo';return 'hold';}
function step(s,input,dt,colliders){const e=s.expedition;if(e.active)e.remaining=Math.max(0,e.remaining-dt);tick(s,input,dt,colliders);if(!e.active)return;
 if(e.remaining===0||s.health<=0||s.vehicle<=0||s.result&&!s.result.won){e.active=false;e.phase='failed';e.progress=0;e.hasToolkit=false;s.mission=null;s.result={won:false,reason:e.remaining===0?'Deadline expired.':'Vehicle or player disabled.',reward:0};return;}
 if(s.result?.won){s.result=null;e.phase='handoff';}if(s.mission)s.mission.remaining=e.remaining;if(e.phase!=='handoff')return;
 const stationary=!input.up&&!input.down&&!input.left&&!input.right;if(input.inspect&&stationary&&regionHandoff(s)==='hold')e.progress=Math.min(2,e.progress+dt);else e.progress=0;if(e.progress<2)return;
 e.visited.push(STOPS[e.stage]);e.progress=0;if(e.stage===0)e.hasToolkit=true;if(e.stage===1)e.hasToolkit=false;
 if(e.stage===2){const reward=e.completed?0:1800;e.completed=true;e.active=false;e.phase='complete';s.cash+=reward;s.result={won:true,reason:'Toolbox returned. Leine round complete.',reward};}else{e.stage++;e.phase='route';route(s);}
}
export function tickRegion(s,input={},dt=0,colliders=[]){if(!Number.isFinite(dt)||dt<=0)return;let left=Math.min(dt,.25);while(left>1e-8){const d=Math.min(left,.025);step(s,input,d,colliders);left-=d;}}
export function recoverRegion(s){reserveEnergy(s);const fresh=createRegionState();for(const k of ['x','z','carX','carZ','heading','carHeading','speed','health','vehicle','inCar','wanted','police','rivals','result','mission'])s[k]=fresh[k];s.expedition=freshJob(s.expedition.completed);}
export function regionSnapshot(s){return {version:1,region:'hannover',player:Object.fromEntries(regionFields.map(k=>[k,structuredClone(s[k])])),expedition:{...s.expedition,visited:[...s.expedition.visited]}};}
export function restoreRegion(value){try{
 if(value?.version!==1||value.region!=='hannover')return null;const p=value.player,e=value.expedition,s=createRegionState(),[min,max]=hamburg().bounds;if(!p||!e)return null;
 for(const k of ['x','carX'])if(!Number.isFinite(p[k])||p[k]<min[0]||p[k]>max[0])return null;for(const k of ['z','carZ'])if(!Number.isFinite(p[k])||p[k]<min[1]||p[k]>max[1])return null;
 for(const k of ['heading','carHeading','health','vehicle','cash'])if(!Number.isFinite(p[k]))return null;
 if(typeof p.inCar!=='boolean'||typeof e.active!=='boolean'||typeof e.completed!=='boolean'||typeof e.hasToolkit!=='boolean'||!Number.isInteger(e.stage)||e.stage<0||e.stage>2||!['route','handoff','failed','complete'].includes(e.phase)||!Number.isFinite(e.remaining)||e.remaining<0||e.remaining>900||!Number.isFinite(e.progress)||e.progress<0||e.progress>=2||!Array.isArray(e.visited)||Array.from(e.visited).some((id,i)=>id!==STOPS[i]))return null;
 if(e.active){if(!['route','handoff'].includes(e.phase)||e.remaining<=0||p.health<=0||p.vehicle<=0||e.visited.length!==e.stage||e.hasToolkit!==(e.stage===1))return null;}
 else{if(e.progress!==0||e.hasToolkit)return null;if(e.phase==='route'&&(e.stage!==0||e.visited.length!==0)||e.phase==='handoff')return null;if(e.phase==='failed'&&(e.visited.length!==e.stage||e.remaining>0&&p.health>0&&p.vehicle>0))return null;if(e.phase==='complete'&&(!e.completed||e.stage!==2||e.visited.length!==3||e.remaining<=0))return null;}
 if(e.phase!=='handoff'&&e.progress!==0||e.progress>0&&(p.inCar||distance(p,actionPoint(STOPS[e.stage]))>=3||distance({x:p.carX,z:p.carZ},hub(STOPS[e.stage]))>=25))return null;
 const profile={...playerProfile(s),...Object.fromEntries(profileFields.filter(k=>p[k]!==undefined).map(k=>[k,p[k]]))};if(!validProfile(profile))return null;profile.energy=restoreEnergy(profile.energy);Object.assign(s,Object.fromEntries(['x','z','carX','carZ','heading','carHeading','inCar'].map(k=>[k,p[k]])),profile);s.expedition={active:e.active,completed:e.completed,stage:e.stage,phase:e.phase,remaining:e.remaining,progress:e.progress,visited:[...e.visited],hasToolkit:e.hasToolkit};if(e.active&&e.phase==='route')route(s);if(e.phase==='failed')s.result={won:false,reason:e.remaining===0?'Deadline expired.':'Vehicle or player disabled.',reward:0};return s;
 }catch{return null;}}
// A fixed sideways exit can place a player inside a nearby source building.
export function toggleVehicle(s,colliders=[]){
 if(!s.inCar||Math.abs(s.speed)>4||!colliders.length)return baseToggleVehicle(s);
 const point=findVehicleExit(s,colliders,hamburg().bounds);if(point){const message=baseToggleVehicle(s);s.x=point.x;s.z=point.z;return message;}
 return 'blocked';
}
