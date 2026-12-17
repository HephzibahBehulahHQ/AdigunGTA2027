// Data preparation only: no player-facing Hannover destination exists yet.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {checkRegionSource} from './check-region-source.mjs';
export function checkHannoverSource() {
 const bytes=fs.readFileSync(new URL('../docs/geography/preparation/hannover.json',import.meta.url));
 const map=JSON.parse(bytes);
 const source=JSON.parse(fs.readFileSync(new URL('../docs/geography/hannover-source.json',import.meta.url)));
 const config=JSON.parse(fs.readFileSync(new URL('../docs/geography/regions/hannover.json',import.meta.url)));
 assert.equal(map.id,'hannover');assert.equal(map.license,'ODbL 1.0');assert.equal(map.attribution,'© OpenStreetMap contributors');
 assert.deepEqual(map.sourceBounds,config.bounds);assert.deepEqual(source.bounds,config.bounds);
 for(const [key,count] of Object.entries(source.counts))assert.equal(Object.keys(map[key]).length,count,key);
 assert.equal(Object.keys(source.tileHashes).length,4);
 for(const hash of Object.values(source.tileHashes))assert.match(hash,/^[a-f0-9]{64}$/);
 for(const spec of config.hubs) {
  const h=map.hubs[spec.id];assert.deepEqual(map.nodes[h.node],h.point);
  assert.ok(spec.streets.includes(h.sourceStreet),'Requested source street must survive junction selection');
  assert.ok(map.roads.some(r=>r.drive&&r.name===h.sourceStreet&&[r.a,r.b].includes(h.node)));
 }
 assert.equal(fs.existsSync(new URL('../web/hannover.html',import.meta.url)),false);
 return {checkedAt:new Date().toISOString(),mapSha256:createHash('sha256').update(bytes).digest('hex'),scope:'Bounded Hannover source preparation, not a released destination. Static source colliders only: no browser renderer, NPC traffic, mission, voice or travel acceptance.',...checkRegionSource(map,['schiffgraben','friederiken','ufer'])};
}
if(process.argv[1]===fileURLToPath(import.meta.url)) {
 const result=checkHannoverSource();
 fs.writeFileSync(new URL('../docs/geography/hannover-driving.json',import.meta.url),JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify(result));
}
