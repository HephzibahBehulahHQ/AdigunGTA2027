import test from 'node:test';
import assert from 'node:assert/strict';
import {routeKeys} from './hannover-driver.mjs';

test('stalled driver leaves an occupied old trail using the clear forward gear',()=>{
 // Observed 60 Hz simulation stall, not a positive browser/save fixture.
 const s={x:50.057854069550274,z:407.21762672504855,heading:-2.345886870348708,speed:0,expedition:{remaining:500},mission:{index:1,points:[{x:60,z:405},{x:40,z:420},{x:30,z:430}]}};
 const cars=[{x:53.845006612912805,z:405.2137948135099},{x:49.230476002848945,z:403.2483150116507},{x:47.90607852843439,z:405.94015569161456}];
 const memory={initialized:true,reverse:true,remaining:501,stopped:4,trail:[{x:56,z:405}],clear:()=>true};
 const keys=routeKeys(s,cars,memory);assert.ok(memory.escape);assert.ok(Math.hypot(memory.escape.x-56,memory.escape.z-405)>1);assert.ok(keys.includes('w'));assert.equal(keys.includes('s'),false);assert.equal(s.x,50.057854069550274);assert.equal(s.expedition.remaining,500);
});

test('native driver cannot reverse through the exact narrow Hannover building contact',async()=>{
 const {readFileSync}=await import('node:fs');
 const {setHamburg}=await import('../web/src/geography.js');
 const {createHamburgColliders}=await import('../web/src/hamburg-collision.js');
 const map=JSON.parse(readFileSync('public/maps/hannover.json','utf8'));setHamburg(map);
 const colliders=createHamburgColliders(map);
 const clear=point=>!colliders.some(collider=>collider.hit(point,1.25));
 const state={x:220.65009792519538,z:324.01401156678907,heading:-1.448352052658584,speed:.115,mission:{index:0,points:[{x:176.52,z:334.42}]}};
 const at=distance=>({x:state.x+Math.sin(state.heading)*distance,z:state.z+Math.cos(state.heading)*distance});
 assert.equal(clear(at(0)),true);
 assert.equal(clear(at(.005)),false);
 assert.equal(clear(at(.025)),false);
 assert.equal(clear(at(.2)),false);
 assert.equal(clear(at(.4)),true,'a clear distant endpoint cannot establish immediate reachability');
 assert.equal(clear(at(-.025)),true);
 const before=structuredClone(state);
 const keys=routeKeys(state,[],{clear,life:{cars:[],people:[]}});
 assert.ok(keys.includes('w'),'the actual clear forward gear must be available');
 assert.equal(keys.includes('s'),false,'never select reverse through the native building contact');
 assert.deepEqual(state,before,'planning cannot mutate native game state');
});
