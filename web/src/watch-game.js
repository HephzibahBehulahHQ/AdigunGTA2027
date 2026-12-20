// Breakwater Watch. World X/Z coordinates in metres, headings use Three.js yaw.
export const SAVE='adigun.breakwater-watch.v1';
export const HOUSE={id:'breakwater',hx:10,hz:7};
export const CORE={x:0,z:5.8};
export const LOCKER={x:-8.5,z:5.7};
export const ENTRIES=[{x:0,z:-7},{x:-10,z:0},{x:10,z:0}];
export const COVER=[-1,1].flatMap(d=>[
 {x:d*4.6,z:-3.8,hx:1.65,hz:.65,height:1.45},
 {x:d*4.6,z:3.45,hx:.65,hz:1.75,height:1.5}
]);
export const WALLS=[
 {x:0,z:7,hx:10.18,hz:.18,height:2.8},
 ...[-1,1].flatMap(d=>[
  {x:d*5.8,z:-7,hx:4.2,hz:.18,height:2.8},
  ...[-1,1].map(side=>({x:d*10,z:side*4.3,hx:.18,hz:2.7,height:2.8}))
 ])
];
export const LEVELS=[
 {counts:[2,3,4],speed:1.75,damage:9,gap:2.25,interval:2},
 {counts:[3,4,6],speed:2.2,damage:13,gap:1.55,interval:1.65},
 {counts:[4,6,8],speed:2.65,damage:15,gap:1.12,interval:1.4}
];
export const MAG=12,RELOAD=1.3;
const solids=[...WALLS,...COVER],radius=.37;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const validLevel=i=>Number.isInteger(i)&&i>=0&&i<LEVELS.length;
const owns=v=>Array.isArray(v?.owned)&&v.owned.length===1&&v.owned[0]===HOUSE.id;
export function empty(){return {version:1,language:'en',level:0,best:[null,null,null],owned:[HOUSE.id]};}
export function parse(raw){
 if(typeof raw!=='string'||raw.length>2048)return null;
 try{
  const v=JSON.parse(raw);
  if(v.version!==1||!owns(v)||!validLevel(v.level)||!['en','de','yo','pcm'].includes(v.language)||
   !Array.isArray(v.best)||v.best.length!==3||v.best.some(n=>n!==null&&(!Number.isInteger(n)||n<1||n>1000)))return null;
  return {version:1,language:v.language,level:v.level,best:v.best,owned:v.owned};
 }catch{return null;}
}
export function record(settings,s){
 if(!owns(settings)||s.house!==HOUSE.id||s.phase!=='won'||!validLevel(s.level)||
  !Number.isInteger(s.score)||s.score<1||s.score>1000)return false;
 settings.best[s.level]=Math.max(settings.best[s.level]??0,s.score);
 return true;
}
function actor(x,z){return {x,z,heading:0,health:100,maxHealth:100,speed:0,cooldown:0,flash:0};}
export function game(level=0,settings=empty()){
 if(!validLevel(level))level=0;
 return {
  house:owns(settings)?HOUSE.id:null,level,phase:'ready',stage:'prepare',time:0,wave:1,countdown:3,
  player:{...actor(0,1.6),ammo:MAG,reserve:36,kits:1,reload:0},
  enemies:[],shots:[],impacts:[],integrity:100,kills:0,score:0,reason:null,supplies:24,
  spawned:0,nextEntry:0,lastReload:false,lastKit:false
 };
}
export function start(s){
 if(s.house!==HOUSE.id||s.phase==='running')return false;
 if(s.phase!=='paused')Object.assign(s,game(s.level));
 s.phase='running';return true;
}
export function cancel(s){Object.assign(s,game(s.level,{owned:[s.house]}));}

// Parametric segment / inflated axis-aligned box. The same solids stop
// rounds, hide targets and exclude bodies from enemy navigation.
function touches(a,b,box,r){
 let start=0,end=1;
 for(const axis of ['x','z']){
  const delta=b[axis]-a[axis],center=box[axis]-a[axis],half=box['h'+axis]+r;
  if(Math.abs(delta)<1e-10){if(Math.abs(center)>half)return false;continue;}
  const lo=(center-half)/delta,hi=(center+half)/delta;
  start=Math.max(start,Math.min(lo,hi));end=Math.min(end,Math.max(lo,hi));
  if(start>end)return false;
 }
 return true;
}
export const visible=(a,b,r=0)=>!solids.some(box=>touches(a,b,box,r));
const corners=solids.flatMap(b=>[-1,1].flatMap(dx=>[-1,1].map(dz=>({
 x:b.x+dx*(b.hx+.48),z:b.z+dz*(b.hz+.48)
})))).filter(p=>visible(p,p,radius)&&p.z<7);
const links=corners.map(a=>corners.map((b,i)=>visible(a,b,radius)?i:-1).filter(i=>i>=0));
// Choose the shortest unobstructed route around counters and through doors.
export function waypoint(a,b){
 if(visible(a,b,radius))return b;
 const costs=corners.map(p=>visible(a,p,radius)?distance(a,p):Infinity);
 const first=corners.slice(),visited=new Set();
 let best=Infinity,point=null;
 for(;;){
  let j=-1;
  for(let i=0;i<costs.length;i++)if(!visited.has(i)&&costs[i]<best&&(j<0||costs[i]<costs[j]))j=i;
  if(j<0)break;
  visited.add(j);
  const c=corners[j],total=costs[j]+distance(c,b);
  if(total<best&&visible(c,b,radius)){best=total;point=first[j];}
  for(const i of links[j]){
   const cost=costs[j]+distance(c,corners[i]);
   if(cost<costs[i]){costs[i]=cost;first[i]=first[j];}
  }
 }
 return point;
}
function move(a,dx,dz,dt,others,inside){
 const prev={x:a.x,z:a.z};
 for(const [axis,d] of [['x',dx],['z',dz]]){
  const next={x:a.x,z:a.z};next[axis]+=d*dt;
  if(inside&&(Math.abs(next.x)>9.55||Math.abs(next.z)>6.55))continue;
  if(!visible(a,next,radius)||others.some(o=>o!==a&&distance(next,o)<radius*2))continue;
  a[axis]=next[axis];
 }
 a.speed=distance(prev,a)/dt;
}
function fire(s,a,target,hostile){
 const range=distance(a,target);
 if(range<.001)return;
 const scale=(hostile?11:42)/range;
 s.shots.push({x:a.x,z:a.z,vx:(target.x-a.x)*scale,vz:(target.z-a.z)*scale,hostile,life:2.5});
 a.flash=.12;
}
function control(s,k,dt){
 const p=s.player;
 const dx=Number(!!k.right)-Number(!!k.left),dz=Number(!!k.down)-Number(!!k.up);
 const speed=4.8/(Math.hypot(dx,dz)||1);
 move(p,dx*speed,dz*speed,dt,s.enemies,true);
 if(s.supplies&&distance(p,LOCKER)<1.4){p.reserve+=s.supplies;s.supplies=0;}
 if(k.medkit&&!s.lastKit&&p.kits&&p.health<100){p.kits--;p.health=Math.min(100,p.health+55);}
 s.lastKit=!!k.medkit;
 if(k.reload&&!s.lastReload&&!p.reload&&p.reserve&&p.ammo<MAG)p.reload=RELOAD;
 s.lastReload=!!k.reload;
 if(p.reload){
  p.reload=Math.max(0,p.reload-dt);
  if(!p.reload){
   const count=Math.min(MAG-p.ammo,p.reserve);p.ammo+=count;p.reserve-=count;
  }
 }
 let target=null;
 if(Number.isFinite(k.aim?.x)&&Number.isFinite(k.aim?.z))target=k.aim;
 else for(const e of s.enemies){
  if((!target||distance(p,e)<distance(p,target))&&visible(p,e,.035))target=e;
 }
 if(target&&distance(p,target)>.01){
  p.heading=Math.atan2(p.x-target.x,p.z-target.z);
  if(k.fire&&p.ammo&&!p.reload&&!p.cooldown){
   fire(s,p,target,false);p.ammo--;p.cooldown=.25;
  }
 }else if(dx||dz)p.heading=Math.atan2(-dx,-dz);
}
const order=[[0,1,2,0],[2,1,0,1,2,0],[1,0,2,0,2,1,0,2]];
function waves(s,dt){
 const level=LEVELS[s.level];
 s.countdown=Math.max(0,s.countdown-dt);
 if(s.countdown>0)return;
 if(s.stage!=='wave')s.stage='wave';
 if(s.spawned>=level.counts[s.wave-1])return;
 const entry=ENTRIES[s.nextEntry];
 const origin={x:entry.x*1.35,z:entry.z*1.5};
 if(s.enemies.some(e=>distance(e,origin)<.85))return;
 s.enemies.push({...actor(origin.x,origin.z),id:s.wave*10+s.spawned,armored:s.level===2||(s.level===1&&s.spawned%2===0),cooldown:1.1-s.level*.24});
 s.spawned++;s.countdown=s.spawned<level.counts[s.wave-1]?level.gap:0;
 s.nextEntry=order[s.wave-1][s.spawned]??null;
}
function attack(s,e,dt){
 const level=LEVELS[s.level];
 const target=visible(e,s.player,.035)&&distance(e,s.player)<10?s.player:CORE;
 const sight=visible(e,target,.035),range=distance(e,target);
 if(!sight||range>5.5){
  const next=waypoint(e,target);
  if(next){
   const speed=level.speed/(distance(e,next)||1);
   move(e,(next.x-e.x)*speed,(next.z-e.z)*speed,dt,[s.player,...s.enemies],false);
  }
 }else e.speed=0;
 e.heading=Math.atan2(e.x-target.x,e.z-target.z);
 if(!e.cooldown&&sight&&range<11){
  fire(s,e,target,true);e.cooldown=level.interval;
 }
}
function projectiles(s,dt){
 s.impacts=s.impacts.filter(i=>(i.life-=dt)>0);
 s.shots=s.shots.filter(b=>{
  const next={x:b.x+b.vx*dt,z:b.z+b.vz*dt};
  let kind;
  if(!visible(b,next,.035))kind='wall';
  else if(b.hostile){
   const damage=LEVELS[s.level].damage;
   if(distance(next,s.player)<.43){s.player.health=Math.max(0,s.player.health-damage);kind='actor';}
   else if(distance(next,CORE)<.8){s.integrity=Math.max(0,s.integrity-damage);kind='core';}
  }else{
   const enemy=s.enemies.find(e=>e.health>0&&distance(next,e)<.5);
   if(enemy){enemy.health=Math.max(0,enemy.health-(enemy.armored?36:50));kind='actor';if(!enemy.health)s.kills++;}
  }
  Object.assign(b,next);
  if(kind)s.impacts.push({...next,kind,life:.18});
  b.life-=dt;
  return !kind&&b.life>0;
 });
 s.enemies=s.enemies.filter(e=>e.health>0);
}
function step(s,k,dt){
 s.time+=dt;
 waves(s,dt);
 for(const a of [s.player,...s.enemies]){
  a.flash=Math.max(0,a.flash-dt);a.cooldown=Math.max(0,a.cooldown-dt);
 }
 control(s,k,dt);
 for(const enemy of s.enemies)attack(s,enemy,dt);
 projectiles(s,dt);
 if(!s.player.health||!s.integrity){
  s.reason=s.player.health?'breach':'health';s.phase='lost';
 }else if(s.stage==='wave'&&!s.enemies.length&&s.spawned===LEVELS[s.level].counts[s.wave-1]){
  if(s.wave===3){
   s.phase='won';
   s.score=400+s.integrity*3+s.player.health*2+Math.min(100,s.player.ammo+s.player.reserve+s.player.kits*25);
  }else{
   s.stage='break';s.wave++;s.countdown=3;s.spawned=0;s.nextEntry=order[s.wave-1][0];
  }
 }
 if(s.phase!=='running'||s.stage==='break')s.shots=[];
}
export function advance(s,input={},seconds=0){
 if(!Number.isFinite(seconds)||seconds<=0)return;
 for(let left=Math.min(.25,seconds);s.phase==='running'&&left>1e-8;left-=1/120)step(s,input,Math.min(left,1/120));
}
