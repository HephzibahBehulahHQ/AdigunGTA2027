import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {BRIEF} from '../web/src/bremen-mission.js';
test('Bremen neural recordings match their scripts, model provenance and paced audio bytes',()=>{
 const credits=JSON.parse(fs.readFileSync('public/voices/bremen-credits.json'));
 assert.equal(credits.character,'Oluwole, fictional Bremen coordinator');
 assert.deepEqual(credits.clips.map(c=>c.language).sort(),['de','en']);
 for(const c of credits.clips){
  const bytes=fs.readFileSync('public/voices/'+c.file);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),c.sha256);
  assert.equal(c.script,BRIEF[c.language]);assert.equal(c.license,'CC BY 4.0');assert.match(c.modelSha256,/^[a-f0-9]{64}$/);
  assert.ok(c.durationSeconds>15&&c.durationSeconds<60);assert.ok(c.wordsPerMinute>=140&&c.wordsPerMinute<=180);
  assert.ok(bytes.length>100000);assert.equal(c.speakerId,2);
 }
});
