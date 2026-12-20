import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {checkRegionSource} from './check-region-source.mjs';
import {setHamburg,routeBetween,hub} from '../web/src/geography.js';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';

const path=process.argv[2]||'docs/geography/potsdam-map.json';
const bytes=readFileSync(path), map=JSON.parse(bytes);
const receipt=JSON.parse(readFileSync('docs/geography/potsdam-source.json'));
assert.equal(createHash('sha256').update(bytes).digest('hex'),receipt.mapSha256);
assert.equal(map.attribution,'© OpenStreetMap contributors');
assert.equal(map.license,'ODbL 1.0');
for(const [key,n] of Object.entries(receipt.counts))assert.equal(Object.keys(map[key]).length,n);
setHamburg(map);
const obstacles=createHamburgColliders(map);
const goals=['hunter','nauen','brandenburg'];
const report=checkRegionSource(map,goals);
const gates={
 brandenburg:['Schopenhauerstraße','50637691','Brandenburger Tor','1410049228',[-344.45,386.57]],
 hunter:['Hegelallee','28400919','Jägertor','671021509',[-32.42,45.04]],
 nauen:['Hegelallee','28400920','Nauener Tor','28428568',[306.49,-61.25]]
};
report.landmarks=[];
for (const [id,[name,way,label,pathId,walk]] of Object.entries(gates)){
 const landmark=map.buildings.find(b=>b.id===way);
 assert.equal(landmark.name,label);
 assert.ok(map.walkways.some(w=>w.way===pathId&&[w.a,w.b].some(([x,z])=>x===walk[0]&&z===walk[1])));
 const position=hub(id),site=map.hubs[id];
 for(let i=0;i<=40;i++){
  const t=i/40,foot={x:position.x*(1-t)+walk[0]*t,z:position.z*(1-t)+walk[1]*t};
  assert.ok(!obstacles.some(c=>c.hit(foot,.5)),id+' path blocked');
 }
 assert.deepEqual(site.point,map.nodes[site.node]);
 assert.equal(site.sourceStreet,name);
 assert.ok(map.roads.some(r=>r.drive&&r.name===name&&(r.a===site.node||r.b===site.node)));
 assert.ok(!obstacles.some(c=>c.hit(position,1.3)));
 const distance=Math.min(...landmark.p.map(([x,z])=>Math.hypot(x-position.x,z-position.z)));
 assert.ok(distance<40);
 report.landmarks.push({id,name,way,label,pathId,walk,nearestVertexMetres:Math.round(distance),vertices:landmark.p.length});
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
if(!process.argv[2])writeFileSync('docs/geography/potsdam-driving.json',JSON.stringify(report,null,2)+'\n');
