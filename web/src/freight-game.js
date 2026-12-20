// Harbour cargo drop. All units are metres, seconds and radians. Forward is -Z.
export const SAVE='adigun.sky-freight.v1';
export const LEVELS=[
 {wind:{x:0,z:0},limit:125},
 {wind:{x:3,z:-1},limit:105},
 {wind:{x:-6,z:2},limit:85}
];
export const ZONE={x:0,z:0,radius:36};
export const HANGAR={x:0,z:-115,radius:7};
export const LAND={minX:-100,maxX:100,minZ:-150,maxZ:105};
export const OBSTACLES=[
 {x:-23,z:-56,hx:14,hz:5,height:4},
 {x:23,z:-56,hx:14,hz:5,height:4},
 {x:-45,z:-83,hx:5,hz:15,height:6},
 {x:45,z:-83,hx:5,hz:15,height:6},
 {x:-52,z:14,hx:6,hz:20,height:5},
 {x:52,z:14,hx:6,hz:20,height:5},
 {x:0,z:70,hx:19,hz:4,height:3}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const validLevel=i=>Number.isInteger(i)&&i>=0&&i<LEVELS.length;
export const empty=()=>({version:1,language:'en',level:0,best:[null,null,null]});
export function parse(raw){
 if(typeof raw!=='string'||raw.length>2048)return null;
 try{
  const v=JSON.parse(raw);
  if(v.version!==1||!['en','de','yo','pcm'].includes(v.language)||!validLevel(v.level)||
     !Array.isArray(v.best)||v.best.length!==LEVELS.length||
     v.best.some(n=>n!==null&&(!Number.isInteger(n)||n<1||n>1000)))return null;
  return {version:1,language:v.language,level:v.level,best:v.best};
 }catch{return null;}
}
export function record(settings,s){
 if(s.phase!=='won'||!validLevel(s.level)||!Number.isInteger(s.score)||s.score<1||s.score>1000)return false;
 settings.best[s.level]=Math.max(settings.best[s.level]??0,s.score);
 return true;
}
export function game(level=0){
 if(!validLevel(level))level=0;
 return {
  level,phase:'ready',stage:'board',time:0,remaining:LEVELS[level].limit,
  wind:{...LEVELS[level].wind},plane:{x:0,y:180,z:940,speed:60,ramp:0,vy:0},
  car:{x:0,y:180,z:941.5,vx:0,vy:0,vz:-60,speed:0,heading:0},
  player:{x:-2.1,y:180,z:936},canopy:0,flare:0,impact:null,accuracy:null,
  score:0,reason:null,stop:0,lastInteract:false,rollSpeed:0,rollDistance:0
 };
}
export function start(s){
 if(s.phase==='running')return;
 if(s.phase!=='paused')Object.assign(s,game(s.level));
 s.phase='running';
}
export function cancel(s){Object.assign(s,game(s.level));}
export const canBoard=s=>s.stage==='board'&&distance(s.player,s.car)<3.15;
function lose(s,reason){s.phase='lost';s.reason=reason;}
function fly(p,dt){
 // Trimmed lift and thrust at 60 m/s, with altitude feedback and damping.
 const pressure=.5*1.204*p.speed*p.speed;
 const drag=pressure*140*.051;
 const thrust=.5*1.204*60*60*140*.051;
 p.speed+=(thrust-drag)*dt/30000;
 const lift=pressure*140*(30000*9.81/(.5*1.204*60*60*140)+.013*(180-p.y)-.08*p.vy);
 p.vy+=(lift/30000-9.81)*dt;
 p.y+=p.vy*dt;
 p.z-=p.speed*dt;
}
function aircraft(s,k,action,dx,dz,dt){
 const {plane:p,car:c,player:a}=s;
 c.vz=-p.speed;c.z=p.z+1.5;c.y=p.y;
 if(s.stage==='board'){
  const step=3.4*dt/(Math.hypot(dx,dz)||1);
  const x=clamp(a.x+dx*step,-2.65,2.65),z=clamp(a.z-p.speed*dt+dz*step,p.z-6,p.z+5.5);
  if(Math.abs(x)>1.65||Math.abs(a.z-p.speed*dt-c.z)>2.85)a.x=x;
  if(Math.abs(a.x)>1.65||Math.abs(z-c.z)>2.85)a.z=z;
  else a.z-=p.speed*dt;
  if(action&&canBoard(s))s.stage='ramp';
 }else if(s.stage==='ramp'){
  if(action)s.stage='release';
 }else if(s.stage==='release'){
  p.ramp=Math.min(1,p.ramp+dt/1.6);
  if(action&&p.ramp>=1)s.stage='roll';
 }else{
  // Powered rollers eject the truck aft. Exit velocity includes the aircraft's motion.
  s.rollSpeed=Math.min(12,s.rollSpeed+9*dt);
  s.rollDistance+=s.rollSpeed*dt;
  const offset=1.5+s.rollDistance;
  c.z=p.z+offset;c.y=p.y-Math.max(0,offset-6)*.23;c.vz=s.rollSpeed-p.speed;
  if(offset>=13){c.vy=p.vy-s.rollSpeed*.23;s.stage='fall';}
 }
 if(s.stage!=='fall'&&p.z< -40)lose(s,'missed');
}
function hazard(s){
 const c=s.car;
 if(c.y<=0&&(c.x<LAND.minX+1.4||c.x>LAND.maxX-1.4||c.z<LAND.minZ+2.6||c.z>LAND.maxZ-2.6))return 'water';
 const co=Math.abs(Math.cos(c.heading)),si=Math.abs(Math.sin(c.heading));
 for(const b of OBSTACLES){
  if(c.y<=b.height&&Math.abs(c.x-b.x)<b.hx+1.3*co+2.5*si&&Math.abs(c.z-b.z)<b.hz+2.5*co+1.3*si)return 'obstacle';
 }
 return null;
}
function descend(s,k,action,dx,dz,dt){
 const c=s.car;
 if(action&&s.stage==='fall')s.stage='chute';
 if(s.stage==='chute')s.canopy=Math.min(1,s.canopy+dt/1.1);
 const area=s.canopy*s.canopy;
 // Gravity, quadratic aerodynamic drag, steerable canopy glide and a finite landing flare.
 if(k.brake&&c.y<12&&area>.94&&s.flare<2.1)s.flare+=dt;
 const flare=k.brake&&c.y<12&&s.flare>0&&s.flare<2.1?1:0;
 const relativeX=c.vx-s.wind.x,relativeZ=c.vz-s.wind.z;
 const freeDrag=.0014*Math.hypot(relativeX,relativeZ,c.vy)*(1-area);
 const glide=1-.78*flare;
 const ax=-relativeX*freeDrag+area*(dx*11-relativeX)*1.25;
 const az=-relativeZ*freeDrag+area*((dz*11-6)*glide-relativeZ)*1.25;
 const ay=-9.81-c.vy*(freeDrag+area*(.179+.26*flare)*Math.abs(c.vy));
 c.vx+=clamp(ax,-33,33)*dt;c.vz+=clamp(az,-33,33)*dt;c.vy+=clamp(ay,-38,38)*dt;
 c.x+=c.vx*dt;c.z+=c.vz*dt;c.y=Math.max(0,c.y+c.vy*dt);
 c.heading+=(-dx*.45-c.heading)*dt*3;
 const hit=hazard(s);if(hit)return lose(s,hit);
 if(c.y>0)return;
 s.impact=Math.abs(c.vy);s.accuracy=distance(c,ZONE);
 if(s.impact>8.3||Math.hypot(c.vx,c.vz)>15)return lose(s,'impact');
 if(s.accuracy>ZONE.radius)return lose(s,'missed');
 s.stage='drive';s.canopy=0;c.vy=0;c.speed=-c.vz;c.heading=0;
}
function drive(s,k,dx,dz,dt){
 const c=s.car;
 if(k.brake)c.speed=Math.sign(c.speed)*Math.max(0,Math.abs(c.speed)-19*dt);
 else c.speed=clamp(c.speed+(-dz*8-c.speed*(dz?.13:1.2))*dt,-6,16);
 c.heading-=Math.tan(dx*.49)*c.speed/3.25*dt;
 c.vx=-Math.sin(c.heading)*c.speed;c.vz=-Math.cos(c.heading)*c.speed;
 c.x+=c.vx*dt;c.z+=c.vz*dt;
 const hit=hazard(s);if(hit)return lose(s,hit);
 s.stop=distance(c,HANGAR)<=HANGAR.radius&&Math.abs(c.speed)<.25?s.stop+dt:0;
 if(s.stop>=1){
  s.phase='won';
  s.score=Math.max(1,Math.round(600*(1-s.accuracy/ZONE.radius)+300*(1-s.impact/8.3)+100*s.remaining/LEVELS[s.level].limit));
 }
}
function step(s,k,dt){
 s.time+=dt;s.remaining=Math.max(0,LEVELS[s.level].limit-s.time);
 if(!s.remaining)return lose(s,'deadline');
 const dx=Number(!!k.right)-Number(!!k.left),dz=Number(!!k.down)-Number(!!k.up);
 const action=!!k.interact&&!s.lastInteract;s.lastInteract=!!k.interact;
 fly(s.plane,dt);
 if(s.stage==='drive')drive(s,k,dx,dz,dt);
 else if(s.stage==='fall'||s.stage==='chute')descend(s,k,action,dx,dz,dt);
 else aircraft(s,k,action,dx,dz,dt);
 if(s.stage!=='board')Object.assign(s.player,{x:s.car.x,y:s.car.y,z:s.car.z});
}
export function advance(s,input={},seconds=0){
 if(!Number.isFinite(seconds)||seconds<=0)return;
 for(let left=Math.min(.25,seconds);s.phase==='running'&&left>1e-8;left-=1/120)step(s,input,Math.min(left,1/120));
}