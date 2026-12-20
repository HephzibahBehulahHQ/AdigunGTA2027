import test from 'node:test';
import assert from 'node:assert/strict';
import {isolatedOrigin,syntheticRecipient,messageIDsFor,extractTestCode} from './mailpit/helpers.mjs';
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
