import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createState,snapshot,validateSave} from '../web/src/simulation.js';
import {setHamburg} from '../web/src/geography.js';
import {REGIONS,beginTravel,readWorld,applyArrival,validateWorld,playerProfile} from '../web/src/world-travel.js';

for(const city of Object.keys(REGIONS)){
 test(city+' driver survives saving, legacy migration and connected travel',async()=>{
  const map=JSON.parse(readFileSync(new URL('../public/maps/'+city+'.json',import.meta.url)));
  setHamburg(map);
  const local=city==='hamburg';
  const module=local?null:await import('../web/src/'+(city==='berlin'?'region':city)+'-mission.js');
  const save=local?snapshot:module.regionSnapshot;
  const load=local?validateSave:module.restoreRegion;
  const s=local?createState():module.createRegionState();
  if(local){
   const [x,z]=map.spawn;
   Object.assign(s,{city,x,z,carX:x,carZ:z});
  }
  assert.equal(s.driver,'isaac');
  for(const driver of ['isaac','hephzibah']){
   s.driver=driver;
   assert.equal(load(JSON.parse(JSON.stringify(save(s)))).driver,driver);
  }
  const old=save(s);
  const user=local?old:old.player;
  delete user.driver;
  assert.equal(load(old).driver,'isaac');
  for(const bad of ['unknown',null,7,['isaac']]){
   user.driver=bad;
   assert.equal(load(old),null);
  }
  const data=new Map();
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  const destination=local?'berlin':'hamburg';
  assert.equal(beginTravel(storage,city,destination,0,s,save(s)).reason,'ok');
  const world=readWorld(storage);
  assert.equal(load(world.slots[city]).driver,'hephzibah');
  const arrival=createState();
  applyArrival(arrival,world,createState());
  assert.equal(arrival.driver,'hephzibah');
  delete world.player.driver;
  assert.equal(validateWorld(world).player.driver,'isaac');
  world.player.driver='bad';
  assert.equal(validateWorld(world),null);
  assert.equal(playerProfile(world.player),null);
 });
}
