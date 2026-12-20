// Hosted disposable acceptance only. Never log email bodies, credentials or codes.
import https from 'node:https';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import worker from '../cloudflare/index.mjs';
import {publicRevision} from './public-revision.mjs';
import {isolatedOrigin,createMailpit} from '../tests/mailpit/helpers.mjs';
let stage='prerequisites';
const check=(condition,label)=>{if(!condition)throw Error(label);};
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function main(){
 check(process.env.GITHUB_ACTIONS==='true','Dedicated hosted runner required');
 const origin=isolatedOrigin('app',process.env.GTA_TEST_APP_ORIGIN),provider=isolatedOrigin('provider',process.env.GTA_TEST_PROVIDER_URL),mailpit=createMailpit(process.env.GTA_TEST_MAILPIT_URL);
 check(process.env.NODE_EXTRA_CA_CERTS===process.env.GTA_TEST_TLS_CA,'Trusted local CA required');
 check(process.env.GTA_TEST_PUBLISHABLE_KEY?.startsWith('sb_publishable_'),'Local publishable key required');
 check(/^[a-f0-9]{72}$/.test(process.env.GTA_TEST_RPC_PROOF||''),'Disposable Worker proof required');
 check(process.env.GTA_TEST_ACCOUNT_SECRET?.length>=32,'Disposable Worker secret required');
 const tls={cert:await readFile(process.env.GTA_TEST_TLS_CERT),key:await readFile(process.env.GTA_TEST_TLS_KEY)};
 const windows=new Map();
 const limiter={async limit({key}){const now=Date.now(),values=(windows.get(key)||[]).filter(value=>value>now-60000);if(values.length>=12)return{success:false};values.push(now);windows.set(key,values);return{success:true};}};
 async function authBudget(){for(;;){const values=(windows.get('ip:127.0.0.1')||[]).filter(value=>value>Date.now()-60000);if(values.length<=9)break;await wait(Math.max(1,60001-(Date.now()-values[0])));}await wait(1100);}
 const env={SUPABASE_URL:provider,SUPABASE_PUBLISHABLE_KEY:process.env.GTA_TEST_PUBLISHABLE_KEY,ACCOUNT_SECRET:process.env.GTA_TEST_ACCOUNT_SECRET,ACCOUNT_RPC_PROOF:process.env.GTA_TEST_RPC_PROOF,PRODUCT_ACCOUNT_PREFIX:'adigungta2027',ACCOUNT_LIMITER:limiter};
 const proxy=https.createServer(tls,(request,response)=>{
  const target=new URL(request.url,'http://127.0.0.1:54321');if(target.origin!=='http://127.0.0.1:54321'){response.writeHead(400);response.end();return;}
  const upstream=http.request(target,{method:request.method,headers:{...request.headers,host:'127.0.0.1:54321'}},incoming=>{response.writeHead(incoming.statusCode,incoming.headers);incoming.pipe(response);});
  upstream.on('error',()=>{response.writeHead(503);response.end();});request.pipe(upstream);
 });
 await new Promise(resolve=>proxy.listen(5444,'127.0.0.1',resolve));
 const api={name:'gta-isolated-product-worker',configureServer(server){server.middlewares.use(async(request,response,next)=>{
  if(!['/api/account','/api/workspace'].includes(request.url))return next();
  try{const chunks=[];let size=0;for await(const chunk of request){size+=chunk.length;if(size>1048576){response.writeHead(413);response.end();return;}chunks.push(chunk);}
   const headers=new Headers();for(const [key,value]of Object.entries(request.headers))if(value!==undefined)headers.set(key,Array.isArray(value)?value.join(','):value);headers.set('CF-Connecting-IP','127.0.0.1');
   const result=await worker.fetch(new Request(origin+request.url,{method:request.method,headers,body:Buffer.concat(chunks)}),env);
   response.statusCode=result.status;for(const [key,value]of result.headers)if(key!=='set-cookie')response.setHeader(key,value);const cookies=result.headers.getSetCookie();if(cookies.length)response.setHeader('Set-Cookie',cookies);response.end(Buffer.from(await result.arrayBuffer()));
  }catch{response.writeHead(503);response.end();}
 });}};
 const vite=await createServer({configFile:false,root:'web',publicDir:'../public',plugins:[api],define:{__PRODUCT_ACCOUNTS_ENABLED__:'true',__PUBLIC_REVISION__:JSON.stringify(publicRevision(fileURLToPath(new URL('../public/',import.meta.url))))},server:{host:'127.0.0.1',port:5443,strictPort:true,https:tls}});
 let browser;
 try{
  await vite.listen();stage='TLS verification';const settings=await fetch(provider+'/auth/v1/settings',{headers:{apikey:env.SUPABASE_PUBLISHABLE_KEY}});check(settings.ok,'Verified loopback provider unavailable');
  browser=await chromium.launch({executablePath:process.env.GTA_TEST_CHROMIUM||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const context=await browser.newContext({viewport:{width:1280,height:800},serviceWorkers:'block'});context.setDefaultTimeout(15000);
  const page=await context.newPage(),host=page.locator('#product-account-controls'),nonce=randomUUID(),emailA='gta-a-'+nonce+'@gta-native.invalid',emailB='gta-b-'+nonce+'@gta-native.invalid',passwordA='Test-'+randomUUID(),passwordB='Test-'+randomUUID(),passwordA2='Recovery-'+randomUUID();
  await page.goto(origin);
  const ready=()=>page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__?.().render.region==='Hamburg OSM district'&&getComputedStyle(document.getElementById('game')).visibility!=='hidden',null,{timeout:60000});
  async function begin(mode,email,password){await authBudget();if(mode==='register')await host.locator('#create').click();if(mode==='reset-password')await host.locator('#forgot').click();const before=await mailpit.ids(email);await host.locator('#email').fill(email);await host.locator('#password').fill(password);await host.locator('#submit').click();await host.locator('#code').waitFor({state:'visible'});return{before,delivery:await mailpit.code(email,before)};}
  async function verify(delivery){await host.locator('#code').fill(delivery.code);await host.locator('#submit').click();}
  stage='registration and challenge restore';const registration=await begin('register',emailA,passwordA);
  await host.locator('#close').click();await host.locator('#open').click();await page.reload();await host.locator('#code').waitFor({state:'visible'});await wait(1100);
  check((await mailpit.ids(emailA)).size===registration.before.size+1,'Challenge restore resent email');
  await verify(registration.delivery);await host.locator('#status').filter({hasText:'Account created'}).waitFor();
  check(await page.evaluate(()=>typeof window.__ADIGUN_DIAGNOSTICS__)==='undefined','Registration granted native access');
  check(!(await context.cookies()).some(cookie=>cookie.name==='__Host-adigungta2027-session'&&cookie.value),'Registration minted an application session');
  stage='separate fresh-code sign-in';const signInA=await begin('sign-in',emailA,passwordA);check(signInA.delivery.id!==registration.delivery.id,'Sign-in did not issue a fresh message');await verify(signInA.delivery);await ready();
  stage='verified session restore without mail';const restoredMail=await mailpit.ids(emailA);await page.reload();await ready();await wait(1100);check((await mailpit.ids(emailA)).size===restoredMail.size,'Valid session restoration resent email');
  stage='native A save';await page.locator('#training').click();await page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__().playing&&window.__ADIGUN_DIAGNOSTICS__().state.city==='legacy');
  await page.keyboard.down('w');await page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__().state.z<108);await page.keyboard.up('w');await host.locator('#open').click();await host.locator('#close').click();await page.locator('#save').click();
  const ownA=await page.evaluate(async()=>{const {privateStorageLease,gameStorage}=await import('/src/accounts/private-storage.js');const {createNativeProjectStore}=await import('/src/accounts/native-project-store.js');const {nativeProjectDocument,nativeSnapshotFromState}=await import('/src/accounts/native-project.js');const {createWorkspaceClient}=await import('/src/accounts/workspace-client.js');const lease=privateStorageLease(),document=nativeProjectDocument(nativeSnapshotFromState(__ADIGUN_DIAGNOSTICS__().state));const browser=await createNativeProjectStore(lease).save({title:'Isolated A native',document});const client=createWorkspaceClient(lease);const cloud=await client.request('project-save',{title:'Isolated A native',document});const avatar=globalThis.document.createElement('canvas');avatar.width=1;avatar.height=1;avatar.getContext('2d').fillRect(0,0,1,1);await client.request('profile-write',{displayName:'Isolated profile A',expectedRevision:0,avatar:{mime:'image/png',base64:avatar.toDataURL('image/png').split(',')[1]}});return{uid:lease.owner,epoch:lease.identityEpoch,browserID:browser.id,cloudID:cloud.id,save:JSON.parse(gameStorage().getItem('hb-adigungta2027-save-v1'))};});
  async function logout(){await authBudget();if(await page.locator('#modal').isVisible())await page.locator('#modal #close').click();await host.locator('#open').click();await host.locator('#logout').click();check(await page.locator('#game').evaluate(node=>getComputedStyle(node).visibility)==='hidden','Logout exposed native content');await host.locator('#reload').click();await host.locator('#email').waitFor({state:'visible'});}
  await logout();stage='B registration and separate sign-in';const registerB=await begin('register',emailB,passwordB);await verify(registerB.delivery);await host.locator('#status').filter({hasText:'Account created'}).waitFor();const signInB=await begin('sign-in',emailB,passwordB);check(registerB.delivery.id!==signInB.delivery.id,'B sign-in reused registration message');await verify(signInB.delivery);await ready();
  check(!(await page.locator('#continue').isVisible()),'B saw A native progress');
  stage='B direct-ID and profile isolation';const ownB=await page.evaluate(async a=>{const {privateStorageLease,gameStorage}=await import('/src/accounts/private-storage.js');const {createNativeProjectStore}=await import('/src/accounts/native-project-store.js');const {createWorkspaceClient}=await import('/src/accounts/workspace-client.js');const {nativeProjectDocument}=await import('/src/accounts/native-project.js');const lease=privateStorageLease(),client=createWorkspaceClient(lease);if(gameStorage().getItem('hb-adigungta2027-save-v1')!==null)throw Error('Prior native save exposed');if((await createNativeProjectStore(lease).list()).length||(await client.request('project-list')).length)throw Error('Prior named project exposed');const profile=await client.request('profile-read');if(profile.displayName||profile.avatar)throw Error('Prior profile exposed');const stale=await fetch('/api/workspace',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Account-Epoch':a.epoch},body:JSON.stringify({operation:'project-save',input:{title:'Stale A request',document:nativeProjectDocument(a.save)}})});if(stale.status!==409||(await stale.json()).error!=='account-changed')throw Error('Stale cookie context was not denied');if((await client.request('project-list')).length)throw Error('Stale request wrote into new owner');for(const [operation,input,status]of [['project-read',{id:a.cloudID},404],['project-rename',{id:a.cloudID,title:'Denied',expectedRevision:1},404],['project-delete',{id:a.cloudID,expectedRevision:1},404],['project-save',{id:a.cloudID,title:'Denied',document:nativeProjectDocument(a.save),expectedRevision:1},409]]){let denied=false;try{await client.request(operation,input);}catch(error){denied=error.status===status;}if(!denied)throw Error('Direct project operation was not denied');}return{uid:lease.owner};},ownA);
  check(ownB.uid!==ownA.uid,'Two accounts shared provider UID');
  await page.locator('#training').click();await page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__().playing&&window.__ADIGUN_DIAGNOSTICS__().state.city==='legacy');await page.keyboard.down('s');await page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__().state.z>115);await page.keyboard.up('s');await host.locator('#open').click();await host.locator('#close').click();await page.locator('#save').click();
  await logout();stage='recovery requires separate new-password sign-in';const recovery=await begin('reset-password',emailA,passwordA2);await verify(recovery.delivery);await host.locator('#status').filter({hasText:'Password reset'}).waitFor();check(await page.evaluate(()=>typeof window.__ADIGUN_DIAGNOSTICS__)==='undefined','Recovery auto-signed in');
  await authBudget();const messagesBeforeWrong=await mailpit.ids(emailA);await host.locator('#email').fill(emailA);await host.locator('#password').fill(passwordA);await host.locator('#submit').click();await host.locator('#status').filter({hasText:'not accepted'}).waitFor();check((await mailpit.ids(emailA)).size===messagesBeforeWrong.size,'Rejected old password sent email');
  const recovered=await begin('sign-in',emailA,passwordA2);check(recovered.delivery.id!==recovery.delivery.id,'Recovery code reused as sign-in');await verify(recovered.delivery);await ready();check(await page.locator('#continue').isVisible(),'A native save was not preserved');await page.locator('#continue').click();await page.waitForFunction(()=>window.__ADIGUN_DIAGNOSTICS__().playing);await host.locator('#open').click();
  stage='return to stable verified A';const restored=await page.evaluate(async a=>{const {privateStorageLease}=await import('/src/accounts/private-storage.js');const {createNativeProjectStore}=await import('/src/accounts/native-project-store.js');const {createWorkspaceClient}=await import('/src/accounts/workspace-client.js');const lease=privateStorageLease(),client=createWorkspaceClient(lease),native=__ADIGUN_DIAGNOSTICS__().state,browser=await createNativeProjectStore(lease).list(),cloud=await client.request('project-read',{id:a.cloudID}),profile=await client.request('profile-read');return{uid:lease.owner,x:native.x,z:native.z,browserID:browser[0]?.id,browserCount:browser.length,cloudTitle:cloud.title,profileName:profile.displayName,avatarPrivate:profile.avatar?.mime==='image/png'&&!!profile.avatar.base64};},ownA);
  check(restored.uid===ownA.uid&&restored.uid!==ownB.uid,'Recovery changed verified ownership');check(restored.x===ownA.save.x&&restored.z===ownA.save.z,'Native Continue did not restore A');check(restored.browserCount===1&&restored.browserID===ownA.browserID&&restored.cloudTitle==='Isolated A native'&&restored.profileName==='Isolated profile A'&&restored.avatarPrivate,'A named project/profile was not preserved');
  await context.close();console.log(JSON.stringify({provider:'isolated Supabase Auth',mail:'disposable Mailpit only',registration:true,challengeCloseReloadNoResend:true,separateFreshCodeSignIn:true,sessionRestoreNoResend:true,staleCookieWriteDenied:true,recoveryRequiresNewSignIn:true,logout:true,original3DNativeSaveContinue:true,sameBrowserABA:true,stableProviderUID:true,actualPrivateProjectRPC:true,browserRecords:true,directIDDenied:true,profileIsolated:true,productionOrPersonalMail:false}));
 }finally{await browser?.close();await vite.close();await new Promise(resolve=>proxy.close(resolve));}
}
main().catch(()=>{console.error('FAIL isolated GTA acceptance at stage: '+stage);process.exitCode=1;});
