import test from 'node:test';
import assert from 'node:assert/strict';
import {accountRetryCopy} from '../web/src/accounts/retry-copy.js';
test('all locales display actual credible Retry-After values and no fabricated delay',()=>{
 const now=Date.parse('2026-12-20T12:00:00Z');
 for(const locale of ['en','de','yo','pcm']){
  assert.match(accountRetryCopy(locale,'30',now),/30/);
  assert.match(accountRetryCopy(locale,'Sun, 20 Dec 2026 12:01:00 GMT',now),/2026-12-20T12:01:00.000Z/);
  for(const invalid of [null,'','later','900000','-30','3000000','Sun, 27 Dec 2026 12:01:00 GMT'])assert.equal(accountRetryCopy(locale,invalid,now),'');
 }
});
