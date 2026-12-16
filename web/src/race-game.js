// Original closed-course browser adaptation of supplied JS 03; no GTA assets.
export const RACE_KEY='hephzibah-behulah-adigun-neon-circuit-v1';
export const LAPS=5;
export const TRACK=[{x:0,z:30},{x:0,z:-30},{x:60,z:-30},{x:60,z:30}];
export const ROADBLOCK={x:57,z:0,w:4,d:2};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const length=240;
export function trackPoint(progress,offset=0){const p=((progress%length)+length)%length,i=Math.floor(p/60),f=(p%60)/60,a=TRACK[i],b=TRACK[(i+1)%4],dx=(b.x-a.x)/60,dz=(b.z-a.z)/60;return {x:a.x+(b.x-a.x)*f-dz*offset,z:a.z+(b.z-a.z)*f+dx*offset,angle:Math.atan2(-dx,-dz)};}
export function onRoad(x,z){return x>=-8&&x<=68&&z>=-38&&z<=38&&!(x>8&&x<52&&z> -22&&z<22);}
export function newRace(language='en',record={wins:0,best:0}){return {version:1,language:['en','de','yo','pcm'].includes(language)?language:'en',phase:'ready',x:0,z:30,angle:0,speed:0,damage:0,elapsed:0,time:300,countdown:3,checkpoint:1,lap:0,passed:0,nitro:3,boost:0,boostLatch:false,drift:0,roadblockHits:0,rivals:Array.from({length:7},(_,i)=>({id:i,progress:-8-i*5,speed:12.3+i*.24,lane:i%3*2,finished:null})),record:{wins:record.wins||0,best:record.best||0},finishPlace:null,reason:null};}
export function startRace(s){if(s.phase==='ready')s.phase='countdown';}
export function racePlace(s){const a=TRACK[(s.checkpoint+3)%4],b=TRACK[s.checkpoint],along=((s.x-a.x)*(b.x-a.x)+(s.z-a.z)*(b.z-a.z))/60,progress=s.passed*60+clamp(along,0,59.99);return 1+s.rivals.filter(r=>r.progress>progress).length;}
function end(s,won,reason){s.phase=won?'won':'lost';s.reason=reason;s.speed=0;if(won){s.record.wins++;if(!s.record.best||s.elapsed<s.record.best)s.record.best=s.elapsed;}}
export function tickRace(s,keys,delta){const dt=clamp(delta,0,.025);if(dt<=0)return;if(s.phase==='countdown'){s.countdown=Math.max(0,s.countdown-dt);if(s.countdown===0)s.phase='racing';return;}if(s.phase!=='racing')return;
 s.elapsed+=dt;s.time=Math.max(0,s.time-dt);if(s.time===0){end(s,false,'timeout');return;}
 if(keys.boost&&!s.boostLatch&&s.nitro>0&&s.speed>2){s.nitro--;s.boost=1.5;}s.boostLatch=!!keys.boost;s.boost=Math.max(0,s.boost-dt);
 const throttle=(keys.up?1:0)-(keys.down?1:0),steer=(keys.left?1:0)-(keys.right?1:0),sliding=keys.drift&&Math.abs(s.speed)>5;
 s.speed+=throttle*(s.boost>0?27:18)*dt;s.speed*=Math.exp(-(keys.brake?6:throttle?.32:1.6)*dt);s.speed=clamp(s.speed,-7,s.boost>0?34:24);s.angle+=steer*dt*(sliding?2.3:1.8)*clamp(s.speed/6,-1,1);if(sliding&&steer)s.drift+=Math.abs(s.speed)*dt;
 const nx=s.x-Math.sin(s.angle)*s.speed*dt,nz=s.z-Math.cos(s.angle)*s.speed*dt;
 const wall=!onRoad(nx,nz),block=s.lap>=2&&Math.abs(nx-ROADBLOCK.x)<ROADBLOCK.w/2+1&&Math.abs(nz-ROADBLOCK.z)<ROADBLOCK.d/2+1;
 if(wall||block){s.damage+=Math.abs(s.speed)*dt*(block?18:8);s.speed*=.3;if(block)s.roadblockHits++;}else{s.x=nx;s.z=nz;}
 for(const r of s.rivals){if(r.finished!==null)continue;const before=r.progress;r.progress+=r.speed*dt;const rp=trackPoint(r.progress,r.lane);if(Math.hypot(s.x-rp.x,s.z-rp.z)<2.5&&Math.abs(s.speed)>4){s.speed*=Math.pow(.97,dt/.025);s.damage+=dt*3;}if(r.progress>=LAPS*length){r.finished=s.elapsed-(r.progress-LAPS*length)/r.speed;r.progress=LAPS*length;}if(before>r.progress)throw Error('Rival progress moved backwards');}
 if(s.damage>=100){end(s,false,'wreck');return;}
 const target=TRACK[s.checkpoint];if(Math.hypot(s.x-target.x,s.z-target.z)<6){const prev=TRACK[(s.checkpoint+3)%4],dx=target.x-prev.x,dz=target.z-prev.z,forward=(-Math.sin(s.angle)*dx-Math.cos(s.angle)*dz)*s.speed;if(forward>0){s.passed++;s.checkpoint=(s.checkpoint+1)%4;if(s.checkpoint===1)s.lap++;if(s.lap===LAPS){s.finishPlace=1+s.rivals.filter(r=>r.finished!==null&&r.finished<=s.elapsed).length;end(s,s.finishPlace===1,s.finishPlace===1?'first':'outpaced');}}}
}
export function restoreRace(raw){try{if(!raw||raw.version!==1||!['ready','countdown','racing','won','lost'].includes(raw.phase)||!['en','de','yo','pcm'].includes(raw.language))return null;const n=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;if(!n(raw.x,-8,68)||!n(raw.z,-38,38)||!onRoad(raw.x,raw.z)||!n(raw.angle,-1e6,1e6)||!n(raw.speed,-7,34)||!n(raw.damage,0,120)||!n(raw.elapsed,0,301)||!n(raw.time,0,300)||!n(raw.countdown,0,3)||!Number.isInteger(raw.passed)||raw.passed<0||raw.passed>20||raw.lap!==Math.floor(raw.passed/4)||raw.checkpoint!==(raw.passed+1)%4||!Number.isInteger(raw.nitro)||!n(raw.nitro,0,3)||!n(raw.boost,0,1.5)||typeof raw.boostLatch!=='boolean'||!n(raw.drift,0,20000)||!Number.isInteger(raw.roadblockHits)||!n(raw.roadblockHits,0,1e6)||!Array.isArray(raw.rivals)||raw.rivals.length!==7||!raw.record||!Number.isInteger(raw.record.wins)||!n(raw.record.wins,0,1e9)||!n(raw.record.best,0,301))return null;
 if(raw.rivals.some((r,i)=>r.id!==i||!n(r.progress,-50,1200)||r.speed!==12.3+i*.24||r.lane!==i%3*2||!(r.finished===null||n(r.finished,0,301))))return null;
 if(raw.phase==='ready'&&(raw.elapsed!==0||raw.passed!==0||raw.countdown!==3))return null;if(Math.abs(raw.elapsed+raw.time-300)>.1)return null;if(raw.rivals.some(r=>(r.finished===null&&r.progress>=1200)||(r.finished!==null&&r.progress!==1200)))return null;
 if(raw.phase==='won'&&(raw.lap!==5||raw.finishPlace!==1))return null;if(!['won','lost'].includes(raw.phase)&&raw.lap>=5)return null;
 const s=newRace(raw.language,raw.record);for(const k of ['phase','x','z','angle','speed','damage','elapsed','time','countdown','checkpoint','lap','passed','nitro','boost','boostLatch','drift','roadblockHits'])s[k]=raw[k];s.rivals=raw.rivals.map(r=>({id:r.id,progress:r.progress,speed:r.speed,lane:r.lane,finished:r.finished}));s.finishPlace=Number.isInteger(raw.finishPlace)&&raw.finishPlace>=1&&raw.finishPlace<=8?raw.finishPlace:null;s.reason=['first','outpaced','wreck','timeout','cancelled'].includes(raw.reason)?raw.reason:null;return s;}catch{return null;}}
export function loadRace(storage){try{return restoreRace(JSON.parse(storage.getItem(RACE_KEY)));}catch{return null;}}
export function saveRace(storage,state){try{storage.setItem(RACE_KEY,JSON.stringify(state));return true;}catch{return false;}}
