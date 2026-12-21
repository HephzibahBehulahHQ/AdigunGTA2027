// Actual Worker transport and native codec; provider/identity responses are fixtures.
import test,{mock} from 'node:test';
import assert from 'node:assert/strict';
import worker from '../cloudflare/index.mjs';
import {validateWorkspaceInput} from '../cloudflare/workspace.mjs';
import {createState,snapshot} from '../web/src/simulation.js';
import {nativeProjectDocument} from '../web/src/accounts/native-project.js';
const origin='https://gta-fixture.example.test',A='11111111-1111-4111-8111-111111111111',B='22222222-2222-4222-8222-222222222222';
const env={SUPABASE_URL:'https://fixture.supabase.co',SUPABASE_PUBLISHABLE_KEY:'fixture-public-key',ACCOUNT_SECRET:'fixture-private-cookie-key-at-least-thirty-two-characters',ACCOUNT_RPC_PROOF:'p'.repeat(72),ACCOUNT_LIMITER:{limit:async()=>({success:true})}};
const post=(path,body,cookie='',from=origin,epoch='')=>worker.fetch(new Request(origin+path,{method:'POST',headers:{Origin:from,'Content-Type':'application/json',Cookie:cookie,'X-Account-Epoch':epoch},body:JSON.stringify(body)}),env);
const native=()=>nativeProjectDocument(snapshot(createState()));
test('private workspace uses verified product/provider binding, native codec and no client owner authority',async()=>{
 let providerOwner=A,verified=true,rpcError=null,rpcCalls=0,workspaceResult=[];
 const provider=mock.method(globalThis,'fetch',async(url,init)=>{
  if(url.pathname==='/auth/v1/user')return Response.json({id:providerOwner,email:'native@example.test',email_confirmed_at:'confirmed',is_anonymous:false});
  const body=JSON.parse(init.body);
  if(url.pathname==='/auth/v1/otp')return Response.json({});
  if(url.pathname==='/auth/v1/verify')return Response.json({access_token:'fixture-access-token',refresh_token:'fixture-refresh-token',expires_in:3600,user:{id:A,email:'native@example.test',email_confirmed_at:'confirmed'}});
  if(url.pathname.endsWith('_has_verified_product_session'))return Response.json(verified);
  if(url.pathname.endsWith('_workspace_request')){rpcCalls++;assert.equal(init.headers.Authorization,'Bearer fixture-access-token');assert.equal(init.headers['Content-Profile'],'public');assert.equal('owner' in body.input,false);return rpcError?Response.json(rpcError,{status:400}):Response.json(workspaceResult);}
  return Response.json(true);
 });
 try{
  assert.equal((await post('/api/workspace',{operation:'project-list',input:{}})).status,401);assert.equal(rpcCalls,0);
  const began=await post('/api/account',{step:'begin',mode:'sign-in',email:'native@example.test',password:'synthetic-fixture-password'}),challenge=await began.clone().json();
  const verifiedResponse=await post('/api/account',{step:'verify',challengeID:challenge.challengeID,code:'123456'},began.headers.getSetCookie().map(value=>value.split(';')[0]).join('; '));
  assert.equal(verifiedResponse.status,200);
  const identity=await verifiedResponse.clone().json();
  const cookie=verifiedResponse.headers.getSetCookie().find(value=>value.startsWith('__Host-adigungta2027-session=')).split(';')[0];
  const list=()=>post('/api/workspace',{operation:'project-list',input:{}},cookie,origin,identity.identityEpoch);
  let response=await list();assert.equal(response.status,200);assert.deepEqual(await response.clone().json(),{value:[],userID:A,identityEpoch:identity.identityEpoch});const freshCount=rpcCalls;assert.equal((await post('/api/workspace',{operation:'project-list',input:{}},cookie,origin,'old-epoch')).status,409);assert.equal(rpcCalls,freshCount);assert.equal(response.headers.get('Cache-Control'),'no-store');assert.doesNotMatch(await response.text(),/fixture-access-token|fixture-refresh-token/);
  const before=rpcCalls;assert.equal((await post('/api/workspace',{operation:'project-list',input:{userID:B}},cookie)).status,400);assert.equal(rpcCalls,before);
  assert.equal((await post('/api/workspace',{operation:'project-save',input:{title:'Native A',document:{version:2,city:'legacy'}}},cookie)).status,400);
  workspaceResult={id:B,title:'Native A',revision:1};response=await post('/api/workspace',{operation:'project-save',input:{title:'Native A',document:native()}},cookie,origin,identity.identityEpoch);assert.equal(response.status,200);
  rpcError={code:'40001'};assert.equal((await list()).status,409);rpcError={code:'P0002'};assert.equal((await list()).status,404);rpcError={code:'42501'};assert.equal((await list()).status,403);rpcError={code:'XX000',message:'private database details'};response=await list();assert.equal(response.status,503);assert.doesNotMatch(await response.text(),/database details/);rpcError=null;
  verified=false;const prior=rpcCalls;assert.equal((await list()).status,401);assert.equal(rpcCalls,prior);verified=true;providerOwner=B;assert.equal((await list()).status,401);assert.equal(rpcCalls,prior);providerOwner=A;
  assert.equal((await post('/api/workspace',{operation:'project-list',input:{}},cookie, 'https://other.example.test')).status,403);
  assert.equal((await post('/api/workspace',{operation:'project-list',input:{}},cookie+'; __Host-adigungta2027-local-signout=1')).status,401);
 }finally{provider.mock.restore();}
});
test('profile revisions, bounded passive avatar bytes and streamed request limits are truthful',async()=>{
 assert.throws(()=>validateWorkspaceInput('profile-write',{displayName:'A',expectedRevision:0,avatar:{mime:'image/svg+xml',base64:'PHN2Zz4='}}));
 assert.throws(()=>validateWorkspaceInput('profile-write',{displayName:'A',expectedRevision:-1}));
 assert.throws(()=>validateWorkspaceInput('profile-write',{displayName:'A',expectedRevision:0,avatar:{mime:'image/png',base64:'YmFk'}}));
 assert.equal(validateWorkspaceInput('profile-write',{displayName:' A ',expectedRevision:0,avatar:null}).displayName,'A');
 let cancelled=false;const stream=new ReadableStream({start(controller){controller.enqueue(new Uint8Array(1048577));},cancel(){cancelled=true;}});
 const response=await worker.fetch(new Request(origin+'/api/workspace',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:stream,duplex:'half'}),env);
 assert.equal(response.status,413);assert.equal(cancelled,true);
});

test('named container authority stays server-derived and row/native metadata cannot disagree',async()=>{const{createProjectContainer}=await import('../web/src/accounts/project-container.js');const document=createProjectContainer(snapshot(createState()),{id:A,title:'Named training'});assert.deepEqual(validateWorkspaceInput('project-save',{title:document.title,document}).document,document);assert.throws(()=>validateWorkspaceInput('project-save',{title:'Different row title',document}));assert.throws(()=>validateWorkspaceInput('project-save',{id:B,expectedRevision:1,title:document.title,document}));assert.throws(()=>validateWorkspaceInput('project-save',{title:document.title,document:{...document,owner:B}}));});
