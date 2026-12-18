// Original bounded single-player adaptation of supplied Lua19; no real RF/network transmission.
export const TOWER_SAVE='adigungta2027-signal-tower-v1';
export const TOWER=Object.freeze({height:12,deadline:210,ladder:{x:0,z:-2.8},console:{x:2,z:2},aerial:{x:-2,z:2},exit:{x:12,z:-10}});
export const TOWER_SOLIDS=Object.freeze([
 {kind:'desk',x:-4.5,z:-10,hx:1.45,hz:.55,height:2.6},
 {x:-7,z:-3,hx:2,hz:3,height:3}, {x:7,z:3,hx:2,hz:3,height:3},
 {x:-2.6,z:0,hx:.35,hz:.35,height:12}, {x:2.6,z:0,hx:.35,hz:.35,height:12},
 {x:-2.6,z:4,hx:.35,hz:.35,height:12}, {x:2.6,z:4,hx:.35,hz:.35,height:12}
]);
export const TOWER_PLATFORM_SOLIDS=Object.freeze([{kind:'console',x:2,z:2,hx:.45,hz:.3,height:.9},{kind:'mast',x:-2,z:2,hx:.09,hz:.09,height:1.4}]);
export function towerPlatformClear(x,z,radius=.32){return Number.isFinite(x)&&Number.isFinite(z)&&x>=-3.5&&x<=3.5&&z>=-1.6&&z<=4.5&&!TOWER_PLATFORM_SOLIDS.some(c=>Math.abs(x-c.x)<c.hx+radius&&Math.abs(z-c.z)<c.hz+radius);}
const languages=['en','de','yo','pcm'],distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function createTowerState(language='en',record={attempts:0,wins:0,bestTime:null}){
 return {phase:'ready',stage:'climb',reason:null,language:languages.includes(language)?language:'en',record:{...record},x:0,z:-10,y:0,heading:0,mode:'ground',time:0,remaining:TOWER.deadline,progress:0,channel:1,azimuth:0,patch:false,broadcast:false,exposure:0,police:[],lastInteract:false};
}
export function startTower(s){if(s.phase==='running')return false;const next=createTowerState(s.language,s.record);next.phase='running';next.record.attempts++;Object.assign(s,next);return true;}
export function cancelTower(s){if(s.phase!=='running')return false;Object.assign(s,createTowerState(s.language,s.record));return true;}
export function towerClear(x,z,y=0,radius=.32){return Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<=13.5&&Math.abs(z)<=13.5&&!TOWER_SOLIDS.some(b=>y<b.height&&Math.abs(x-b.x)<b.hx+radius&&Math.abs(z-b.z)<b.hz+radius);}
export function towerSight(a,b){
 const length=distance(a,b),steps=Math.max(1,Math.ceil(length/.2));
 for(let i=1;i<steps;i++){const f=i/steps,x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f;if(TOWER_SOLIDS.some(c=>Math.abs(x-c.x)<c.hx&&Math.abs(z-c.z)<c.hz))return false;}return true;
}
export function towerTarget(s){return s.stage==='climb'?TOWER.ladder:s.stage==='align'?TOWER.aerial:s.stage==='tune'||s.stage==='broadcast'?TOWER.console:s.mode==='ground'?TOWER.exit:TOWER.ladder;}
export function towerTool(s,action,value){
 if(s.phase!=='running'||s.mode!=='platform')return false;
 if(action==='azimuth'&&s.stage==='align'&&distance(s,TOWER.aerial)<1.5&&Number.isInteger(value)&&value>=0&&value<=180&&value%15===0){s.azimuth=value;if(value===90)s.stage='tune';return true;}
 if(s.stage==='tune'&&distance(s,TOWER.console)<1.5){
  if(action==='channel'&&Number.isInteger(value)&&value>=1&&value<=4)s.channel=value;
  else if(action==='patch'&&typeof value==='boolean')s.patch=value;else return false;
  if(s.channel===3&&s.patch)s.stage='broadcast';return true;
 }return false;
}
function lose(s,reason){s.phase='lost';s.reason=reason;s.progress=0;}
function advancePolice(s,dt){
 if(!s.broadcast)return;
 if(s.police.length===0)s.police=[{x:-12,z:10,heading:0,route:0}];
 // Original response route avoids containers. Ground pursuit uses the same solid collision tests.
 const route=[{x:-11,z:5},{x:-11,z:-8},{x:-3,z:-8}];
 for(const p of s.police){let target=s.mode==='ground'&&distance(p,s)<12&&towerSight(p,s)?s:route[p.route];if(distance(p,target)<.7&&target!==s)p.route=(p.route+1)%route.length;const moving=distance(p,target)>=.7,angle=Math.atan2(target.x-p.x,target.z-p.z),dx=moving?Math.sin(angle)*2*dt:0,dz=moving?Math.cos(angle)*2*dt:0;p.heading=angle;if(towerClear(p.x+dx,p.z,.0,.35))p.x+=dx;if(towerClear(p.x,p.z+dz,.0,.35))p.z+=dz;
  if(s.mode==='ground'&&distance(p,s)<6&&towerSight(p,s))s.exposure=clamp(s.exposure+dt*(distance(p,s)<1.5?1.5:.12),0,1);else s.exposure=clamp(s.exposure-dt*.3,0,1);
 }if(s.exposure>=1)lose(s,'caught');
}
function step(s,input,dt){
 s.time+=dt;s.remaining=Math.max(0,TOWER.deadline-s.time);if(s.remaining===0){lose(s,'deadline');return;}
 const pressed=!!input.interact&&!s.lastInteract;s.lastInteract=!!input.interact;
 if(s.mode==='ladder'){
  const direction=(input.up?1:0)-(input.down?1:0);s.y=clamp(s.y+direction*2.4*dt,0,TOWER.height);s.x=0;s.z=TOWER.ladder.z;s.heading=0;
  if(s.y>=TOWER.height&&direction>0){s.mode='platform';s.z=-1.5;if(s.stage==='climb')s.stage='align';}
  else if(s.y<=0&&direction<0){s.mode='ground';s.z=-4;}
 }else{
  const dx=(input.right?1:0)-(input.left?1:0),dz=(input.up?1:0)-(input.down?1:0),length=Math.hypot(dx,dz),speed=input.sprint?4:2.8;
  if(length){const vx=dx/length*speed*dt,vz=dz/length*speed*dt;s.heading=Math.atan2(dx,dz);if(s.mode==='platform'){if(towerPlatformClear(s.x+vx,s.z))s.x+=vx;if(towerPlatformClear(s.x,s.z+vz))s.z+=vz;}else{if(towerClear(s.x+vx,s.z))s.x+=vx;if(towerClear(s.x,s.z+vz))s.z+=vz;}}
  if(pressed&&distance(s,TOWER.ladder)<1.7&&(s.mode==='ground'||s.mode==='platform')){s.mode='ladder';s.x=0;s.z=TOWER.ladder.z;}
 }
 if(s.stage==='broadcast'){
  const holding=input.interact&&!input.up&&!input.down&&!input.left&&!input.right&&s.mode==='platform'&&distance(s,TOWER.console)<1.5;
  s.progress=holding?s.progress+dt:0;
  if(s.progress>=4&&!s.broadcast){s.broadcast=true;}
  if(s.progress>=12){s.stage='escape';s.progress=12;}
 }
 advancePolice(s,dt);if(s.phase!=='running')return;
 if(s.stage==='escape'&&s.mode==='ground'&&distance(s,TOWER.exit)<1){s.phase='won';s.record.wins++;s.record.bestTime=s.record.bestTime===null?s.time:Math.min(s.record.bestTime,s.time);}
}
export function tickTower(s,input={},dt=0){if(s.phase!=='running'||!Number.isFinite(dt)||dt<=0)return;let left=Math.min(dt,.25);while(left>1e-8&&s.phase==='running'){const d=Math.min(left,.01);step(s,input,d);left-=d;}}
export function towerRecord(s){return {version:1,game:'signal-tower',language:s.language,record:{...s.record}};}
export function parseTowerRecord(v){
 if(v?.version!==1||v.game!=='signal-tower'||!languages.includes(v.language))return null;const r=v.record;
 if(!r||!Number.isInteger(r.attempts)||r.attempts<0||r.attempts>1e7||!Number.isInteger(r.wins)||r.wins<0||r.wins>r.attempts||!(r.bestTime===null||Number.isFinite(r.bestTime)&&r.bestTime>0&&r.bestTime<=TOWER.deadline)||r.wins===0&&r.bestTime!==null||r.wins>0&&r.bestTime===null)return null;
 return {language:v.language,record:{attempts:r.attempts,wins:r.wins,bestTime:r.bestTime}};
}
