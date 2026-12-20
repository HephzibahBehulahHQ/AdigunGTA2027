import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,tick,snapshot,validateSave,recover} from '../web/src/simulation.js';
import {reportCrash,tickIncident} from '../web/src/incident-response.js';

for(const kind of ['building','traffic','pedestrian'])test(kind+' crash dispatches and charges once',()=>{
 const s=createState();
 s.speed=kind==='pedestrian'?3:15;
 tick(s,{},.05,[kind==='building'?{kind,hit:()=>true}:{contact:()=>kind}]);
 assert.equal(s.incident.kind,kind);
 assert.ok(s.police.length&&s.vehicle<100);
 const cost=s.incident.fine;
 s.speed=0;
 for(let n=0;n<85;n++)tick(s,{},.05);
 assert.equal(s.incident.phase,'cleared');
 assert.equal(s.wanted,0);
 assert.equal(s.health,100);
 assert.equal(s.cash,1500-cost);
});
test('leaving doubles the fine, stopping preserves a scripted chase',()=>{
 const s=createState();
 s.wanted=2;
 reportCrash(s,'traffic',10);
 s.x+=24;
 tickIncident(s,.05,true);
 assert.equal(s.wanted,3);
 assert.equal(s.incident.phase,'pursuit');
 const save=snapshot(s);
 const resumed=validateSave(save);
 assert.equal(resumed.incident.fine,400);
 save.incident.remaining=Infinity;
 assert.equal(validateSave(save),null);
 for(let n=0;n<81;n++)tickIncident(resumed,.05,true);
 assert.equal(resumed.incident.phase,'caught');
 assert.equal(resumed.wanted,2);
 assert.equal(resumed.cash,1100);
});
test('escape requires uninterrupted time out of sight',()=>{
 const s=createState();
 reportCrash(s,'pedestrian',8);
 s.x+=30;s.speed=30;
 for(let n=0;n<200;n++)tickIncident(s,.05,false);
 tickIncident(s,.05,true);
 assert.equal(s.incident.remaining,12);
 for(let n=0;n<242;n++)tickIncident(s,.05,false);
 assert.equal(s.incident.phase,'escaped');
 assert.equal(s.cash,1500);
 assert.equal(s.wanted,0);
 recover(s);
 assert.equal(s.incident,null);
});
test('parking taps, water and walking do not summon police',()=>{
 const s=createState();
 assert.equal(reportCrash(s,'building',2),false);
 assert.equal(reportCrash(s,'water',12),false);
 s.inCar=false;
 assert.equal(reportCrash(s,'pedestrian',4),false);
});
