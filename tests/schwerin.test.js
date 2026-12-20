import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setHamburg,hub} from '../web/src/geography.js';
import {STOPS,createRegionState,startRegionMission,tickRegion,cameraAccess,submitPhoto,regionSnapshot,restoreRegion,recoverRegion} from '../web/src/schwerin-mission.js';
import {streetAxis} from '../web/src/schwerin-camera.js';
import {SCHWERIN_TEXT} from '../web/src/schwerin-text.js';
const map=JSON.parse(readFileSync('public/maps/schwerin.json'));
setHamburg(map);
test('three mapped camera bearings and four complete language dictionaries',()=>{
 for(const key of STOPS){
  assert.ok(Number.isFinite(streetAxis(key)));
  assert.equal(map.hubs[key].name,map.hubs[key].sourceStreet);
 }
 for(const lang of ['en','de','yo','pcm'])for(const key of Object.keys(SCHWERIN_TEXT.en))assert.ok(SCHWERIN_TEXT[lang][key]?.trim());
});
test('photo contact requires route completion, parking, foot access and centred aim',()=>{
 const s=createRegionState();
 startRegionMission(s);
 assert.equal(cameraAccess(s),'route');
 tickRegion(s,{},.025,[]);
 assert.equal(cameraAccess(s),'exit');
 assert.equal(submitPhoto(s,0),false);
 s.inCar=false;
 s.carX+=26;
 assert.equal(cameraAccess(s),'park');
 s.carX-=26;
 assert.equal(cameraAccess(s),'camera');
 for(const angle of [null,NaN,.051,-1])assert.equal(submitPhoto(s,angle),false);
 assert.equal(submitPhoto(s,.02),true);
 assert.equal(submitPhoto(s,.02),false);
 assert.equal(s.expedition.stage,1);
 const snapshot=regionSnapshot(s);
 assert.deepEqual(restoreRegion(snapshot).expedition.shots,['station']);
 for(const patch of [{stage:0},{shots:['lake']},{remaining:-1},{phase:'unknown'},{shots:STOPS}]){
  assert.equal(restoreRegion({...snapshot,expedition:{...snapshot.expedition,...patch}}),null);
 }
});
test('deadline loss, recovery and replay pay the completed survey only once',()=>{
 const s=createRegionState();
 startRegionMission(s);s.expedition.remaining=.01;
 tickRegion(s,{},.025,[]);
 assert.equal(s.result.won,false);assert.equal(s.cash,1500);
 for(const reward of [1750,0]){
  recoverRegion(s);startRegionMission(s);
  for(const key of STOPS){
   const pose=hub(key);
   Object.assign(s,pose,{carX:pose.x,carZ:pose.z,inCar:false});
   s.expedition.phase='photo';s.mission=null;
   assert.ok(submitPhoto(s,0));
  }
  assert.equal(s.result.reward,reward);assert.equal(s.cash,3250);
  assert.ok(restoreRegion(regionSnapshot(s)).expedition.completed);
 }
});
