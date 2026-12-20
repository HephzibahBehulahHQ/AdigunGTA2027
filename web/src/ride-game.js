import {REGIONS} from './world-travel.js';

export const SAVE='adigun.passenger-rides.v1';
export const RADIUS=6,HOLD=2;
const validCity=key=>typeof key==='string'&&Object.hasOwn(REGIONS,key);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=p=>{
 if(!p||typeof p.key!=='string'||!p.key.trim()||typeof p.name!=='string'||!p.name.trim()||
    !Number.isFinite(p.x)||!Number.isFinite(p.z))throw new TypeError('Invalid ride point');
 return {key:p.key,name:p.name,x:p.x,z:p.z};
};

export function createRide(pickup,destination,meters){
 const from=point(pickup),to=point(destination),direct=distance(from,to);
 if(from.key===to.key||!direct||!Number.isFinite(direct))throw new RangeError('Ride needs distinct stops');
 // Two minutes for pickup, traffic and loading, plus a conservative 4 m/s
 // average journey speed. A short graph estimate cannot undercut direct range.
 const length=Math.max(direct,Number.isFinite(meters)&&meters>0?meters:0);
 const limit=120+Math.ceil(length/4);
 return {phase:'waiting',pickup:from,destination:to,meters:length,limit,remaining:limit,
  time:0,progress:0,score:0,reason:null,damage:0,lastCondition:null};
}

function fail(ride,reason){
 ride.phase='failed';ride.reason=reason;ride.progress=0;
}

// Only the optional ride state advances here. The city owns its clock,
// controls, traffic, vehicle, player condition and currency.
export function advanceRide(ride,s,dt){
 if(!ride||ride.phase==='completed'||ride.phase==='failed'||!Number.isFinite(dt)||dt<=0)return;
 if(s.health<=0)return fail(ride,'health');
 if(s.vehicle<=0)return fail(ride,'vehicle');
 if(Number.isFinite(s.vehicle)){
  if(ride.lastCondition!==null)ride.damage+=Math.max(0,ride.lastCondition-s.vehicle);
  ride.lastCondition=s.vehicle;
 }
 const boarding=ride.phase==='waiting'||ride.phase==='boarding';
 const stop=boarding?ride.pickup:ride.destination;
 const parked=s.inCar===true&&Number.isFinite(s.speed)&&Math.abs(s.speed)<.5&&distance(s,stop)<=RADIUS;
 const needed=parked?HOLD*(1-ride.progress):Infinity;
 // Credit only the time required to finish, including on slow frames.
 const step=Math.min(dt,ride.remaining,boarding?Infinity:needed);
 ride.time+=step;
 ride.remaining=Math.max(0,ride.limit-ride.time);
 if(parked&&step+1e-9>=needed&&!boarding){
  ride.phase='completed';ride.progress=1;
  const safety=Math.max(0,1-ride.damage/100);
  ride.score=Math.max(1,Math.round(600*safety+400*ride.remaining/ride.limit));
  return;
 }
 if(ride.remaining<1e-9){ride.remaining=0;return fail(ride,'deadline');}
 if(!parked){
  ride.phase=boarding?'waiting':'riding';ride.progress=0;
 }else if(step+1e-9>=needed){
  ride.phase='riding';ride.progress=0;
 }else{
  ride.phase=boarding?'boarding':'leaving';ride.progress+=step/HOLD;
 }
}

export const empty=()=>({version:1,cities:{}});
const validScore=n=>Number.isInteger(n)&&n>=1&&n<=1000;
const validTime=n=>Number.isFinite(n)&&n>=2*HOLD-1e-8&&n<=86400;
const validResult=r=>r&&Number.isSafeInteger(r.rides)&&r.rides>0&&validTime(r.bestTime)&&validScore(r.bestScore);

export function parse(raw){
 if(typeof raw!=='string'||raw.length>8192)return null;
 try{
  const v=JSON.parse(raw);
  if(v.version!==1||!v.cities||typeof v.cities!=='object'||Array.isArray(v.cities))return null;
  const settings=empty();
  for(const [city,r] of Object.entries(v.cities)){
   if(!validCity(city)||!validResult(r))return null;
   settings.cities[city]={rides:r.rides,bestTime:r.bestTime,bestScore:r.bestScore};
  }
  return settings;
 }catch{return null;}
}

// Terminal runs cannot be counted a second time on another animation frame.
const accepted=new WeakSet();
export function record(settings,city,ride){
 if(!validCity(city)||settings?.version!==1||!settings.cities||typeof settings.cities!=='object'||
    Array.isArray(settings.cities)||ride?.phase!=='completed'||accepted.has(ride)||
    !validScore(ride.score)||!validTime(ride.time))return false;
 const old=settings.cities[city];
 if(old!==undefined&&(!validResult(old)||old.rides===Number.MAX_SAFE_INTEGER))return false;
 settings.cities[city]={rides:(old?.rides??0)+1,bestTime:Math.min(old?.bestTime??Infinity,ride.time),
  bestScore:Math.max(old?.bestScore??0,ride.score)};
 accepted.add(ride);
 return true;
}
