import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createState,enterHamburg,startStory,tick,repairVehicle,tuneVehicle,purchaseHome,distance} from '../web/src/simulation.js';
import {setHamburg,hub,routeBetween} from '../web/src/geography.js';
import {storyTarget,workshop,safehouse} from '../web/src/chapter.js';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';
const map=JSON.parse(fs.readFileSync('public/maps/hamburg.json'));setHamburg(map);const colliders=createHamburgColliders(map),s=enterHamburg(createState());
test('all five chapter steps are achievable through driving inputs with the actual collision map',()=>{
let evade=null,ei=0;
for(let phase=0;phase<5;phase++){
 startStory(s);let done=false;
 for(let frame=0;frame<100000;frame++){
  let target=storyTarget(s);if(s.mission?.phase==='evade'){if(!evade||ei>=evade.length){evade=routeBetween(s,hub(ei%2?'berliner-tor':'jungfernstieg'));ei=0;}while(evade[ei]&&distance(s,evade[ei])<10)ei++;target=evade[ei]||hub('jungfernstieg');}
  if(!target)target=s.mission?.points[s.mission.index];if(!target)break;
  const goal=phase===1?workshop():phase===4?safehouse():null;
  if(goal&&distance(s,goal)<13){tick(s,{brake:true},.025,colliders);if(Math.abs(s.speed)<3){if(phase===1){repairVehicle(s);tuneVehicle(s);tick(s,{},.025,colliders);}else purchaseHome(s);if(s.story.step>phase){done=true;break;}}continue;}
  const desired=Math.atan2(-(target.x-s.x),-(target.z-s.z));let err=Math.atan2(Math.sin(desired-s.heading),Math.cos(desired-s.heading));const v=Math.abs(err)>.8?5:Math.abs(err)>.3?10:32;
  tick(s,{up:s.speed<v-1,brake:s.speed>v+1,left:err>.04,right:err<-.04},.025,colliders);
  if(s.result){if(s.result.won){done=true;break;}assert.fail(s.result.reason);}

 }
 assert.ok(done,'stage '+phase+' must finish');s.result=null;
}
assert.equal(s.story.completed,true);assert.equal(s.cash,1400);assert.equal(s.property,true);
});
