import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newGallery,startGallery,tickGallery,cancelGallery,guardAt,galleryVisible,galleryWalkable,restoreGallery,saveGallery,loadGallery,GALLERY_KEY,galleryRayLength} from '../web/src/gallery-game.js';
const run=(s,k,seconds)=>{for(let n=0;n<Math.round(seconds/.025);n++)tickGallery(s,k,.025);};
function walk(s,x,z) {
 for(let n=0;n<2500&&Math.hypot(x-s.x,z-s.z)>.15&&s.phase==='playing';n++) {
  tickGallery(s,{right:x-s.x>.08,left:s.x-x>.08,down:z-s.z>.08,up:s.z-z>.08},.025);
 }
 assert.ok(Math.hypot(x-s.x,z-s.z)<.2,JSON.stringify(s));
}
test('Gallery full movement-driven power, timed swap, escape and one-time record',()=>{
 const s=newGallery('yo');startGallery(s);
 walk(s,-12.5,14);walk(s,-12.5,-12);walk(s,-11,-12);run(s,{action:true},.025);
 assert.equal(s.powerUsed,true);walk(s,-11,-15);walk(s,11,-15);walk(s,11,-12);
 run(s,{action:true},3.1);assert.equal(s.painting,true);assert.equal(s.forgery,false);
 walk(s,11,-15);walk(s,-12.5,-15);walk(s,-12.5,15);walk(s,-11,15);
 run(s,{action:true},.025);assert.equal(s.phase,'won');assert.equal(s.record.wins,1);
 run(s,{action:true},2);assert.equal(s.record.wins,1);assert.ok(restoreGallery(s));
});
test('Guard cone respects direction, range and wall occlusion; patrols move',()=>{
 assert.equal(galleryVisible({x:-2,z:0,angle:Math.PI/2},{x:2,z:0}),false);
 assert.equal(galleryVisible({x:-12,z:-10,angle:0},{x:-12,z:-6}),true);
 assert.equal(galleryVisible({x:-12,z:-10,angle:Math.PI},{x:-12,z:-6}),false);
 assert.equal(galleryVisible({x:-12,z:-10,angle:0},{x:-12,z:0}),false);
 assert.notDeepEqual(guardAt(0,0),guardAt(0,3));assert.ok(Math.abs(galleryRayLength({x:-2,z:0},Math.PI/2,8)-1.5)<.01);
});
test('Actual patrol detects stationary intruder; cover and collisions block movement',()=>{
 const s=newGallery();startGallery(s);s.x=-4;s.z=0;run(s,{},6);assert.equal(s.phase,'lost');assert.equal(s.reason,'caught');
 const c=newGallery();startGallery(c);c.x=-2;c.z=0;run(c,{right:true},2);assert.ok(c.x<-.8);assert.equal(galleryWalkable(0,0),false);
});
test('Swap requires power, stillness, sustained interaction; timer, cancel and pause have real outcomes',()=>{
 const s=newGallery();startGallery(s);s.x=11;s.z=-12;run(s,{action:true},3.5);assert.equal(s.painting,false);
 s.powerUsed=true;s.power=50;run(s,{action:true},1);assert.ok(s.swap>0);run(s,{},.025);assert.equal(s.swap,0);
 const t=newGallery();run(t,{},2);assert.equal(t.elapsed,0);startGallery(t);run(t,{},181);assert.equal(t.reason,'timeout');
 const c=newGallery();startGallery(c);cancelGallery(c);assert.equal(c.reason,'cancelled');
});
test('Gallery save validates progression and isolates existing game namespaces',()=>{
 const data=new Map([['hb-adigungta2027-world-v1','private'],['hephzibah-behulah-adigun-neon-circuit-v1','race']]);
 const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const s=newGallery('pcm');assert.equal(saveGallery(storage,s),true);assert.deepEqual(loadGallery(storage),s);
 assert.equal(data.get('hb-adigungta2027-world-v1'),'private');assert.equal(data.get('hephzibah-behulah-adigun-neon-circuit-v1'),'race');
 for(const changed of [{painting:true},{x:0,z:0},{time:1},{power:30},{phase:'won'},{record:{wins:-1,best:0}},{swap:4}])assert.equal(restoreGallery({...s,...changed}),null);
 data.set(GALLERY_KEY,'{broken');assert.equal(loadGallery(storage),null);
 assert.equal(saveGallery({setItem(){throw Error('quota');}},s),false);
});

import {GALLERY_TEXT} from '../web/src/gallery-text.js';
test('Gallery four-language dictionaries contain every UI key without missing values',()=>{const keys=Object.keys(GALLERY_TEXT.en).sort();for(const lang of ['en','de','yo','pcm']){assert.deepEqual(Object.keys(GALLERY_TEXT[lang]).sort(),keys);for(const value of Object.values(GALLERY_TEXT[lang]))assert.ok(typeof value==='string'&&value.trim().length);}});
