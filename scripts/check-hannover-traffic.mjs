// Fast first-leg diagnosis with the actual city-life traffic and building collisions.
// This does not certify browser controls, presentation, or complete mission success.
import fs from 'node:fs';
import {setHamburg} from '../web/src/geography.js';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';
import {createCityLife} from '../web/src/city-life.js';
import {createRegionState,startRegionMission,tickRegion} from '../web/src/hannover-mission.js';
import {routeKeys} from '../tests/hannover-driver.mjs';
const map=JSON.parse(fs.readFileSync(new URL('../public/maps/hannover.json',import.meta.url)));setHamburg(map);
const buildings=createHamburgColliders(map),life=createCityLife(map,buildings),colliders=[...buildings,{hit:(p,r)=>life.trafficHit(p,r)}],s=createRegionState(),memory={},samples=[];life.focus(s,true);startRegionMission(s);let keys=[];const dt=Number(process.env.HANNOVER_FRAME_STEP||.025);if(!Number.isFinite(dt)||dt<=0||dt>.15)throw Error('Frame step must be positive and at most .15');
for(let frame=0;frame<Math.ceil(900/dt)&&s.expedition.phase==='route';frame++){
 if(dt>=.1||frame%4===0)keys=routeKeys(s,life.stats().carsSample,memory);
 tickRegion(s,{up:keys.includes('w'),down:keys.includes('s'),left:keys.includes('a'),right:keys.includes('d'),brake:keys.includes(' ')},dt,colliders);life.update(dt,s);
 if(frame%400===0)samples.push({frame,index:s.mission?.index,x:s.x,z:s.z,vehicle:s.vehicle,remaining:s.expedition.remaining});
}
const report={recordedAt:new Date().toISOString(),frameStep:dt,scope:'First source leg with actual ambient traffic only; not full mission or browser acceptance',passed:s.expedition.phase==='handoff',phase:s.expedition.phase,vehicle:s.vehicle,remaining:s.expedition.remaining,roadIndex:s.mission?.index,traffic:life.cars.length,walkers:life.people.length,result:s.result,samples};
fs.writeFileSync('/tmp/hannover-traffic-diagnosis.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({...report,samples:report.samples.slice(-4)}));if(!report.passed)process.exitCode=1;
