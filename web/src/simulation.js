import {activeIncident,reportCrash,tickIncident,restoreIncident} from './incident-response.js';
import {findVehicleExit} from './vehicle-access.js';
import {freshEnergy,restoreEnergy,energyLevel,consumeEnergy,reserveEnergy} from './vehicle-energy.js';
import {harborSpec,harborDestination,HARBOR_MODES} from './harbor-mission.js';
import {landmark,landmarkRoute} from './landmarks.js';
import {restoreWitness,chapterState,chapterSpec,workshop,safehouse,cityOperatorSpec} from './chapter.js';
import {hamburg,hub,routeBetween,nearestNode} from './geography.js';
export const SAVE_KEY = 'hb-adigungta2027-save-v1';
export const GRID = [-216,-144,-72,0,72,144,216];
export const LIMIT = 250;
export const CARS = [
 {name:'Adigun S1',class:'SPORT',color:0xd4af37,price:0,max:45,accel:23,grip:2.6},
 {name:'Oluwole GT',class:'GRAND TOURER',color:0x2563eb,price:3500,max:51,accel:25,grip:2.4},
 {name:'Isaac Volt R',class:'ELECTRIC',color:0x22d3ee,price:5500,max:48,accel:31,grip:2.8},
 {name:'Behulah V8',class:'MUSCLE',color:0xc9513d,price:6500,max:57,accel:28,grip:2.1},
 {name:'Hephzibah Runner',class:'SUPERCAR',color:0xa78bfa,price:10000,max:64,accel:33,grip:2.7},
 {name:'Behulah Sentinel',class:'UTILITY',color:0xf8fafc,price:4200,max:39,accel:19,grip:2.9}
];
export const ROUTES = [
 [[0,72],[72,72],[72,0],[0,0],[0,72]],
 [[0,144],[-72,144],[-144,144],[-144,72],[-72,72],[0,72]],
 [[72,72],[144,72],[216,72],[216,-72],[144,-72],[72,-72],[72,0]],
 [[0,0],[0,-72],[-72,-72],[-72,-144],[72,-144],[72,0]]
];
export const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
export const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
export function random(seed) { let t=seed>>>0;return ()=>{t+=0x6d2b79f5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return ((r^r>>>14)>>>0)/4294967296;}; }
export function contract(level=1) {
 level=clamp(Math.trunc(level),1,10000);
 const rand=random(level*7919), tier=Math.floor((level-1)/1000);
 const type=level===1?'delivery':['delivery','race','getaway','heist'][(level-1)%4];
 const routeIndex=level<=8?Math.floor((level-1)/4):Math.floor(rand()*ROUTES.length);
 let points=ROUTES[routeIndex].slice(0,level===1?3:undefined).map(([x,z])=>({x,z}));
 if(level>8) {
  // Fourteen binary road choices uniquely encode levels 9–10,000 in actual gate sequences.
  // Every grid node has at least two valid neighbors; no two bit values select the same edge.
  const digits=level-9;let x=0,z=72;points=[{x,z}];
  for(let step=0;step<14+Math.min(3,tier);step++){
   const choices=[[1,0],[0,1],[-1,0],[0,-1]].filter(([dx,dz])=>Math.abs(x+dx*72)<=216&&Math.abs(z+dz*72)<=216);
   const bit=step<14?Math.floor(digits/2**step)%2:Math.floor(rand()*2);
   const [dx,dz]=choices[bit];x+=dx*72;z+=dz*72;points.push({x,z});
  }
 }
 const length=points.reduce((d,p,i)=>d+(i?distance(p,points[i-1]):100),0);
 return {id:level,type,routeIndex,title:{delivery:'Harbor express',race:'Midnight circuit',getaway:'Lose the tail',heist:'The gold reserve'}[type],points,seconds:Math.ceil(length/(7+tier*.35))+65+(type==='heist'?25:0),reward:Math.round(750+level*3+length*2),hold:type==='heist'?25:0,stars:type==='delivery'?0:type==='race'?1:type==='getaway'?2:4};
}
export const validDriver=value=>value==='isaac'||value==='hephzibah';
export function createState() {return {x:0,z:112,heading:0,speed:0,inCar:true,car:0,carX:0,carZ:112,carHeading:0,health:100,vehicle:100,cash:1500,armor:0,wanted:0,heat:0,level:1,completed:0,bestTime:null,owned:[0],energy:freshEnergy(),tuning:0,property:false,elapsed:0,clock:17.65,weather:'clear',city:'legacy',driver:'isaac',language:'en',voiceLanguage:'en',story:chapterState(),harbor:{completed:false,bestTime:null},discoveries:[],exploration:null,discoveryNotice:null,mission:null,result:null,police:[],rivals:[],collisionCooldown:0,cheated:false};}
export function startMission(s,level=s.level) {
 s.exploration=null;const spec=s.city==='hamburg'?cityOperatorSpec(level,s):contract(level);s.story.active=false;
 s.mission={...spec,index:0,remaining:spec.seconds,elapsed:0,holdRemaining:spec.hold,phase:spec.hold?'hold':'route'};
 s.result=null;s.wanted=Math.max(s.wanted,spec.stars);s.heat=0;
 s.rivals=makeRivals(s,spec);
 return s.mission;
}
export function finish(s,won,reason) {
 if(!s.mission)return;
 const m=s.mission;
 if(m.harborMission){const reward=won&&!s.harbor.completed?m.reward:0;if(won){s.cash+=reward;s.harbor.completed=true;s.harbor.bestTime=s.harbor.bestTime===null?m.elapsed:Math.min(s.harbor.bestTime,m.elapsed);}s.result={won,reason,reward,time:m.elapsed,id:m.id,harbor:true};s.mission=null;return;}
 s.result={won,reason,reward:won?m.reward:0,time:m.elapsed,id:m.id,storyStep:m.storyStep};
 if(won&&m.storyStep!==undefined){if(m.storyStep===s.story.step){s.cash+=m.reward;advanceStory(s);}s.mission=null;s.rivals=[];return;}
 if(won){s.cash+=m.reward;s.completed++;s.level=Math.min(10000,Math.max(s.level,m.id+1));s.bestTime=s.bestTime===null?m.elapsed:Math.min(s.bestTime,m.elapsed);}
 s.mission=null;s.rivals=[];
}
export function toggleVehicle(s,colliders=[]) {
 if(s.inCar){if(Math.abs(s.speed)>4)return 'Stop the vehicle before getting out.';const point=colliders.length?findVehicleExit(s,colliders,s.city==='hamburg'?hamburg().bounds:[[-LIMIT,-LIMIT],[LIMIT,LIMIT]]):{x:s.x+Math.cos(s.heading)*5,z:s.z+Math.sin(s.heading)*5};if(!point)return 'No clear exit. Move the car to an open space.';s.carX=s.x;s.carZ=s.z;s.carHeading=s.heading;s.x=point.x;s.z=point.z;s.inCar=false;s.speed=0;return 'On foot · F to enter your car.';}
 if(distance(s,{x:s.carX,z:s.carZ})>11)return 'Move closer to your parked car.';
 s.x=s.carX;s.z=s.carZ;s.heading=s.carHeading;s.inCar=true;return 'Engine on · W to accelerate.';
}
export function buyCar(s,index) {const c=CARS[index];if(!c)return false;if(!s.owned.includes(index)){if(s.cash<c.price)return false;s.cash-=c.price;s.owned.push(index);}s.car=index;s.vehicle=100;s.speed=0;return true;}
export function nearestGrid(v){return GRID.reduce((a,b)=>Math.abs(a-v)<Math.abs(b-v)?a:b);}
function chase(s,p,dt) {
 if(!p.target||distance(p,p.target)<3){
  const gx=nearestGrid(p.x),gz=nearestGrid(p.z),tx=nearestGrid(s.x),tz=nearestGrid(s.z);
  if(Math.abs(p.x-gx)>3||Math.abs(p.z-gz)>3)p.target={x:gx,z:gz};
  else if(gx!==tx)p.target={x:gx+Math.sign(tx-gx)*72,z:gz};
  else if(gz!==tz)p.target={x:gx,z:gz+Math.sign(tz-gz)*72};
  else p.target=Math.abs(s.x-gx)<13?{x:gx,z:s.z}:{x:s.x,z:gz};
 }
 const dx=p.target.x-p.x,dz=p.target.z-p.z,len=Math.hypot(dx,dz);
 if(len>0){const step=Math.min(len,(18+s.wanted*2)*dt);p.x+=dx/len*step;p.z+=dz/len*step;p.heading=Math.atan2(-dx,-dz);}
}
export function tick(s,input,dt,colliders=[]) {
 dt=clamp(dt,0,.05);s.elapsed+=dt;s.clock=(s.clock+dt/180)%24;s.collisionCooldown=Math.max(0,s.collisionCooldown-dt);
 const car=CARS[s.car],old={x:s.x,z:s.z},throttle=(input.up?1:0)-(input.down?1:0),steer=(input.right?1:0)-(input.left?1:0);
 if(s.inCar){
  const max=car.max*(1+s.tuning*.08)*(input.boost?1.2:1);
  s.speed+=(energyLevel(s)>0?throttle:0)*car.accel*dt;
  if(!throttle||energyLevel(s)<=0)s.speed*=Math.exp(-.6*dt);
  if(input.brake)s.speed*=Math.exp(-2.2*dt);
  s.speed=clamp(s.speed,-max*.35,max);
  s.heading-=steer*car.grip*dt*clamp(Math.abs(s.speed)/12,0,1)*Math.sign(s.speed)*(input.brake?1.5:1);
  s.x-=Math.sin(s.heading)*s.speed*dt;s.z-=Math.cos(s.heading)*s.speed*dt;
 } else {const v=input.boost?12:7,dx=(input.right?1:0)-(input.left?1:0),dz=(input.down?1:0)-(input.up?1:0),d=Math.hypot(dx,dz);s.speed=d?v:0;if(d){s.x+=dx/d*v*dt;s.z+=dz/d*v*dt;s.heading=Math.atan2(-dx,-dz);}}
 const radius=s.inCar?(s.city==='hamburg'?1.25:2):.5;
 const bounds=s.city==='hamburg'?hamburg().bounds:[[-LIMIT,-LIMIT],[LIMIT,LIMIT]];
 let hit=s.x<bounds[0][0]||s.x>bounds[1][0]||s.z<bounds[0][1]||s.z>bounds[1][1];
 let kind=null;
 for(const c of colliders){
  if(c.contact&&s.inCar){
   const contact=c.contact(s,old,dt);
   if(contact){hit=true;kind=contact;}
  }else if(c.hit?c.hit(s,radius,old):(s.x>c.x-c.w/2-radius&&s.x<c.x+c.w/2+radius&&s.z>c.z-c.d/2-radius&&s.z<c.z+c.d/2+radius)){
   hit=true;kind??=c.kind;
  }
 }
 if(hit){
  s.x=old.x;s.z=old.z;
  const impact=Math.abs(s.speed);
  const reported=dt>0&&reportCrash(s,kind,impact);
  if(!s.collisionCooldown&&(impact>9||reported)){s.vehicle=Math.max(0,s.vehicle-impact*.48);s.collisionCooldown=.8;}
  s.speed*=-.25;
 }
 consumeEnergy(s,Math.hypot(s.x-old.x,s.z-old.z),dt,throttle!==0&&energyLevel(s)>0);
 if(s.inCar){s.carX=s.x;s.carZ=s.z;s.carHeading=s.heading;}
 const responding=activeIncident(s)&&s.wanted>0;
 const desired=responding?(s.incident.phase==='reported'?1:Math.min(4,s.wanted)):s.wanted?Math.min(5,s.wanted+1):0;
 while(s.police.length<desired){const n=s.police.length;const spawn=s.city==='hamburg'?hamburg().nodes[nearestNode({x:s.x+(responding?(n%2?35:-35):(n%2?100:-100)),z:s.z+(responding?28:110)})]:[nearestGrid(s.x+(n%2?72:-72)),nearestGrid(s.z+72)];s.police.push({x:spawn[0],z:spawn[1],heading:0,target:null});}
 if(s.police.length>desired)s.police.length=desired;
 let seen=false;
 for(const p of s.police){if(s.city==='hamburg')chaseHamburg(s,p,dt);else chase(s,p,dt);const d=distance(s,p);if(d<43)seen=true;if(!responding&&d<7){s.health=Math.max(0,s.health-dt*8);if(s.inCar)s.vehicle=Math.max(0,s.vehicle-dt*3);}}
 tickIncident(s,dt,seen);
 if(!responding&&s.wanted){s.heat=seen?0:s.heat+dt;if(s.heat>=12){s.wanted--;s.heat=0;}}
 for(const r of s.rivals){if(r.finished)continue;const p=s.mission?.points[r.index];if(!p)continue;const d=distance(r,p),move=Math.min(d,r.speed*dt);if(d>0){r.x+=(p.x-r.x)/d*move;r.z+=(p.z-r.z)/d*move;r.heading=Math.atan2(-(p.x-r.x),-(p.z-r.z));}if(d<4){r.index++;if(r.index===s.mission.points.length)r.finished=true;}}
 if(s.mission){
  const m=s.mission;m.remaining-=dt;m.elapsed+=dt;
  if(s.health<=0||s.vehicle<=0)finish(s,false,'Vehicle disabled or player caught.');
  else if(m.remaining<=0)finish(s,false,'The contract deadline expired.');
  else if(m.type==='race'&&s.rivals.some(r=>r.finished))finish(s,false,'A rival reached the finish first.');
  else if(m.harborMission){m.cargo=Math.max(0,m.cargo-Math.max(0,m.lastVehicle-s.vehicle)*1.5);m.lastVehicle=s.vehicle;if(m.cargo<=0)finish(s,false,'Cargo damaged.');else if(m.phase==='route'){while(m.points[m.index]&&distance(s,m.points[m.index])<11)m.index++;if(m.index===m.points.length)m.phase='handoff';}}
  else if(m.phase==='hold'){m.holdRemaining-=dt;if(m.holdRemaining<=0)m.phase='route';}
  else {const target=m.points[m.index];if(target&&distance(s,target)<(m.checkpointRadius??11)){m.index++;if(m.index===m.points.length){if(m.type==='getaway'||m.type==='heist')m.phase='evade';else finish(s,true,'Contract complete.');}}else if(m.phase==='evade'&&s.wanted===0)finish(s,true,'Pursuit escaped.');}
 }
 if(s.city==='hamburg'&&s.story.active&&[1,4].includes(s.story.step)){if(!s.navigation){s.navigation=routeBetween(s,s.story.step===1?workshop():safehouse());s.navIndex=0;}while(s.navigation[s.navIndex]&&distance(s,s.navigation[s.navIndex])<11)s.navIndex++;}
 if(s.city==='hamburg'&&s.story.active&&s.story.step===1&&!s.mission&&atService(s,workshop())){if(s.tuning>0)s.story.upgraded=true;if(s.story.repaired&&s.story.upgraded){s.result={won:true,storyStep:1,reward:0,reason:'Your car is ready for the rival race.'};advanceStory(s);}}
 if(s.exploration&&!s.mission&&!s.story.active){const e=s.exploration;while(e.points[e.index]&&distance(s,e.points[e.index])<11)e.index++;if(e.index===e.points.length){if(!s.discoveries.includes(e.id)){s.discoveries.push(e.id);s.cash+=250;s.discoveryNotice=e.id;}s.exploration=null;}}
 if(!s.mission&&(s.health<=0||s.vehicle<=0)&&!s.result)s.result={won:false,reason:'Busted. Recover at the safehouse.',reward:0};
}
export function recover(s) {s.incident=null;reserveEnergy(s);s.exploration=null;s.story.active=false;s.x=0;s.z=112;s.heading=0;s.speed=0;s.health=100;s.vehicle=100;s.wanted=0;s.police=[];s.mission=null;s.result=null;s.inCar=true;s.carX=0;s.carZ=112;s.carHeading=0;if(s.city==='hamburg'){const p=hub('hafencity');s.x=s.carX=p.x;s.z=s.carZ=p.z;s.heading=s.carHeading=roadHeading(s);}}
export function snapshot(s) {const keys=['x','z','heading','inCar','car','carX','carZ','carHeading','health','vehicle','cash','armor','level','completed','bestTime','owned','energy','tuning','property','clock','weather','cheated','wanted','heat','city','driver','language','voiceLanguage','story','discoveries','harbor'];return {version:2,incident:activeIncident(s)?structuredClone(s.incident):null,harborMission:s.mission?.harborMission?{mode:s.mission.mode,stage:s.mission.stage,remaining:s.mission.remaining,elapsed:s.mission.elapsed,cargo:s.mission.cargo,phase:s.mission.phase}:null,exploration:s.exploration?{id:s.exploration.id}:null,...Object.fromEntries(keys.map(k=>[k,structuredClone(s[k])])),storyMission:s.mission?.storyStep!==undefined?{step:s.mission.storyStep,index:s.mission.index,remaining:s.mission.remaining,elapsed:s.mission.elapsed,phase:s.mission.phase,police:s.police.map(p=>({x:p.x,z:p.z,heading:p.heading||0})),rivals:s.rivals.map(r=>({x:r.x,z:r.z,index:r.index,heading:r.heading||0}))}:null};}
export function validateSave(value) {
 if(!value||![1,2].includes(value.version)||!Number.isInteger(value.level)||value.level<1||value.level>10000)return null;
 const fresh=createState();fresh.energy=restoreEnergy(value.energy);if(!fresh.energy)return null;fresh.city=value.city==='hamburg'?'hamburg':'legacy';let bounds=[[-LIMIT,-LIMIT],[LIMIT,LIMIT]];if(fresh.city==='hamburg'){try{bounds=hamburg().bounds;}catch{return null;}}
 const ranges={x:[bounds[0][0],bounds[1][0]],z:[bounds[0][1],bounds[1][1]],heading:[-1e9,1e9],carX:[bounds[0][0],bounds[1][0]],carZ:[bounds[0][1],bounds[1][1]],carHeading:[-1e9,1e9],health:[0,100],vehicle:[0,100],cash:[0,1e9],armor:[0,100],completed:[0,1e7],tuning:[0,3],clock:[0,24]};
 for(const [k,[min,max]] of Object.entries(ranges)){if(typeof value[k]!=='number'||!Number.isFinite(value[k])||value[k]<min||value[k]>max)return null;fresh[k]=value[k];}
 if(!Number.isInteger(value.car)||!CARS[value.car]||!Array.isArray(value.owned)||value.owned.some(i=>!Number.isInteger(i)||!CARS[i])||!value.owned.includes(value.car)||![true,false].includes(value.inCar))return null;
 if(value.bestTime!==null&&(typeof value.bestTime!=='number'||!Number.isFinite(value.bestTime)||value.bestTime<0))return null;
 fresh.level=value.level;fresh.car=value.car;fresh.owned=[...new Set(value.owned)];fresh.inCar=value.inCar;fresh.property=value.property===true;fresh.bestTime=value.bestTime;fresh.cheated=value.cheated===true;fresh.weather=value.weather==='rain'?'rain':'clear';if(value.wanted!==undefined){if(!Number.isInteger(value.wanted)||value.wanted<0||value.wanted>5)return null;fresh.wanted=value.wanted;}if(value.heat!==undefined){if(typeof value.heat!=='number'||!Number.isFinite(value.heat)||value.heat<0||value.heat>12)return null;fresh.heat=value.heat;}
 if(value.driver!==undefined){if(!validDriver(value.driver))return null;fresh.driver=value.driver;}
 if(['en','de','yo','pcm'].includes(value.language))fresh.language=value.language;if(['en','de'].includes(value.voiceLanguage))fresh.voiceLanguage=value.voiceLanguage;
 if(!restoreIncident(fresh,value.incident,bounds))return null;
 if(value.version===2){const c=value.story;if(!c||!Number.isInteger(c.step)||c.step<0||c.step>5||typeof c.active!=='boolean'||typeof c.repaired!=='boolean'||typeof c.upgraded!=='boolean')return null;fresh.story={step:c.step,active:c.active,repaired:c.repaired,upgraded:c.upgraded,reputation:[0,5,10,25,45,65][c.step],completed:c.step===5};if(!restoreWitness(c,fresh.story))return null;if(c.step===5&&!fresh.property)return null;
 const m=value.storyMission;if(c.step>=2&&(!c.repaired||!c.upgraded))return null;if(c.active&&[0,2,3].includes(c.step)&&!m)return null;if(m){if(fresh.city!=='hamburg'||!fresh.story.active||m.step!==c.step||![0,2,3].includes(m.step))return null;let spec;try{spec=chapterSpec(m.step);}catch{return null;}if(!Number.isInteger(m.index)||m.index<0||m.index>spec.points.length||typeof m.remaining!=='number'||!Number.isFinite(m.remaining)||m.remaining<=0||m.remaining>spec.seconds||typeof m.elapsed!=='number'||!Number.isFinite(m.elapsed)||m.elapsed<0||!['route','evade'].includes(m.phase))return null;if(m.elapsed>spec.seconds||m.elapsed+m.remaining>spec.seconds+.1||m.phase==='evade'&&(spec.type!=='getaway'||m.index!==spec.points.length)||m.phase==='route'&&m.index>=spec.points.length)return null;fresh.mission={...spec,index:m.index,remaining:m.remaining,elapsed:m.elapsed,phase:m.phase,holdRemaining:0};fresh.wanted=value.wanted??spec.stars;fresh.rivals=makeRivals(fresh,spec);
 const validActor=a=>a&&typeof a.x==='number'&&Number.isFinite(a.x)&&a.x>=bounds[0][0]&&a.x<=bounds[1][0]&&typeof a.z==='number'&&Number.isFinite(a.z)&&a.z>=bounds[0][1]&&a.z<=bounds[1][1]&&typeof a.heading==='number'&&Number.isFinite(a.heading);
 if(m.police!==undefined){if(!Array.isArray(m.police)||m.police.length>5||!m.police.every(validActor))return null;fresh.police=m.police.map(p=>({x:p.x,z:p.z,heading:p.heading,target:null}));}
 if(m.rivals!==undefined){if(!Array.isArray(m.rivals)||m.rivals.length!==fresh.rivals.length||!m.rivals.every(r=>validActor(r)&&Number.isInteger(r.index)&&r.index>=0&&r.index<spec.points.length))return null;m.rivals.forEach((r,i)=>Object.assign(fresh.rivals[i],{x:r.x,z:r.z,index:r.index,heading:r.heading}));}else for(const r of fresh.rivals)advanceRival(r,spec.points,m.elapsed);}}
 if(value.harbor!==undefined){const h=value.harbor;if(!h||typeof h.completed!=='boolean'||(h.bestTime!==null&&(typeof h.bestTime!=='number'||!Number.isFinite(h.bestTime)||h.bestTime<0||h.bestTime>720))||h.completed!==(h.bestTime!==null))return null;fresh.harbor={completed:h.completed,bestTime:h.bestTime};}
 if(value.harborMission!=null){const m=value.harborMission;if(fresh.city!=='hamburg'||fresh.story.active||fresh.mission||!m||!Object.hasOwn(HARBOR_MODES,m.mode)||!Number.isInteger(m.stage)||m.stage<0||m.stage>3||!['route','handoff'].includes(m.phase))return null;const limit=HARBOR_MODES[m.mode].seconds;if(typeof m.remaining!=='number'||!Number.isFinite(m.remaining)||m.remaining<=0||m.remaining>limit||typeof m.elapsed!=='number'||!Number.isFinite(m.elapsed)||m.elapsed<0||Math.abs(m.elapsed+m.remaining-limit)>.1||typeof m.cargo!=='number'||!Number.isFinite(m.cargo)||m.cargo<=0||m.cargo>100)return null;if(m.phase==='handoff'&&distance(fresh,harborDestination(m.stage))>=18)return null;fresh.mission={...harborSpec(fresh,m.mode,m.stage),remaining:m.remaining,elapsed:m.elapsed,cargo:m.cargo,lastVehicle:fresh.vehicle,phase:m.phase,index:0,holdRemaining:0};if(m.phase==='handoff')fresh.mission.index=fresh.mission.points.length;}
 if(value.discoveries!==undefined){if(!Array.isArray(value.discoveries)||value.discoveries.length>3||new Set(value.discoveries).size!==value.discoveries.length||value.discoveries.some(id=>!landmark(id)))return null;fresh.discoveries=[...value.discoveries];}
 if(value.exploration!=null){if(!startExploration(fresh,value.exploration.id))return null;}
 return fresh;
}

function makeRivals(s,spec){const p=spec.points[0];return spec.type==='race'?[0,1,2].map(n=>({x:s.city==='hamburg'?p.x:0,z:s.city==='hamburg'?p.z:118+n*6,index:0,speed:spec.storyStep===2?11+n*1.5:14+n*2,finished:false})):[];}
function advanceRival(r,points,seconds){let budget=r.speed*seconds;while(r.index<points.length){const p=points[r.index],d=distance(r,p);if(budget<d){if(d){r.x+=(p.x-r.x)*budget/d;r.z+=(p.z-r.z)*budget/d;}return;}budget-=d;r.x=p.x;r.z=p.z;r.index++;}r.finished=true;}
function chaseHamburg(s,p,dt){p.repath=(p.repath||0)-dt;if(!p.path||p.repath<=0){try{p.path=routeBetween(p,s);}catch(error){
 if(error.message!=='No connected Hamburg road route')throw error;
 p.path=[];
 }p.pathIndex=0;p.repath=3;}const target=p.path[p.pathIndex];if(!target)return;const d=distance(p,target),step=Math.min(d,(18+s.wanted*2)*dt);if(d){p.heading=Math.atan2(-(target.x-p.x),-(target.z-p.z));p.x+=(target.x-p.x)*step/d;p.z+=(target.z-p.z)*step/d;}if(d<4)p.pathIndex++;}
export function roadHeading(s){const p=routeBetween(s,hub(s.story.step===2?'berliner-tor':'jungfernstieg'));const next=p.find(v=>distance(v,s)>5);return next?Math.atan2(-(next.x-s.x),-(next.z-s.z)):0;}
export function enterHamburg(s){s.city='hamburg';recover(s);s.story.active=false;return s;}
export function startStory(s){s.exploration=null;if(s.story.completed)return false;s.city='hamburg';const step=s.story.step;s.result=null;s.mission=null;s.rivals=[];s.story.active=true;s.navigation=[1,4].includes(step)?routeBetween(s,step===1?workshop():safehouse()):null;s.navIndex=0;
 if([0,2,3].includes(step)){const spec=chapterSpec(step),p=spec.points[0];s.x=s.carX=p.x;s.z=s.carZ=p.z;s.speed=0;s.inCar=true;s.heading=s.carHeading=roadHeading(s);s.wanted=spec.stars;s.police=[];s.heat=0;s.mission={...spec,index:0,remaining:spec.seconds,elapsed:0,holdRemaining:0,phase:'route'};s.rivals=makeRivals(s,spec);}return true;}
function advanceStory(s){s.story.step++;s.story.active=false;s.story.reputation=[0,5,10,25,45,65][s.story.step];s.story.completed=s.story.step===5;}
export function atService(s,p){return s.city==='hamburg'&&distance(s,p)<16&&Math.abs(s.speed)<4;}
export function repairVehicle(s){if(s.cash<400)return false;s.cash-=400;s.vehicle=100;s.health=100;s.wanted=0;s.police=[];if(s.story.active&&s.story.step===1&&atService(s,workshop()))s.story.repaired=true;return true;}
export function tuneVehicle(s){if(s.tuning>=3||s.cash<1200)return false;s.cash-=1200;s.tuning++;return true;}
export function purchaseHome(s){if(s.city==='hamburg'&&s.story.active&&s.story.step===4&&!atService(s,safehouse()))return 'location';if(!s.property){if(s.cash<10000)return 'cash';s.cash-=10000;s.property=true;}s.health=s.vehicle=s.armor=100;s.wanted=0;s.police=[];if(s.story.active&&s.story.step===4&&s.city==='hamburg'){s.result={won:true,storyStep:4,reward:0,reason:'Chapter One complete. City Operator contracts are unlocked.'};advanceStory(s);s.level=Math.max(s.level,9);}return 'ok';}

export function startExploration(s,id){if(s.city!=='hamburg'||s.mission||s.story.active||!landmark(id))return false;s.exploration={id,points:landmarkRoute(s,id),index:0};return true;}

export function startHarborMission(s,mode='careful'){if(s.city!=='hamburg'||s.mission||s.story.active||!Object.hasOwn(HARBOR_MODES,mode))return false;const spec=harborSpec(s,mode);s.exploration=null;s.result=null;s.mission={...spec,index:0,remaining:spec.seconds,elapsed:0,cargo:100,lastVehicle:s.vehicle,phase:'route',holdRemaining:0};return true;}
export function harborHandoff(s){const m=s.mission;if(!m?.harborMission||m.phase!=='handoff'||distance(s,harborDestination(m.stage))>=18)return 'location';if(s.inCar)return 'exit';if(Math.abs(s.speed)>2||distance({x:s.carX,z:s.carZ},harborDestination(m.stage))>=25)return 'park';if(m.stage===3){finish(s,true,'Every case delivered.');return 'complete';}const spec=harborSpec(s,m.mode,m.stage+1);Object.assign(m,{...spec,index:0,phase:'route'});return 'ok';}
