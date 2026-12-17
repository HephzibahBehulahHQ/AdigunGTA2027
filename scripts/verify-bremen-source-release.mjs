// Historical foundation-release verifier: Bremen was data preparation in that release.
// For the playable pilot, use verify-bremen-release.mjs; do not overwrite the foundation receipt.
import fs from 'node:fs/promises';import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';import {get} from '../tests/public-https-transport.mjs';
const origin='https://adigungta2027.hephzibahbehulah.com';
const remote=await get(origin+'/release.json?v='+Date.now());
const release=JSON.parse(remote.body);assert.deepEqual(release,JSON.parse(await fs.readFile('release.json','utf8')));
assert.equal(release.regions.includes('bremen'),false,'This historical foundation verifier expects no playable Bremen; use verify-bremen-release.mjs for the pilot');
const paths=[];async function flatten(path){if((await fs.stat(path)).isDirectory())for(const n of await fs.readdir(path))await flatten(path+'/'+n);else paths.push(path);}
for(const p of ['index.html','gallery.html','race.html','scenarios.html','berlin.html','frankfurt.html','lubeck.html','assets','maps','voices','licenses','brand','photos','characters'])await flatten(p);
const files=[];for(let i=0;i<paths.length;i+=4){const batch=await Promise.allSettled(paths.slice(i,i+4).map(async path=>{const local=await fs.readFile(path),publicFile=await get(origin+'/'+path+'?verify='+Date.now());assert.ok(local.equals(publicFile.body),'Public bytes differ: '+path);return {path,bytes:local.length,sha256:createHash('sha256').update(local).digest('hex')};}));for(const result of batch){if(result.status==='rejected')throw result.reason;files.push(result.value);}}
const map=files.find(f=>f.path==='maps/bremen.json');assert.ok(map);
const actualMap=JSON.parse((await get(origin+'/maps/bremen.json?v='+Date.now())).body);
assert.equal(actualMap.id,'bremen');assert.equal(actualMap.license,'ODbL 1.0');assert.equal(actualMap.roads.length,5982);
await fs.writeFile('docs/geography/bremen-live-files.json',JSON.stringify({checkedAt:new Date().toISOString(),origin,release,scope:'107 public game/data files plus release marker; Bremen data preparation only, no new playable destination',transport:'Actual HTTPS bytes with normal CA validation; no fixtures',files},null,2)+'\n');
console.log('Verified public source release, '+files.length+' files, Bremen attribution and unchanged available-region scope.');
