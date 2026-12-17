// Actual deployed-byte and full native/browser gate. Never use fixture game responses.
import {get} from '../tests/public-https-transport.mjs';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const origin='https://adigungta2027.hephzibahbehulah.com',root=fileURLToPath(new URL('../',import.meta.url));
const release=JSON.parse((await get(origin+'/release.json?v='+Date.now())).body);assert.deepEqual(release,JSON.parse(await fs.readFile(root+'/release.json','utf8')));assert.ok(release.connectedRegions.includes('hannover'));assert.equal(release.voiceClips,63);
const paths=[];async function flatten(path){if((await fs.stat(root+'/'+path)).isDirectory())for(const n of await fs.readdir(root+'/'+path))await flatten(path+'/'+n);else paths.push(path);}
for(const p of ['index.html','gallery.html','race.html','scenarios.html','berlin.html','frankfurt.html','lubeck.html','bremen.html','hannover.html','bridge.html','salvage.html','assets','maps','voices','licenses','brand','photos','characters'])await flatten(p);
const files=[];for(let i=0;i<paths.length;i+=4){const results=await Promise.allSettled(paths.slice(i,i+4).map(async path=>{const local=await fs.readFile(root+'/'+path),remote=await get(origin+'/'+path+'?verify='+Date.now());assert.ok(local.equals(remote.body),'Deployed bytes differ: '+path);return {path,bytes:local.length,sha256:createHash('sha256').update(local).digest('hex')};}));for(const result of results){if(result.status==='rejected')throw result.reason;files.push(result.value);}}
console.log('Verified actual release marker and '+files.length+' public game files');
await fs.rm('/tmp/hannover-native-receipt.json',{force:true});
await new Promise((resolve,reject)=>{const child=spawn(process.execPath,['tests/hannover-browser.mjs'],{cwd:root,env:{...process.env,HANNOVER_TEST_ORIGIN:origin,HANNOVER_TEST_TRANSPORT:new URL('../tests/public-https-transport.mjs',import.meta.url).href},stdio:'inherit'});child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(Error('Full public Hannover audit failed: '+code)));});
const native=JSON.parse(await fs.readFile('/tmp/hannover-native-receipt.json','utf8'));assert.equal(native.origin,origin);assert.equal(native.mode,'normal-clock-input-only');assert.equal(native.legs.length,3);assert.equal(native.result.won,true);assert.equal(native.result.reward,1800);assert.equal(native.result.cash,3300);assert.deepEqual(native.errors,[]);
await fs.copyFile('/tmp/hannover-native-success.png',root+'/docs/previews/hannover-live-success.png');
await fs.writeFile(root+'/docs/previews/hannover-live-files.json',JSON.stringify({checkedAt:new Date().toISOString(),release,transport:'Actual normal-CA HTTPS via curl; no fixture game responses',scope:'Four written briefings and both EN/DE decoded recordings, desktop/phone presentation, declared deadline-file fixture/save regression, full normal-clock keyboard mission. Does not certify full phone mission or connected-browser travel.',files,native},null,2)+'\n');
