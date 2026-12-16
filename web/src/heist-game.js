// Original standalone adaptation of supplied Lua 07. No FiveM or GTA assets.
export const HEIST_KEY='hephzibah-behulah-adigun-armored-heist-v1';
export const TRUCK={x:0,z:0}, CARGO={x:0,z:5}, STASH={x:0,z:-95};
export const BUILDINGS=[{x:-25,z:-25,w:28,d:52},{x:25,z:-25,w:28,d:52},{x:-28,z:32,w:20,d:28},{x:29,z:36,w:20,d:25},{x:-27,z:-80,w:25,d:25},{x:27,z:-82,w:25,d:26}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function freshHeist(language='en',record={wins:0,best:0}){return {version:1,language:['en','de','yo','pcm'].includes(language)?language:'en',phase:'sealed',x:0,z:18,inCar:false,car:{x:8,z:12,angle:0,speed:0},tool:0,opened:false,loot:false,alarm:false,time:180,health:100,damage:0,elapsed:0,clear:0,guards:[{x:38,z:13},{x:-38,z:13}],record:{wins:Number.isInteger(record.wins)?Math.max(0,record.wins):0,best:Number.isFinite(record.best)?Math.max(0,record.best):0},reason:null};}
export function blocked(x,z,radius=0.5){if(Math.abs(x)>57-radius||z< -113+radius||z>65-radius)return true;return BUILDINGS.some(b=>Math.abs(x-b.x)<b.w/2+radius&&Math.abs(z-b.z)<b.d/2+radius)||Math.abs(x)<2+radius&&Math.abs(z)<4+radius;}
function move(o,x,z,r){let hit=false;if(!blocked(x,o.z,r))o.x=x;else hit=true;if(!blocked(o.x,z,r))o.z=z;else hit=true;return hit;}
export function toggleHeistCar(s){if(['won','lost'].includes(s.phase))return false;if(!s.inCar){if(distance(s,s.car)>4||Math.abs(s.car.speed)>1)return false;s.inCar=true;s.x=s.car.x;s.z=s.car.z;return true;}if(Math.abs(s.car.speed)>1)return false;for(const side of [-1,1]){const x=s.car.x+Math.cos(s.car.angle)*3*side,z=s.car.z+Math.sin(s.car.angle)*3*side;if(!blocked(x,z,.5)){s.inCar=false;s.x=x;s.z=z;return true;}}return false;}
function lose(s,reason){s.phase='lost';s.reason=reason;s.car.speed=0;}
export function tickHeist(s,keys,dt){if(['won','lost'].includes(s.phase))return;dt=clamp(dt,0,.05);s.elapsed+=dt;s.time=Math.max(0,s.time-dt);if(s.time===0){lose(s,'time');return;}
 if(s.inCar){const c=s.car,drive=(keys.up?1:0)-(keys.down?1:0);c.speed+=drive*12*dt;c.speed*=Math.exp(-(keys.brake?7:drive?.24:1.5)*dt);c.speed=clamp(c.speed,-8,25);c.angle+=((keys.left?1:0)-(keys.right?1:0))*dt*1.6*clamp(c.speed/7,-1,1);const impact=Math.abs(c.speed);if(move(c,c.x-Math.sin(c.angle)*c.speed*dt,c.z-Math.cos(c.angle)*c.speed*dt,1.4)){s.damage+=impact*dt*9;c.speed*=.3;}s.x=c.x;s.z=c.z;
 }else{let x=(keys.right?1:0)-(keys.left?1:0),z=(keys.down?1:0)-(keys.up?1:0);const n=Math.hypot(x,z)||1;move(s,s.x+x/n*5*dt,s.z+z/n*5*dt,.5);}
 const atCargo=!s.inCar&&distance(s,CARGO)<3;
 if(s.phase==='sealed'){s.tool=atCargo&&keys.action?Math.min(4,s.tool+dt):Math.max(0,s.tool-dt*2);if(s.tool>=4){s.opened=true;s.alarm=true;s.phase='opened';}}
 else if(s.phase==='opened'){if(!keys.action)s.tool=0;if(atCargo&&keys.action&&s.tool===0){s.loot=true;s.phase='escape';}}
 if(s.alarm){for(const g of s.guards){const d=distance(g,s);if(d>.1){const speed=s.inCar?12:5.7;move(g,g.x+(s.x-g.x)/d*speed*dt,g.z+(s.z-g.z)/d*speed*dt,.8);}if(distance(g,s)<2.8)s.health=Math.max(0,s.health-dt*22);}const nearest=Math.min(...s.guards.map(g=>distance(g,s)));s.clear=nearest>22?Math.min(3,s.clear+dt):0;}
 if(s.damage>=100||s.health<=0){lose(s,s.health<=0?'caught':'wreck');return;}
 if(s.phase==='escape'&&s.loot&&!s.inCar&&distance(s,STASH)<5&&distance(s.car,STASH)<9&&Math.abs(s.car.speed)<1&&s.clear>=3&&keys.action){s.phase='won';s.car.speed=0;s.record.wins++;if(!s.record.best||s.elapsed<s.record.best)s.record.best=s.elapsed;}
}
export function restoreHeist(raw){try{if(!raw||raw.version!==1||!['sealed','opened','escape','won','lost'].includes(raw.phase)||!['en','de','yo','pcm'].includes(raw.language))return null;const n=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;if(!n(raw.x,-57,57)||!n(raw.z,-113,65)||blocked(raw.x,raw.z,raw.inCar?1.4:.5)||!raw.car||!n(raw.car.x,-57,57)||!n(raw.car.z,-113,65)||blocked(raw.car.x,raw.car.z,1.4)||!n(raw.car.angle,-1e6,1e6)||!n(raw.car.speed,-8,25)||!n(raw.health,0,100)||!n(raw.damage,0,200)||!n(raw.tool,0,4)||!n(raw.time,0,180)||!n(raw.elapsed,0,10000)||!n(raw.clear,0,3)||!Array.isArray(raw.guards)||raw.guards.length!==2||raw.guards.some(g=>!n(g.x,-57,57)||!n(g.z,-113,65))||!raw.record||!Number.isInteger(raw.record.wins)||!n(raw.record.wins,0,1e9)||!n(raw.record.best,0,10000))return null;
 for(const field of ['inCar','opened','loot','alarm'])if(typeof raw[field]!=='boolean')return null;
 if(raw.phase==='sealed'&&(raw.opened||raw.loot||raw.alarm))return null;if(['opened','escape','won'].includes(raw.phase)&&(!raw.opened||!raw.alarm))return null;if(['escape','won'].includes(raw.phase)&&!raw.loot)return null;if(raw.phase==='opened'&&raw.loot)return null;
 if(raw.inCar&&distance(raw,raw.car)>.01)return null;
 // Copy only the schema, never carry arbitrary properties from imported JSON.
 const out=freshHeist(raw.language,raw.record);for(const k of ['phase','x','z','inCar','tool','opened','loot','alarm','time','health','damage','elapsed','clear'])out[k]=raw[k];out.car={x:raw.car.x,z:raw.car.z,angle:raw.car.angle,speed:raw.car.speed};out.guards=raw.guards.map(g=>({x:g.x,z:g.z}));out.reason=['time','caught','wreck','cancelled'].includes(raw.reason)?raw.reason:null;return out;
 }catch{return null;}}
export function saveHeist(storage,s){try{storage.setItem(HEIST_KEY,JSON.stringify(s));return true;}catch{return false;}}
export function loadHeist(storage){try{return restoreHeist(JSON.parse(storage.getItem(HEIST_KEY)));}catch{return null;}}
