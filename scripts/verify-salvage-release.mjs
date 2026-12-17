// Verify the actual deployed release bytes and exercise the public salvage game through its UI.
import {get} from '../tests/public-https-transport.mjs';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const origin=process.env.SALVAGE_TEST_ORIGIN||'https://adigungta2027.hephzibahbehulah.com',root=fileURLToPath(new URL('../',import.meta.url));
const release=JSON.parse((await get(origin+'/release.json?v='+Date.now())).body);assert.deepEqual(release,JSON.parse(await fs.readFile(root+'/release.json','utf8')));
assert.ok(release.standaloneScenarios.some(s=>s.id==='wreck-salvage'&&s.source==='lua-18'&&s.entry==='salvage.html'),'Salvage is absent from the published game manifest');
const paths=[];async function flatten(path){if((await fs.stat(root+'/'+path)).isDirectory())for(const n of await fs.readdir(root+'/'+path))await flatten(path+'/'+n);else paths.push(path);}
for(const p of ['index.html','gallery.html','race.html','scenarios.html','berlin.html','frankfurt.html','lubeck.html','bremen.html','bridge.html','salvage.html','assets','maps','voices','licenses','brand','photos','characters'])await flatten(p);
const files=[];for(let i=0;i<paths.length;i+=4){const results=await Promise.allSettled(paths.slice(i,i+4).map(async path=>{const local=await fs.readFile(root+'/'+path),remote=await get(origin+'/'+path+'?verify='+Date.now());assert.ok(local.equals(remote.body),'Deployed bytes differ: '+path);return {path,bytes:local.length,sha256:createHash('sha256').update(local).digest('hex')};}));for(const r of results){if(r.status==='rejected')throw r.reason;files.push(r.value);}}
console.log('Verified actual public release and '+files.length+' game files');
await new Promise((resolve,reject)=>{const child=spawn(process.execPath,['tests/salvage-browser.mjs'],{cwd:root,env:{...process.env,SALVAGE_PHONE_ONLY:'',SALVAGE_LAYOUT_ONLY:'',SALVAGE_KEYBOARD_ONLY:'',SALVAGE_TEST_ORIGIN:origin,SALVAGE_TEST_TRANSPORT:new URL('../tests/public-https-transport.mjs',import.meta.url).href},stdio:'inherit'});child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(Error('Public browser audit exited '+code)));});
const acceptance=JSON.parse(await fs.readFile(root+'/docs/previews/salvage-live-browser-evidence.json','utf8'));assert.equal(acceptance.mode,'full');assert.equal(acceptance.origin,origin);assert.deepEqual(acceptance.errors,[]);assert.equal(acceptance.keyboardWin.cargo.length,3);assert.equal(acceptance.phoneWin.cargo.length,3);assert.equal(acceptance.nativeFailure.reason,'wildlife');assert.equal(acceptance.storageRecovery,true);assert.equal(acceptance.backwardControl,true);assert.equal(acceptance.teardown,true);assert.equal(acceptance.mobile.length,4);
await fs.writeFile(root+'/docs/previews/salvage-live-files.json',JSON.stringify({checkedAt:new Date().toISOString(),release,transport:'Actual public HTTPS bytes via curl with normal CA validation; no fixture game responses.',files},null,2)+'\n');
