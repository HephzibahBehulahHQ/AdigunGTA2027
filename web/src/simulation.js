export const SAVE_KEY = 'hb-adigungta2027-save-v1';
export const GRID = [-216,-144,-72,0,72,144,216];
export const LIMIT = 250;
export const CARS = [
 {name:'Adigun S1',class:'SPORT',color:0xd4af37,price:0,max:45,accel:23,grip:2.6},
 {name:'Royal GT',class:'GRAND TOURER',color:0x2563eb,price:3500,max:51,accel:25,grip:2.4},
 {name:'Volt R',class:'ELECTRIC',color:0x22d3ee,price:5500,max:48,accel:31,grip:2.8},
 {name:'Behulah V8',class:'MUSCLE',color:0xc9513d,price:6500,max:57,accel:28,grip:2.1},
 {name:'Night Runner',class:'SUPERCAR',color:0xa78bfa,price:10000,max:64,accel:33,grip:2.7},
 {name:'HB Sentinel',class:'UTILITY',color:0xf8fafc,price:4200,max:39,accel:19,grip:2.9}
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
export function createState() {return {x:0,z:112,heading:0,speed:0,inCar:true,car:0,carX:0,carZ:112,carHeading:0,health:100,vehicle:100,cash:1500,armor:0,wanted:0,heat:0,level:1,completed:0,bestTime:null,owned:[0],tuning:0,property:false,elapsed:0,clock:17.65,weather:'clear',mission:null,result:null,police:[],rivals:[],collisionCooldown:0,cheated:false};}
export function startMission(s,level=s.level) {
 const spec=contract(level);
 s.mission={...spec,index:0,remaining:spec.seconds,elapsed:0,holdRemaining:spec.hold,phase:spec.hold?'hold':'route'};
 s.result=null;s.wanted=Math.max(s.wanted,spec.stars);s.heat=0;
 s.rivals=spec.type==='race'?[0,1,2].map((n)=>({x:0,z:118+n*6,index:0,speed:14+n*2+Math.min(7,Math.floor(level/1000)),finished:false})):[];
 return s.mission;
}
export function finish(s,won,reason) {
 if(!s.mission)return;
 const m=s.mission;
 s.result={won,reason,reward:won?m.reward:0,time:m.elapsed,id:m.id};
 if(won){s.cash+=m.reward;s.completed++;s.level=Math.min(10000,Math.max(s.level,m.id+1));s.bestTime=s.bestTime===null?m.elapsed:Math.min(s.bestTime,m.elapsed);}
 s.mission=null;s.rivals=[];
}
export function toggleVehicle(s) {
 if(s.inCar){if(Math.abs(s.speed)>4)return 'Stop the vehicle before getting out.';s.carX=s.x;s.carZ=s.z;s.carHeading=s.heading;s.x+=Math.cos(s.heading)*5;s.z+=Math.sin(s.heading)*5;s.inCar=false;s.speed=0;return 'On foot · F to enter your car.';}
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
  s.speed+=throttle*car.accel*dt;
  if(!throttle)s.speed*=Math.exp(-.6*dt);
  if(input.brake)s.speed*=Math.exp(-2.2*dt);
  s.speed=clamp(s.speed,-max*.35,max);
  s.heading-=steer*car.grip*dt*clamp(Math.abs(s.speed)/12,0,1)*Math.sign(s.speed)*(input.brake?1.5:1);
  s.x-=Math.sin(s.heading)*s.speed*dt;s.z-=Math.cos(s.heading)*s.speed*dt;
 } else {const v=input.boost?12:7,dx=(input.right?1:0)-(input.left?1:0),dz=(input.down?1:0)-(input.up?1:0),d=Math.hypot(dx,dz);s.speed=d?v:0;if(d){s.x+=dx/d*v*dt;s.z+=dz/d*v*dt;s.heading=Math.atan2(-dx,-dz);}}
 const radius=s.inCar?2:1;
 let hit=Math.abs(s.x)>LIMIT||Math.abs(s.z)>LIMIT;
 for(const c of colliders)if(s.x>c.x-c.w/2-radius&&s.x<c.x+c.w/2+radius&&s.z>c.z-c.d/2-radius&&s.z<c.z+c.d/2+radius)hit=true;
 if(hit){s.x=old.x;s.z=old.z;if(s.collisionCooldown===0&&Math.abs(s.speed)>9){s.vehicle=Math.max(0,s.vehicle-Math.abs(s.speed)*.48);s.collisionCooldown=.8;}s.speed*=-.25;}
 if(s.inCar){s.carX=s.x;s.carZ=s.z;s.carHeading=s.heading;}
 const desired=s.wanted?Math.min(5,s.wanted+1):0;
 while(s.police.length<desired){const n=s.police.length;s.police.push({x:nearestGrid(s.x+(n%2?72:-72)),z:nearestGrid(s.z+72),heading:0,target:null});}
 if(s.police.length>desired)s.police.length=desired;
 let seen=false;
 for(const p of s.police){chase(s,p,dt);const d=distance(s,p);if(d<43)seen=true;if(d<7){s.health=Math.max(0,s.health-dt*8);if(s.inCar)s.vehicle=Math.max(0,s.vehicle-dt*3);}}
 if(s.wanted){s.heat=seen?0:s.heat+dt;if(s.heat>=12){s.wanted--;s.heat=0;}}
 for(const r of s.rivals){if(r.finished)continue;const p=s.mission?.points[r.index];if(!p)continue;const d=distance(r,p),move=Math.min(d,r.speed*dt);if(d>0){r.x+=(p.x-r.x)/d*move;r.z+=(p.z-r.z)/d*move;r.heading=Math.atan2(-(p.x-r.x),-(p.z-r.z));}if(d<4){r.index++;if(r.index===s.mission.points.length)r.finished=true;}}
 if(s.mission){
  const m=s.mission;m.remaining-=dt;m.elapsed+=dt;
  if(s.health<=0||s.vehicle<=0)finish(s,false,'Vehicle disabled or player caught.');
  else if(m.remaining<=0)finish(s,false,'The contract deadline expired.');
  else if(m.type==='race'&&s.rivals.some(r=>r.finished))finish(s,false,'A rival reached the finish first.');
  else if(m.phase==='hold'){m.holdRemaining-=dt;if(m.holdRemaining<=0)m.phase='route';}
  else {const target=m.points[m.index];if(target&&distance(s,target)<11){m.index++;if(m.index===m.points.length){if(m.type==='getaway'||m.type==='heist')m.phase='evade';else finish(s,true,'Contract complete.');}}else if(m.phase==='evade'&&s.wanted===0)finish(s,true,'Pursuit escaped.');}
 }
 if(!s.mission&&(s.health<=0||s.vehicle<=0)&&!s.result)s.result={won:false,reason:'Busted. Recover at the safehouse.',reward:0};
}
export function recover(s) {s.x=0;s.z=112;s.heading=0;s.speed=0;s.health=100;s.vehicle=100;s.wanted=0;s.police=[];s.mission=null;s.result=null;s.inCar=true;s.carX=0;s.carZ=112;s.carHeading=0;}
export function snapshot(s) {const keys=['x','z','heading','inCar','car','carX','carZ','carHeading','health','vehicle','cash','armor','level','completed','bestTime','owned','tuning','property','clock','weather','cheated'];return {version:1,...Object.fromEntries(keys.map(k=>[k,s[k]]))};}
export function validateSave(value) {
 if(!value||value.version!==1||!Number.isInteger(value.level)||value.level<1||value.level>10000)return null;
 const fresh=createState();
 const ranges={x:[-LIMIT,LIMIT],z:[-LIMIT,LIMIT],heading:[-1e9,1e9],carX:[-LIMIT,LIMIT],carZ:[-LIMIT,LIMIT],carHeading:[-1e9,1e9],health:[0,100],vehicle:[0,100],cash:[0,1e9],armor:[0,100],completed:[0,1e7],tuning:[0,3],clock:[0,24]};
 for(const [k,[min,max]] of Object.entries(ranges)){if(typeof value[k]!=='number'||!Number.isFinite(value[k])||value[k]<min||value[k]>max)return null;fresh[k]=value[k];}
 if(!Number.isInteger(value.car)||!CARS[value.car]||!Array.isArray(value.owned)||value.owned.some(i=>!Number.isInteger(i)||!CARS[i])||!value.owned.includes(value.car)||![true,false].includes(value.inCar))return null;
 if(value.bestTime!==null&&(typeof value.bestTime!=='number'||!Number.isFinite(value.bestTime)||value.bestTime<0))return null;
 fresh.level=value.level;fresh.car=value.car;fresh.owned=[...new Set(value.owned)];fresh.inCar=value.inCar;fresh.property=value.property===true;fresh.bestTime=value.bestTime;fresh.cheated=value.cheated===true;fresh.weather=value.weather==='rain'?'rain':'clear';return fresh;
}
