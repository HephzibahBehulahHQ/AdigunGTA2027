// Fast first-leg diagnosis with the actual city-life traffic and building collisions.
// This does not certify browser controls, presentation, or complete mission success.
import fs from 'node:fs';
import {setHamburg,hub} from '../web/src/geography.js';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';
import {createCityLife} from '../web/src/city-life.js';
import {roadContact} from '../web/src/road-contact.js';
import {createRegionState,startRegionMission,tickRegion,toggleVehicle,STOPS} from '../web/src/hannover-mission.js';
import {actionPoint} from '../web/src/hannover-points.js';
import {routeKeys} from '../tests/hannover-driver.mjs';
const map=JSON.parse(fs.readFileSync(new URL('../public/maps/hannover.json',import.meta.url)));setHamburg(map);
const buildings=createHamburgColliders(map),prediction=createHamburgColliders(map),life=createCityLife(map,buildings);
const colliders=[...buildings,{contact:(s,old,dt)=>roadContact(life,s,old,dt),hit:(p,r,from)=>life.trafficHit(p,r,from)}];
const s=createRegionState(),samples=[];life.focus(s,true);startRegionMission(s);let keys=[];const dt=Number(process.env.HANNOVER_FRAME_STEP||.025);if(!Number.isFinite(dt)||dt<=0||dt>.15)throw Error('Frame step must be positive and at most .15');
const full=process.env.HANNOVER_FULL_JOB==='1';
function step(inputKeys){tickRegion(s,{up:inputKeys.includes('w'),down:inputKeys.includes('s'),left:inputKeys.includes('a'),right:inputKeys.includes('d'),brake:inputKeys.includes(' '),inspect:inputKeys.includes('e')},dt,colliders);life.update(dt,s);}
function drive(){const memory={life,clear:p=>!prediction.some(c=>c.hit(p,1.25))};for(let frame=0;frame<Math.ceil(Number(process.env.HANNOVER_MAX_SECONDS||900)/dt)&&s.expedition.phase==='route';frame++){
 if(dt>=.1||frame%4===0)keys=routeKeys(s,life.stats().carsSample,memory);step(keys);
 if(frame%400===0)samples.push({stage:s.expedition.stage,frame,index:s.mission?.index,x:s.x,z:s.z,vehicle:s.vehicle,remaining:s.expedition.remaining});}}
function walk(p,radius=1.5){for(let frame=0;frame<Math.ceil(50/dt)&&Math.hypot(s.x-p.x,s.z-p.z)>radius;frame++){step([...(p.x-s.x>.2?['d']:p.x-s.x<-.2?['a']:[]),...(p.z-s.z>.2?['s']:p.z-s.z<-.2?['w']:[])]);}step([]);if(Math.hypot(s.x-p.x,s.z-p.z)>radius+.01)throw Error('Foot approach blocked');}
let failure=null;try{for(let stage=0;stage<(full?3:1);stage++){drive();if(!full||s.expedition.phase!=='handoff')break;for(let i=0;i<200&&Math.abs(s.speed)>.3;i++)step([' ']);step([]);toggleVehicle(s,colliders);if(s.inCar)throw Error('Could not exit car');walk(hub(STOPS[stage]),3);walk(actionPoint(STOPS[stage]));for(let i=0;i<Math.ceil(2.2/dt);i++)step(['e']);if(s.expedition.visited.length!==stage+1)throw Error('Crew hold did not complete');if(stage<2){walk(hub(STOPS[stage]),3);walk({x:s.carX,z:s.carZ},7.5);toggleVehicle(s,colliders);if(!s.inCar)throw Error('Could not reenter car');}}}catch(error){failure=error.message;}

const report={recordedAt:new Date().toISOString(),frameStep:dt,scope:full?'Complete core crew job with actual ambient traffic; not browser acceptance':'First source leg with actual ambient traffic only; not full mission or browser acceptance',failure,passed:!failure&&(full?s.result?.won===true:s.expedition.phase==='handoff'),phase:s.expedition.phase,vehicle:s.vehicle,remaining:s.expedition.remaining,roadIndex:s.mission?.index,traffic:life.cars.length,walkers:life.people.length,result:s.result,visited:s.expedition.visited,hasToolkit:s.expedition.hasToolkit,cash:s.cash,player:{x:s.x,z:s.z,heading:s.heading,speed:s.speed},waypoints:s.mission?.points.slice(Math.max(0,s.mission.index-1),s.mission.index+2),nearbyCars:life.stats().carsSample.filter(c=>Math.hypot(c.x-s.x,c.z-s.z)<30),lastKeys:keys,samples};
fs.mkdirSync('test-results',{recursive:true});
fs.writeFileSync('test-results/hannover-traffic-diagnosis.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({...report,samples:report.samples.slice(-4)}));if(!report.passed)process.exitCode=1;
