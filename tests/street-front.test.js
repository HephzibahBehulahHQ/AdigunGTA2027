import test from 'node:test';
import assert from 'node:assert/strict';
import {frontStyle,prepareFront} from '../web/src/street-front.js';
import {facadeGeometry} from '../web/src/facades.js';

const b={id:'422',p:[[0,0],[9,0],[9,15],[0,15]],h:14.25,type:'apartments'};
test('honor authored landmarks, keep elevated roof plates and utility sheds windowless',()=>{
 assert.equal(frontStyle(b,{profile:'warehouse'}),'warehouse');
 assert.equal(frontStyle(b,{profile:'glass'}),'glass');
 for(const type of ['roof','garage','carport','shed'])assert.equal(frontStyle({...b,type}),'plain');
 assert.equal(frontStyle({...b,type:'office'}),'glass');
 assert.equal(frontStyle({...b,base:13}),'plain');
});
test('whole bays preserve footprint, height, face normals and per-building tint across renders',()=>{
 const build=base=>{
  const building={...b,base};
  const {walls}=facadeGeometry(building);
  const {position,normal,uv}=walls.attributes;
  const before=position.array.slice(),direction=normal.array.slice();
  prepareFront(walls,building);
  assert.deepEqual(position.array,before);assert.deepEqual(normal.array,direction);
  assert.equal(walls.attributes.color.count,position.count);
  assert.ok(walls.attributes.color.normalized);
  for(let i=0;i<uv.count;i++){
   assert.ok(Number.isInteger(uv.getX(i)));
   assert.ok(Number.isInteger(uv.getY(i)));
   if(base>1)assert.ok(uv.getY(i)>=1);
  }
  return walls.attributes.color.array;
 };
 assert.deepEqual(build(0),build(2.5));
});
