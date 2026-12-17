// Verify the seated-driver release against actual public bytes and native controls.
import {get} from '../tests/public-https-transport.mjs';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const origin='https://adigungta2027.hephzibahbehulah.com',root=fileURLToPath(new URL('../',import.meta.url)),release=JSON.parse((await get(origin+'/release.json?v='+Date.now())).body);assert.deepEqual(release,JSON.parse(await fs.readFile(root+'/release.json','utf8')));assert.equal(release.connectedRegions.length,6);assert.equal(release.standaloneScenarios.length,5);
const paths=[];async function flatten(path){if((await fs.stat(root+'/'+path)).isDirectory())for(const n of await fs.readdir(root+'/'+path))await flatten(path+'/'+n);else paths.push(path);}
for(const p of [...(await fs.readdir(root)).filter(p=>p.endsWith('.html')),'assets','maps','voices','licenses','brand','photos','characters'])await flatten(p);
const files=[];for(let i=0;i<paths.length;i+=4){const results=await Promise.allSettled(paths.slice(i,i+4).map(async path=>{const local=await fs.readFile(root+'/'+path),remote=await get(origin+'/'+path+'?verify='+Date.now());assert.ok(local.equals(remote.body),'Public bytes differ: '+path);return {path,bytes:local.length,sha256:createHash('sha256').update(local).digest('hex')};}));for(const result of results){if(result.status==='rejected')throw result.reason;files.push(result.value);}}
await new Promise((resolve,reject)=>{const child=spawn(process.execPath,['tests/vehicle-access-browser.mjs'],{cwd:root,env:{...process.env,VEHICLE_ACCESS_ORIGIN:origin,VEHICLE_ACCESS_TRANSPORT:new URL('../tests/public-https-transport.mjs',import.meta.url).href},stdio:'inherit'});child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(Error('Public vehicle-exit UI failed '+code)));});
const browser=JSON.parse(await fs.readFile('/tmp/vehicle-access-ui.json','utf8'));assert.equal(browser.origin,origin);assert.deepEqual(browser.cases.map(c=>c.city),['hamburg','berlin','frankfurt','lubeck','bremen']);assert.ok(browser.cases.every(c=>c.seatedDriverAndStandingRestore&&c.keyboardExit&&c.keyboardReturn&&c.touchExit&&c.clearFootPose&&c.cashUnchanged&&c.noOverflow));assert.deepEqual(browser.errors,[]);
for(const city of ['hamburg','berlin','frankfurt','lubeck','bremen'])await fs.copyFile('/tmp/vehicle-access-'+city+'.png',root+'/docs/previews/vehicle-access-live-'+city+'.png');
await fs.writeFile(root+'/docs/previews/driver-live-files.json',JSON.stringify({checkedAt:new Date().toISOString(),release,transport:'Actual normal-CA HTTPS via curl; no fixture game responses',scope:browser.scope,files,browser},null,2)+'\n');console.log('Verified public marker, '+files.length+' game files and source-fixture native driver/vehicle transitions');
