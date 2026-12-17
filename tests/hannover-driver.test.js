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
