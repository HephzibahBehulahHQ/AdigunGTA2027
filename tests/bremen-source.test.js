import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkBremenSource} from '../scripts/check-bremen-source.mjs';
const map=JSON.parse(fs.readFileSync('public/maps/bremen.json'));
const source=JSON.parse(fs.readFileSync('docs/geography/bremen-source.json'));
const config=JSON.parse(fs.readFileSync('docs/geography/regions/bremen.json'));
test('Bremen prepared extract retains exact source counts, attribution and named connected hubs',()=>{
 assert.equal(map.id,'bremen');assert.equal(map.license,'ODbL 1.0');assert.equal(map.attribution,'© OpenStreetMap contributors');
 assert.deepEqual(map.sourceBounds,config.bounds);assert.deepEqual(source.bounds,config.bounds);
 for(const [key,count] of Object.entries(source.counts))assert.equal(Object.keys(map[key]).length,count,key);
 assert.equal(Object.keys(source.tileHashes).length,4);for(const hash of Object.values(source.tileHashes))assert.match(hash,/^[a-f0-9]{64}$/);
 for(const [id,name] of [['wall','Am Wall'],['ostertor','Ostertorsteinweg'],['tiefer','Altenwall']]) {
  assert.ok(map.roads.some(r=>r.drive&&r.name===name));assert.deepEqual(map.nodes[map.hubs[id].node],map.hubs[id].point);
  assert.equal(map.hubs[id].sourceStreet,name);
 }
 assert.equal(map.hubs.tiefer.name,'Altenwall / Weser road access');
 assert.equal(map.hubs.tiefer.distanceToRequestedReference,130.8);
});
test('Bremen prepared roads support full input-driven collision-safe round trip and parked exits',()=>{
 const report=checkBremenSource(map);assert.equal(report.legs.length,3);
 for(const leg of report.legs){assert.ok(leg.frames>100);assert.ok(leg.footDistance<18);assert.equal(leg.exitInsideCollider,false);assert.equal(leg.vehicle,100);}
});
