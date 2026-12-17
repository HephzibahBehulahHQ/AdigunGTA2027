import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {setHamburg} from '../web/src/geography.js';
import {createRegionState} from '../web/src/hannover-mission.js';
import {createHannoverProps} from '../web/src/hannover-props.js';
import {actionPoint} from '../web/src/hannover-points.js';
setHamburg(JSON.parse(fs.readFileSync('public/maps/hannover.json')));
test('original Hannover crew and toolbox follow custody and release their GPU resources',()=>{
 const scene=new THREE.Scene(),props=createHannoverProps(scene),s=createRegionState();const root=scene.children[0],toolbox=root.getObjectByName('Crew toolbox');assert.equal(props.stats().crewContacts,2);props.update(s,.1);assert.equal(toolbox.position.x,actionPoint('schiffgraben').x+.7);
 s.expedition.hasToolkit=true;s.inCar=false;s.x=15;s.z=20;s.heading=0;props.update(s,.1);assert.equal(toolbox.position.x,15.48);assert.equal(toolbox.position.z,20);assert.equal(toolbox.position.y,.57);
 s.inCar=true;s.carX=10;s.carZ=30;s.carHeading=0;props.update(s,.1);assert.equal(toolbox.position.x,10.48);assert.equal(toolbox.position.y,.85);
 s.expedition.hasToolkit=false;s.expedition.visited=['schiffgraben','friederiken'];props.update(s,.1);assert.equal(toolbox.position.x,actionPoint('friederiken').x+.7);s.expedition.phase='failed';props.update(s,.1);assert.equal(toolbox.visible,false);
 const resources=new Set();root.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material)resources.add(o.material);});let released=0;for(const resource of resources)resource.addEventListener('dispose',()=>released++);props.dispose();props.dispose();assert.equal(released,resources.size);assert.equal(scene.children.length,0);assert.equal(props.stats().disposed,true);
});
