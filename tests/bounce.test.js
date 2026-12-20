import test from 'node:test';
import assert from 'node:assert/strict';
import {game,start,press,cue,advance,charts,parse,empty,bodyPose} from '../web/src/bounce-game.js';
import {BOUNCE_TEXT} from '../web/src/bounce-text.js';

for(const [level,c] of charts.entries())test('Hydraulics chart '+level+' only pays for matching beats',()=>{
 const s=game(level);start(s);press(s,3);assert.equal(s.index,0);
 for(const note of c.pattern){
  advance(s,cue(s).remaining);
  assert.equal(cue(s).corner,Number(note));
  press(s,Number(note));const i=s.index;
  for(let n=0;n<4;n++)press(s,n);
  assert.equal(s.index,i);
 }
 assert.equal(s.score,100*c.pattern.length);assert.equal(s.phase,'won');
 start(s);assert.equal(s.score,0);
 for(const note of c.pattern){advance(s,cue(s).remaining);press(s,(Number(note)+1)%4);}
 assert.equal(s.score,0);assert.equal(s.phase,'lost');
 start(s);advance(s,60);assert.equal(s.phase,'lost');
});
test('Individual corners drive pitch and roll, settle, and pause with the clock',()=>{
 for(let i=0;i<4;i++){
  const s=game(0);start(s);advance(s,2);
  for(const key of [-1,4,NaN,null,1.3])press(s,key);
  assert.equal(s.index,0);
  press(s,i);advance(s,.15);
  assert.ok(s.lifts.every((l,j)=>j===i?l.height>0&&l.height<=.82:l.height===0));
  const pose=bodyPose(s);
  assert.equal(Math.sign(pose.x),i%2===0?1:-1);
  assert.equal(Math.sign(pose.z),i>=2?1:-1);
  s.phase='paused';const saved=structuredClone(s);
  advance(s,1);press(s,2);assert.deepEqual(saved,s);
  start(s);advance(s,1);assert.ok(s.lifts[i].height<.02);
 }
});
test('Records validate best score, language and tiers',()=>{
 const r=empty(),read=v=>parse(JSON.stringify({...r,...v}));
 assert.deepEqual(read({}),r);
 for(const v of [{level:4},{version:0},{language:'it'},{best:[1,2,3]},{wins:[1,0,0]},{best:[900,0,0],wins:[1,0,0]}])assert.equal(read(v),null);
 for(const q of Object.values(BOUNCE_TEXT)){
  assert.equal(q.pads.length,4);assert.equal(q.levels.length,3);
  for(const k of ['scope','type','title','brief','won','lost','perfect','miss','hit','difficulty','sound','goal','best','cancel','start','retry','resume','invalid','reload','library'])assert.ok(q[k]);
 }
});