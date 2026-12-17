// Reproduce a read-only native trace offline; not game state injection.
import fs from 'node:fs';
import {setHamburg} from '../web/src/geography.js';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';
import {createCityLife} from '../web/src/city-life.js';
import {createRegionState,startRegionMission,tickRegion} from '../web/src/hannover-mission.js';
const rows=JSON.parse(fs.readFileSync('/tmp/hannover-input-trace.json')),map=JSON.parse(fs.readFileSync(new URL('../public/maps/hannover.json',import.meta.url)));setHamburg(map);const s=createRegionState(),buildings=createHamburgColliders(map),life=createCityLife(map,buildings),colliders=[...buildings,{hit:(p,r)=>life.trafficHit(p,r)}];life.focus(s,true);
let first=null;for(const [i,row] of rows.entries()){if(row.state.active&&!s.expedition.active)startRegionMission(s);tickRegion(s,row.keys,row.dt,colliders);life.update(row.dt,s);const fields=['x','z','heading','speed','health','vehicle','inCar'];for(const key of fields){const error=typeof s[key]==='number'?Math.abs(s[key]-row.state[key]):s[key]===row.state[key]?0:1;if(error>1e-5&&!first)first={frame:i,kind:'player',key,local:s[key],native:row.state[key],dt:row.dt,keys:row.keys};}const cars=life.stats().carsSample;for(let j=0;j<cars.length;j++){const native=row.cars.find(c=>c.id===cars[j].id);if(!native)throw Error('Missing native car');if(Math.hypot(cars[j].x-native.x,cars[j].z-native.z)>1e-5&&!first)first={frame:i,kind:'traffic',car:cars[j].id,local:cars[j],native,dt:row.dt};}}
console.log(JSON.stringify({frames:rows.length,firstDifference:first,finalPlayer:{x:s.x,z:s.z,vehicle:s.vehicle,remaining:s.expedition.remaining}},null,2));if(first)process.exitCode=1;
