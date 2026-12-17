import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createState,toggleVehicle} from '../web/src/simulation.js';
import {setHamburg} from '../web/src/geography.js';
import {createHamburgColliders} from '../web/src/hamburg-collision.js';
import {setLanguage,text} from '../web/src/languages.js';
const cases=JSON.parse(fs.readFileSync(new URL('./data/regional-unsafe-exits.json',import.meta.url))).cases;
for(const {city,found}of cases)test(`${city}: leave a clear car without entering the observed source obstruction`,()=>{
 const map=JSON.parse(fs.readFileSync(new URL(`../public/maps/${city}.json`,import.meta.url)));setHamburg(map);const colliders=createHamburgColliders(map),s=createState();Object.assign(s,found.car,{city:'hamburg',inCar:true,speed:0});
 assert.equal(colliders.some(c=>c.hit(s,1.25)),false);assert.equal(colliders.some(c=>c.hit(found.unsafeExit,.5)),true);
 assert.equal(toggleVehicle(s,colliders),'On foot · F to enter your car.');assert.equal(s.inCar,false);assert.equal(colliders.some(c=>c.hit(s,.5)),false);assert.equal(s.carX,found.car.x);assert.equal(s.carZ,found.car.z);assert.equal(s.carHeading,found.car.heading);assert.equal(s.cash,1500);
});
test('no clear path refuses exit without changing player, car or profile',()=>{const s=createState(),before=structuredClone(s);assert.equal(toggleVehicle(s,[{hit:()=>true}]),'No clear exit. Move the car to an open space.');assert.deepEqual(s,before);});
test('moving exit refusal retains the existing speed guard',()=>{const s=createState();s.speed=8;const before=structuredClone(s);assert.equal(toggleVehicle(s,[{hit:()=>false}]),'Stop the vehicle before getting out.');assert.deepEqual(s,before);});
test('blocked exit explanation is translated in all four written languages',()=>{globalThis.document={documentElement:{}};try{for(const lang of ['en','de','yo','pcm']){setLanguage(lang);const value=text('No clear exit. Move the car to an open space.');assert.ok(value);if(lang!=='en')assert.notEqual(value,'No clear exit. Move the car to an open space.');}}finally{delete globalThis.document;}});
