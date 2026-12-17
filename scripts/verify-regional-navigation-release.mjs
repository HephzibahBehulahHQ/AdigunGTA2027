// Verify actual published route-map bytes and native controls; no fixture game HTTP responses.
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
async function run(script,environment){await new Promise((resolve,reject)=>{const child=spawn(process.execPath,['tests/'+script],{cwd:root,env:{...process.env,...environment},stdio:'inherit'});child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(Error(script+' failed '+code)));});}
const transport=new URL('../tests/public-https-transport.mjs',import.meta.url).href;
await run('regional-navigation-browser.mjs',{REGIONAL_NAVIGATION_ORIGIN:origin,REGIONAL_NAVIGATION_TRANSPORT:transport});
const browser=JSON.parse(await fs.readFile('/tmp/regional-navigation-ui.json','utf8'));assert.equal(browser.origin,origin);assert.deepEqual(browser.cases.map(c=>c.city),['frankfurt','lubeck','bremen','hannover']);assert.deepEqual(browser.errors,[]);assert.ok(browser.cases.every(c=>c.languages.length===4&&c.keyboardMap&&c.activeDestinationLocked&&c.missionClockPaused&&c.noPermanentMapHUD&&c.languages.every(l=>l.routePixels>160&&l.freeBeacon&&l.cashAndPositionUnchanged)));
await run('berlin-navigation-browser.mjs',{NAVIGATION_TEST_ORIGIN:origin,NAVIGATION_TEST_TRANSPORT:transport});
const berlin=JSON.parse(await fs.readFile('/tmp/berlin-navigation-receipt.json','utf8'));assert.equal(berlin.origin,origin);assert.equal(berlin.keyboardAndMenuEntry,true);assert.equal(berlin.languages.length,4);
for(const city of ['frankfurt','lubeck','bremen','hannover'])await fs.copyFile('/tmp/regional-navigation-'+city+'.png',root+'/docs/previews/regional-navigation-live-'+city+'.png');
await fs.copyFile('/tmp/berlin-navigation-desktop.png',root+'/docs/previews/regional-navigation-live-berlin.png');
await fs.writeFile(root+'/docs/previews/regional-navigation-live-files.json',JSON.stringify({checkedAt:new Date().toISOString(),release,transport:'Actual normal-CA HTTPS via curl; no fixture game responses',scope:browser.scope,files,browser,berlin},null,2)+'\n');console.log('Verified public marker, '+files.length+' game files and native route maps in five city pilots');
