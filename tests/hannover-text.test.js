import test from 'node:test';
import assert from 'node:assert/strict';
import {HANNOVER_TEXT} from '../web/src/hannover-text.js';
import {BRIEF} from '../web/src/hannover-mission.js';
test('Hannover authored UI and briefing cover all four languages without missing keys',()=>{
 const languages=['en','de','yo','pcm'];assert.deepEqual(Object.keys(HANNOVER_TEXT),languages);
 const keys=Object.keys(HANNOVER_TEXT.en).sort();for(const language of languages){const text=HANNOVER_TEXT[language];assert.deepEqual(Object.keys(text).sort(),keys);assert.equal(text.actions.length,3);assert.ok(BRIEF[language].length>200);for(const [key,value] of Object.entries(text)){if(key==='actions'){assert.ok(value.every(x=>typeof x==='string'&&x.length>0));}else if(key==='roadKinds'){assert.deepEqual(Object.keys(value).sort(),Object.keys(HANNOVER_TEXT.en.roadKinds).sort());assert.ok(Object.values(value).every(x=>typeof x==='string'&&x.length>0));}else assert.ok(typeof value==='string'&&value.length>0,`${language}:${key}`);}}
});
