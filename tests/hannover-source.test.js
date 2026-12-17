import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkHannoverSource} from '../scripts/check-hannover-source.mjs';
test('Hannover source retains attribution and connected street labels with input-driven collision-safe exits',()=>{
 const report=checkHannoverSource();assert.equal(report.legs.length,3);
 for(const leg of report.legs){assert.ok(leg.frames>100);assert.ok(leg.footDistance<18);assert.equal(leg.exitInsideCollider,false);assert.equal(leg.vehicle,100);}
});
