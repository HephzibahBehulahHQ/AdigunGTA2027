import test from 'node:test';
import assert from 'node:assert/strict';
import {createPrivateStorage} from '../web/src/accounts/private-storage.js';
import {createWorkspaceClient} from '../web/src/accounts/workspace-client.js';
const A='11111111-1111-4111-8111-111111111111',B='22222222-2222-4222-8222-222222222222',epoch='33333333-3333-4333-8333-333333333333';
function authority(){const lease=createPrivateStorage({});lease.verify({step:'signed-in',userID:A,identityEpoch:epoch,remainingMs:100000});return lease;}
const result=(value,userID=A,identityEpoch=epoch)=>Response.json({value,userID,identityEpoch});
test('private workspace requests carry the initiating session fence without an owner authority parameter',async()=>{
 const lease=authority(),client=createWorkspaceClient(lease,{fetcher:async(url,request)=>{assert.equal(url,'/api/workspace');assert.equal(request.credentials,'same-origin');assert.equal(request.cache,'no-store');assert.equal(request.headers['X-Account-Epoch'],epoch);assert.deepEqual(JSON.parse(request.body),{operation:'project-list',input:{}});return result([{title:'A own'}]);}});
 assert.deepEqual(await client.request('project-list'),[{title:'A own'}]);
});
test('late responses cannot follow same-owner resume or A/B/A; suspension aborts the request',async()=>{
 const lease=authority();let resolve,signal;
 const client=createWorkspaceClient(lease,{fetcher:(_url,request)=>{signal=request.signal;return new Promise(done=>resolve=done);}});
 const pending=client.request('profile-read');lease.suspend();assert.equal(signal.aborted,true);
 lease.verify({step:'signed-in',userID:A,identityEpoch:epoch,remainingMs:100000});resolve(result({displayName:'OLD A'}));
 await assert.rejects(pending,{name:'AbortError'});
 lease.retire();assert.equal(lease.verify({step:'signed-in',userID:B,identityEpoch:epoch,remainingMs:100000}),false);assert.equal(lease.verify({step:'signed-in',userID:A,identityEpoch:epoch,remainingMs:100000}),false);
 await assert.rejects(client.request('project-list'),{name:'SecurityError'});
});
test('wrong response owner/epoch and revoked authority deny access; revision conflicts retain the own draft',async()=>{
 for(const body of [result({displayName:'B'},B),result({displayName:'old A'},A,'old-epoch')]){let denied=0;const client=createWorkspaceClient(authority(),{fetcher:async()=>body,onAuthorityLost:()=>denied++});await assert.rejects(client.request('profile-read'),{name:'SecurityError'});assert.equal(denied,1);}
 for(const [status,error,denied] of [[401,'verified-account-required',1],[403,'verified-account-required',1],[409,'account-changed',1],[409,'revision-conflict',0]]){let called=0;const client=createWorkspaceClient(authority(),{fetcher:async()=>Response.json({error},{status}),onAuthorityLost:()=>called++});await assert.rejects(client.request('profile-write',{displayName:'Recoverable A',expectedRevision:1}),error=>error.status===status);assert.equal(called,denied);}
});
