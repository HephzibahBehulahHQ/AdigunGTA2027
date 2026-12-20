import test from 'node:test';
import assert from 'node:assert/strict';
import {instruments} from '../web/src/cockpit.js';
import {addVehicleViewControl} from '../web/src/vehicle-view-control.js';

test('instruments track the active car, reverse and battery without changing saves',()=>{
 const energy=Object.freeze([12.7,30,0,66,100,92]);
 assert.deepEqual(instruments(Object.freeze({speed:-5,car:0,energy})),{gear:'R',speed:18,energy:13,ev:false});
 assert.deepEqual(instruments({speed:0,car:2,energy}),{gear:'D',speed:0,energy:0,ev:true});
 assert.equal(instruments({speed:24,car:5,energy}).speed,86);
});

test('each language exposes cockpit, restore and on-foot guidance',t=>{
 const controls=[];
 const original=globalThis.document;
 t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document;});
 globalThis.document={querySelector:()=>({append:b=>controls.push(b)}),createElement:()=>({})};
 for(const [language,label] of Object.entries({en:'Cockpit',de:'Cockpit',yo:'Ojú awakọ̀',pcm:'Driver seat'})){
  let camera='chase',closed=false;
  const world={getCamera:()=>camera,toggleVehicleView:v=>{camera=v;}};
  const show=inCar=>{addVehicleViewControl(world,{language,inCar},()=>{closed=true;});return controls.at(-1);};
  const enter=show(true);
  assert.equal(enter.textContent,label);
  enter.onclick();
  assert.ok(closed);
  assert.equal(camera,'cockpit');
  assert.notEqual(show(true).textContent,label);
  camera='chase';
  const unavailable=show(false);
  assert.ok(unavailable.disabled&&unavailable.title);
 }
});
