import test from 'node:test';
import assert from 'node:assert/strict';
import {isolatedOrigin,syntheticRecipient,messageIDsFor,extractTestCode,nativeRequestHeaders,rateWindowDelay} from './mailpit/helpers.mjs';
test('provider acceptance refuses external origins and non-test mail recipients',()=>{
 for(const [kind,url] of [['app','https://127.0.0.1:5443'],['provider','https://127.0.0.1:5444'],['mailpit','http://127.0.0.1:54324']])assert.equal(isolatedOrigin(kind,url),url);
 for(const url of ['https://project.supabase.co','https://127.0.0.1:5444/path','https://user:pass@127.0.0.1:5444','https://127.0.0.1:5444/?key=secret','http://127.0.0.1:5444'])assert.throws(()=>isolatedOrigin('provider',url));
 assert.ok(syntheticRecipient('gta-a-1234-abcd@gta-native.invalid'));assert.equal(syntheticRecipient('person@example.com'),false);
 assert.throws(()=>messageIDsFor([],'person@example.com'));
 assert.deepEqual([...messageIDsFor([{ID:'one-1',To:[{Address:'gta-a-abcd@gta-native.invalid'}]},{ID:'two-2',To:[{Address:'gta-b-abcd@gta-native.invalid'}]}],'gta-a-abcd@gta-native.invalid')],['one-1']);
});
test('isolated OTP parsing accepts only the configured template without logging mail',()=>{
 assert.ok(extractTestCode({HTML:'<p>Test code <strong>123456</strong></p>'}).length===6);
 assert.throws(()=>extractTestCode({HTML:'<a href="https://external.example">link</a>'}));
});

test('isolated provider setup refuses local execution before any Docker or provider action',async()=>{const {spawnSync}=await import('node:child_process');const result=spawnSync(process.execPath,['scripts/test-mailpit-ci.mjs'],{env:{...process.env,GITHUB_ACTIONS:'false'},encoding:'utf8'});assert.equal(result.status,1);assert.equal(result.stdout,'');assert.equal(result.stderr.trim(),'FAIL isolated GTA provider setup at stage: hosted prerequisites');});

test('native HTTPS HTTP2 adapter preserves security headers without invalid Fetch pseudoheaders',async()=>{const values={':method':'POST',':path':'/api/account',':authority':'127.0.0.1:5443',':scheme':'https',origin:'https://127.0.0.1:5443','content-type':'application/json',cookie:['fixture-one=opaque','fixture-two=opaque']};assert.throws(()=>new Headers(values),TypeError);const headers=nativeRequestHeaders(values);assert.equal(headers.get('origin'),'https://127.0.0.1:5443');assert.equal(headers.get('cookie'),'fixture-one=opaque; fixture-two=opaque');assert.equal([...headers.keys()].some(name=>name.startsWith(':')),false);const {default:account}=await import('../cloudflare/account.mjs');const response=await account.fetch(new Request('https://127.0.0.1:5443/api/account',{method:'POST',headers,body:JSON.stringify({step:'guest',allowStart:false})}),{SUPABASE_URL:'https://127.0.0.1:5444',SUPABASE_PUBLISHABLE_KEY:'fixture-public',ACCOUNT_SECRET:'fixture-private-cookie-key-at-least-thirty-two-characters',ACCOUNT_RPC_PROOF:'p'.repeat(72),ACCOUNT_LIMITER:{limit:async()=>({success:true})}});assert.equal(response.status,200);assert.equal((await response.json()).step,'guest');});

test('new workspace acceptance actions honor the observed real 12-per-minute limiter window',()=>{
 assert.equal(rateWindowDelay([],{now:1000,reserve:3}),0);
 const events=Array.from({length:12},(_,i)=>1000+i*10);
 assert.equal(rateWindowDelay(events.slice(0,3),{now:2000,reserve:9}),0);
 assert.equal(rateWindowDelay(events,{now:2000,reserve:3}),59021);
 assert.equal(rateWindowDelay(events,{now:61020,reserve:3}),0);
 assert.throws(()=>rateWindowDelay(events,{now:2000,reserve:13}));
});
