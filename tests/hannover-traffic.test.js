import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
for(const dt of [.0166667,.025,.15])test(`complete Hannover source crew job with actual traffic at ${dt}s frames`,()=>{
 const report=JSON.parse(execFileSync(process.execPath,['scripts/check-hannover-traffic.mjs'],{env:{...process.env,HANNOVER_FULL_JOB:'1',HANNOVER_FRAME_STEP:String(dt),HANNOVER_MAX_SECONDS:'900'},encoding:'utf8',timeout:120000}));
 assert.equal(report.passed,true,JSON.stringify(report));assert.equal(report.phase,'complete');assert.equal(report.result.won,true);assert.equal(report.result.reward,1800);assert.equal(report.cash,3300);assert.equal(report.vehicle,100);assert.equal(report.hasToolkit,false);assert.deepEqual(report.visited,['schiffgraben','friederiken','ufer']);assert.equal(report.traffic,36);assert.equal(report.walkers,48);
});
