import test from 'node:test';
import assert from 'node:assert/strict';
import {driverLock} from '../web/src/vehicle-view-control.js';

test('a parked driver can hand over only after police and witness proceedings',()=>{
 const parked={speed:0,inCar:true,vehicle:90,health:100,wanted:0};
 assert.equal(driverLock(parked),null);
 for(const change of [{speed:-1},{inCar:false},{health:0},{vehicle:0}]){
  assert.equal(driverLock({...parked,...change}),'stop');
 }
 for(const change of [{wanted:1},{incident:{phase:'pursuit'}},{incident:{phase:'cleared'}},{story:{witness:{phase:'return'}}}]){
  assert.equal(driverLock({...parked,...change}),'police');
 }
 assert.equal(driverLock({...parked,story:{witness:{phase:'filed'}}}),null);
});
