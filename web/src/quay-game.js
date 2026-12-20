export const QUAY_SAVE='adigun.quay.v1';
export const walls=[
 // x, z, width, depth, height
 [-6,8,8,.4,1.3],[6,8,8,.4,1.3],
 [-10,2.5,.4,11,2],[10,2.5,.4,11,2],
 [-9.3,-3,1.4,.4,1.6],[9.3,-3,1.4,.4,1.6],[0,-3,10.8,.4,2],
 [-5,4,4,1,1.1],[5,4,4,1,1.1],[0,-1.6,4,2,2.6]
];
export const islands=[[0,-23,8,10,1.5],[0,-44,8,14,1.5]];
export const sides=[-1,1];
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(x,z)=>({x,z});
const side=s=>s.x<0?-1:1;
export function target(s){
 if(!s.open)return point(0,0);
 if(!s.bags.every(Boolean))return point(s.bags[0]?3:s.bags[1]?-3:side(s)*3,0);
 return s.boat?point(side(s)*7,-62):point(side(s)*7,-6);
}
export function stage(s){
 if(!s.open)return 'vault';
 if(!s.bags.every(Boolean))return 'bags';
 if(!s.boat)return 'board';
 return s.z<-49?'dock':'run';
}
const languages=['en','de','yo','pcm'];
export function fresh(language='en',record={attempts:0,wins:0,bestTime:null}){
 return {language,record:{...record},phase:'ready',time:0,remaining:100,x:0,z:11,heading:0,speed:0,
  open:false,bags:[false,false],boat:0,progress:0,reason:null,trail:[],pursuer:point(0,10)};
}
export function start(s){
 if(s.phase==='running')return;
 Object.assign(s,fresh(s.language,s.record));s.phase='running';s.record.attempts++;
}
export function cancel(s){Object.assign(s,fresh(s.language,s.record));}
export function record(s){return {game:'quay',version:1,language:s.language,record:{...s.record}};}
export function parse(v){
 const r=v?.record;
 if(v?.version!==1||v.game!=='quay'||!languages.includes(v.language)||!r)return null;
 if(!Number.isSafeInteger(r.attempts)||r.attempts<0||!Number.isSafeInteger(r.wins)||r.wins<0||r.wins>r.attempts)return null;
 if(r.wins===0?r.bestTime!==null:!(Number.isFinite(r.bestTime)&&r.bestTime>0&&r.bestTime<=100))return null;
 return record(v);
}
function blocked(boxes,x,z,r){
 return boxes.some(([a,b,w,d])=>Math.abs(x-a)<w/2+r&&Math.abs(z-b)<d/2+r);
}
function lose(s,reason){s.reason=reason;s.phase='lost';}
function pursue(s,dt){
 // Follow the runner's unobstructed path instead of cutting through the bank.
 const p=s.pursuer;
 if(!s.trail.length||near(s,s.trail.at(-1))>.2)s.trail.push(point(s.x,s.z));
 let move=(s.boat?4.7:1.04)*dt;
 while(move>0&&s.trail.length){
  const next=s.trail[0],distance=near(p,next);
  if(distance<=move){Object.assign(p,next);s.trail.shift();move-=distance;}
  else{
   p.heading=Math.atan2(p.x-next.x,p.z-next.z);
   p.x+=(next.x-p.x)*move/distance;p.z+=(next.z-p.z)*move/distance;break;
  }
 }
 if(near(p,s)<(s.boat?2.5:1))lose(s,'caught');
}
function step(s,k,dt){
 s.time+=dt;s.remaining=Math.max(0,100-s.time);
 if(!s.remaining)return lose(s,'deadline');
 const dx=Number(!!k.right)-Number(!!k.left),dz=Number(!!k.down)-Number(!!k.up);
 if(!s.boat){
  const speed=k.sprint?5:3.6,f=speed*dt/(Math.hypot(dx,dz)||1);
  const x=s.x+dx*f,z=s.z+dz*f;
  if(Math.abs(x)<9.4&&!blocked(walls,x,s.z,.34))s.x=x;
  if(z>=-6.5&&z<=12&&!blocked(walls,s.x,z,.34))s.z=z;
  s.speed=dx||dz?speed:0;
  if(s.speed)s.heading=Math.atan2(-dx,-dz);
  if(!s.open){
   s.progress=k.interact&&!s.speed&&near(s,target(s))<1.6?s.progress+dt:0;
   if(s.progress>=3){
    s.open=true;s.progress=0;s.trail=[point(0,7),point(0,2),point(s.x,s.z)];
   }
  }else if(!s.bags.every(Boolean)){
   for(const [i,d] of sides.entries())if(k.interact&&near(s,point(d*3,0))<1.35)s.bags[i]=true;
  }else if(k.interact&&near(s,target(s))<1.55){
   s.boat=side(s);s.x=s.boat*7;s.z=-9;s.speed=0;s.heading=0;
   s.pursuer=point(s.x,-8);s.trail=[];s.departure=s.time;return;
  }
 }else{
  s.speed=Math.max(0,Math.min(11,s.speed+(k.down?-22:k.up?8:-4)*dt));
  const x=s.x+dx*dt*5,z=s.z-s.speed*dt;
  if(Math.abs(x)>11||blocked(islands,x,z,1)||z<-64.4)return lose(s,'wreck');
  s.x=x;s.z=z;s.heading=-dx*.25;
  if(k.interact&&near(s,target(s))<2.4&&s.speed<.6){
   s.phase='won';s.record.wins++;s.record.bestTime=Math.min(s.time,s.record.bestTime??Infinity);return;
  }
  if(s.time-s.departure<3)return;
 }
 if(s.open)pursue(s,dt);
}
export function tick(s,k,dt){
 if(!Number.isFinite(dt))return;
 for(let left=Math.min(dt,.25);left>1e-8&&s.phase==='running';left-=.01)step(s,k,Math.min(.01,left));
}
