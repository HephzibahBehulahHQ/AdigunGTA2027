import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {checkRegionSource} from './check-region-source.mjs';
import {setHamburg,routeBetween,hub,inPolygon} from '../web/src/geography.js';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';

const path=process.argv[2]||'docs/geography/schwerin-map.json';
const bytes=readFileSync(path), map=JSON.parse(bytes);
const receipt=JSON.parse(readFileSync('docs/geography/schwerin-source.json'));
assert.equal(createHash('sha256').update(bytes).digest('hex'),receipt.mapSha256);
assert.equal(map.attribution,'© OpenStreetMap contributors');
assert.equal(map.license,'ODbL 1.0');
for(const [key,n] of Object.entries(receipt.counts))assert.equal(Object.keys(map[key]).length,n);
setHamburg(map);
const obstacles=createHamburgColliders(map);
const goals=['lake','palace','station'];
const report=checkRegionSource(map,goals);
const station=map.buildings.find(b=>b.id==='49042737');
const palace=map.buildings.find(b=>b.relation==='20744');
assert.equal(station.name,'Hauptbahnhof Schwerin');
assert.equal(palace.name,'Schweriner Schloss');
assert.equal(palace.h,17);
const lake=map.water.find(poly=>inPolygon({x:-38,z:-302},poly));
assert.ok(lake);
const shapes={station:station.p,palace:palace.p,lake};
report.landmarks=[];
for (const [id,name] of Object.entries({station:'Grunthalplatz',lake:'Alexandrinenstraße',palace:'Lennéstraße'})){
 const site=map.hubs[id],position=hub(id);
 assert.deepEqual(site.point,map.nodes[site.node]);
 assert.equal(site.sourceStreet,name);
 assert.ok(map.roads.some(r=>r.drive&&r.name===name&&(r.a===site.node||r.b===site.node)));
 assert.ok(!obstacles.some(c=>c.hit(position,1.3)));
 const distance=Math.min(...shapes[id].map(([x,z])=>Math.hypot(x-position.x,z-position.z)));
 assert.ok(distance<200);
 report.landmarks.push({id,name,nearestVertexMetres:Math.round(distance),vertices:shapes[id].length});
}
report.route=goals.map((goal,i)=>{
 const start=hub(goals[(i+2)%3]),end=hub(goal);
 const points=routeBetween(start,end);
 assert.ok(Math.hypot(points.at(-1).x-end.x,points.at(-1).z-end.z)<1);
 let length=0,last=start;
 for(const p of points){length+=Math.hypot(p.x-last.x,p.z-last.z);last=p;}
 return {goal,points:points.length,metres:Math.round(length)};
});
console.log(report);
if(!process.argv[2])writeFileSync('docs/geography/schwerin-driving.json',JSON.stringify(report,null,2)+'\n');
