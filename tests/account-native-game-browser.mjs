// Actual original 3D game and native saves; identity transport is synthetic.
import assert from 'node:assert/strict';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import {publicRevision} from '../scripts/public-revision.mjs';
const repository=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
const server=await createServer({configFile:false,root:path.join(repository,'web'),publicDir:path.join(repository,'public'),define:{__PRODUCT_ACCOUNTS_ENABLED__:'true',__PUBLIC_REVISION__:JSON.stringify(publicRevision(path.join(repository,'public')))},server:{host:'127.0.0.1',port:0,fs:{allow:[repository]}}});
await server.listen();
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const context=await browser.newContext({viewport:{width:1280,height:800},serviceWorkers:'block'});
context.setDefaultTimeout(15000);
const A='11111111-1111-4111-8111-111111111111',B='22222222-2222-4222-8222-222222222222',challenge='33333333-3333-4333-8333-333333333333';
let owner=A,nextOwner=A,epoch='44444444-4444-4444-8444-444444444444';
const signed=()=>({step:'signed-in',userID:owner,identityEpoch:epoch,remainingMs:180000});
await context.route('**/api/account',async route=>{
 const body=route.request().postDataJSON();let result;
 if(body.step==='sign-out'){owner=null;result={step:'signed-out',remoteRevocationConfirmed:true};}
 else if(body.step==='begin')result={step:'verify',challengeID:challenge};
 else if(body.step==='verify'){owner=nextOwner;epoch=crypto.randomUUID();result=signed();}
 else result=owner?signed():{step:'guest',remainingMs:0,trialAvailable:false};
 await route.fulfill({json:result});
});
await context.route('**/api/workspace',async route=>{const body=route.request().postDataJSON();assert.ok(['profile-read','project-list'].includes(body.operation));const value=body.operation==='project-list'?[]:{displayName:owner===A?'Native fixture A':'',revision:owner===A?1:0,avatar:null};await route.fulfill({json:{value,userID:owner,identityEpoch:epoch}});});
let page;
try{
 page=await context.newPage();const host=page.locator('#product-account-controls');
 const diagnostics=()=>page.evaluate(()=>window.__ADIGUN_DIAGNOSTICS__());
 const ready=()=>page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__?.().render.region==='Hamburg OSM district'&&getComputedStyle(document.getElementById('game')).visibility!=='hidden',null,{timeout:60000});
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port);
 await ready();await page.locator('#training').click();
 await page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__().playing&&window.__ADIGUN_DIAGNOSTICS__().state.city==='legacy');
 const initial=(await diagnostics()).state;
 await page.keyboard.down('w');
 await page.waitForFunction(start=>{const state=window.__ADIGUN_DIAGNOSTICS__().state;return Math.hypot(state.x-start.x,state.z-start.z)>3;},{x:initial.x,z:initial.z});
 await page.keyboard.up('w');await host.locator('#open').click();
 const paused=await diagnostics();assert.equal(paused.paused,true);assert.equal(paused.voice.paused,true);
 await host.locator('#profile').click();await host.locator('#profile-name').filter({visible:true}).waitFor();await page.waitForFunction(()=>!document.getElementById('product-account-controls').shadowRoot.getElementById('profile-name').disabled);assert.equal(await host.locator('#profile-name').inputValue(),'Native fixture A');if(process.env.GTA_TEST_SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.GTA_TEST_SCREENSHOT_DIR,'gta-profile-native-fixture.png')});await host.locator('#profile-back').click();
 await page.keyboard.down('w');await page.waitForTimeout(300);await page.keyboard.up('w');
 const still=await diagnostics();assert.equal(still.state.x,paused.state.x);assert.equal(still.state.z,paused.state.z);assert.equal(still.state.elapsed,paused.state.elapsed);
 await host.locator('#close').click();assert.equal((await diagnostics()).paused,true);
 await page.locator('#save').click();await page.waitForFunction(()=>!document.getElementById('product-account-controls').shadowRoot.getElementById('project-name').disabled);await host.locator('#project-name').fill('Native progress A');await host.locator('#project-destination').selectOption('browser');await host.locator('#project-save').click();await host.locator('#projects-panel [role=status]').filter({hasText:'Saved in this browser'}).waitFor();await host.locator('#close').click();
 const storageKey='hb-adigungta2027-private-v1:'+A+':hb-adigungta2027-save-v1';
 await page.waitForFunction(key=>localStorage.getItem(key)!==null,storageKey);
 const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),storageKey);
 assert.equal(saved.version,2);assert.equal(saved.city,'legacy');assert.equal(saved.x,paused.state.x);assert.equal(saved.z,paused.state.z);
 const named=await page.evaluate(async()=>{const{currentNativeProjectSource}=await import('/src/accounts/native-project-source.js');return currentNativeProjectSource().capture().document;});await page.locator('#modal #close').click();await page.keyboard.down('w');await page.waitForFunction(value=>Math.abs(__ADIGUN_DIAGNOSTICS__().state.z-value)>2,saved.z);await page.keyboard.up('w');await host.locator('#open').click();const priorDraft=(await diagnostics()).state,priorBytes=await page.evaluate(key=>localStorage.getItem(key),storageKey);const failure=await page.evaluate(async({document,key})=>{const{currentNativeProjectSource}=await import('/src/accounts/native-project-source.js');const original=Storage.prototype.setItem;Storage.prototype.setItem=function(name,value){if(name===key)throw new DOMException('Owned fixture write failure','QuotaExceededError');return original.call(this,name,value);};try{await currentNativeProjectSource().reopen(document);return false;}catch{return true;}finally{Storage.prototype.setItem=original;}},{document:named,key:storageKey});assert.equal(failure,true);assert.deepEqual((await diagnostics()).state,priorDraft);assert.equal(await page.evaluate(key=>localStorage.getItem(key),storageKey),priorBytes);assert.equal((await diagnostics()).paused,true);const restoredNative=await page.evaluate(async document=>{const{currentNativeProjectSource}=await import('/src/accounts/native-project-source.js');return currentNativeProjectSource().reopen(document);},named);assert.equal(restoredNative.snapshot.x,saved.x);assert.equal(restoredNative.snapshot.z,saved.z);assert.equal((await diagnostics()).paused,true);await host.locator('#close').click();

 async function logout(){if(await page.locator('#modal').isVisible())await page.locator('#modal #close').click();await host.locator('#open').click();await host.locator('#logout').click();assert.equal(await page.locator('#game').evaluate(node=>getComputedStyle(node).visibility),'hidden');}
 async function signInAs(user){nextOwner=user;await host.locator('#email').fill('native-fixture@example.test');await host.locator('#password').fill('synthetic-fixture-password');await host.locator('#submit').click();await host.locator('#code').fill('123456');await host.locator('#submit').click();await host.locator('#status').filter({hasText:'Account changed'}).waitFor();await host.locator('#reload').click();await ready();}
 await logout();await signInAs(B);
 assert.equal(await page.locator('#continue').isVisible(),false);
 assert.equal((await diagnostics()).playing,false);
 assert.equal(await page.evaluate(async()=>{const {gameStorage}=await import('/src/accounts/private-storage.js');return gameStorage().getItem('hb-adigungta2027-save-v1');}),null);
 await logout();await signInAs(A);
 assert.equal(await page.locator('#continue').isVisible(),true);await page.locator('#continue').click();
 await page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__().playing);
 await host.locator('#open').click();const reopened=(await diagnostics()).state;
 assert.equal(reopened.city,saved.city);assert.equal(reopened.x,saved.x);assert.equal(reopened.z,saved.z);assert.equal(reopened.cash,saved.cash);
 assert.deepEqual(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),storageKey),saved);
 console.log(JSON.stringify({original3DGame:true,actualKeyboardMovement:true,nativeSaveAndContinue:true,namedBrowserSaveViaOriginalControl:true,accountDialogPausesNativeClockAndInput:true,profileNativeIntegration:true,actualNativeProjectReopen:true,nativeWriteFailurePreservesDraft:true,voicePaused:true,sameBrowserABA:true,returnToAOwnSave:true,identity:'synthetic transport; not hosted account certification'}));
}catch(error){if(page){console.error('NATIVE ACCOUNT FAILURE',await page.evaluate(()=>({path:location.pathname,training:!!document.getElementById('training'),ready:document.readyState,account:document.getElementById('product-account-controls')?.shadowRoot?.getElementById('status')?.textContent,dialogOpen:document.getElementById('product-account-controls')?.shadowRoot?.querySelector('dialog')?.open,gameVisible:document.getElementById('game')?getComputedStyle(document.getElementById('game')).visibility:null,welcomeVisible:document.getElementById('welcome')?getComputedStyle(document.getElementById('welcome')).visibility:null})));await page.evaluate(()=>{const root=document.getElementById('product-account-controls')?.shadowRoot;for(const id of ['email','password','code']){const field=root?.getElementById(id);if(field)field.value='';}});await page.screenshot({path:'/workspace/account-rollout-previews/gta-native-account-failure.png'});}throw error;}finally{await context.close();await browser.close();await server.close();}
