// Original fictional gallery. No real venue or owner biography is represented.
export const GALLERY_KEY = 'hephzibah-behulah-adigun-gallery-v1';
export const GALLERY_WALLS = [
  {x: 0, z: 0, w: 1, d: 16},
  {x: -8, z: 0, w: 3, d: 5},
  {x: 8, z: 0, w: 3, d: 5},
];
export const GALLERY_POINTS = {power: {x: -11, z: -12}, painting: {x: 11, z: -12}, exit: {x: -11, z: 15}};
export const GUARD_ROUTES = [
  [{x: -4,z: -8},{x: -4,z: 8},{x: -11,z: 8},{x: -11,z: -8}],
  [{x: 4,z: -8},{x: 11,z: -8},{x: 11,z: 8},{x: 4,z: 8}],
];
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
export function galleryWalkable(x,z,radius=.35) {
  return x>=-14+radius && x<=14-radius && z>=-18+radius && z<=18-radius &&
    !GALLERY_WALLS.some(w => Math.abs(x-w.x)<w.w/2+radius && Math.abs(z-w.z)<w.d/2+radius);
}
export function guardAt(index,time) {
  const route=GUARD_ROUTES[index];
  const lengths=route.map((p,i)=>distance(p,route[(i+1)%route.length]));
  const total=lengths.reduce((a,b)=>a+b,0);
  let travelled=(time*(index===0?1.3:1.1))%total;
  for(let i=0;i<route.length;i++) {
    if(travelled<=lengths[i]) {
      const a=route[i],b=route[(i+1)%route.length],f=travelled/lengths[i];
      return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,angle:Math.atan2(b.x-a.x,b.z-a.z)};
    }
    travelled-=lengths[i];
  }
}
// Liang–Barsky segment/AABB clipping: even thin walls block a guard's sight.
function intersects(a,b,w) {
  let lo=0,hi=1;
  const dx=b.x-a.x,dz=b.z-a.z;
  for(const [p,q] of [[-dx,a.x-w.x+w.w/2],[dx,w.x+w.w/2-a.x],[-dz,a.z-w.z+w.d/2],[dz,w.z+w.d/2-a.z]]) {
    if(Math.abs(p)<1e-12) { if(q<0)return false; }
    else {const r=q/p;if(p<0)lo=Math.max(lo,r);else hi=Math.min(hi,r);if(lo>hi)return false;}
  }
  return hi>0 && lo<1;
}
export function galleryVisible(guard,player,range=8) {
  const dx=player.x-guard.x,dz=player.z-guard.z,d=Math.hypot(dx,dz);
  if(d>range)return false;
  if(d>.6 && (dx*Math.sin(guard.angle)+dz*Math.cos(guard.angle))/d<Math.cos(.7))return false;
  return !GALLERY_WALLS.some(w=>intersects(guard,player,w));
}
export function galleryRayLength(guard,angle,range) {
 const point=r=>({x:guard.x+Math.sin(angle)*r,z:guard.z+Math.cos(angle)*r});
 if(!GALLERY_WALLS.some(w=>intersects(guard,point(range),w)))return range;
 let lo=0,hi=range;
 for(let i=0;i<12;i++){const m=(lo+hi)/2;if(GALLERY_WALLS.some(w=>intersects(guard,point(m),w)))hi=m;else lo=m;}
 return lo;
}
export function newGallery(language='en',record={wins:0,best:0}) {
  return {version:1,language:['en','de','yo','pcm'].includes(language)?language:'en',phase:'ready',x:-11,z:14,
    angle:Math.PI,elapsed:0,time:180,suspicion:0,power:0,powerUsed:false,swap:0,painting:false,
    disguise:true,forgery:true,reason:null,record:{wins:record.wins||0,best:record.best||0}};
}
export function startGallery(s) {if(s.phase==='ready')s.phase='playing';}
function finish(s,reason) {
  if(s.phase!=='playing')return;
  s.phase=reason==='escaped'?'won':'lost';s.reason=reason;
  if(s.phase==='won'){s.record.wins++;if(!s.record.best||s.elapsed<s.record.best)s.record.best=s.elapsed;}
}
export function galleryObjective(s) {return s.painting?'escape':s.powerUsed?'swap':'power';}
export function tickGallery(s,keys,delta) {
  if(s.phase!=='playing')return;
  const dt=clamp(delta,0,.025);if(dt<=0)return;
  s.elapsed+=dt;s.time=Math.max(0,180-s.elapsed);s.power=Math.max(0,s.power-dt);
  const dx=(keys.right?1:0)-(keys.left?1:0),dz=(keys.down?1:0)-(keys.up?1:0),n=Math.hypot(dx,dz);
  if(n) {
    const speed=keys.crouch?2.3:4,move=speed*dt/n;
    if(galleryWalkable(s.x+dx*move,s.z))s.x+=dx*move;
    if(galleryWalkable(s.x,s.z+dz*move))s.z+=dz*move;
    s.angle=Math.atan2(dx,dz);
  }
  const seen=GUARD_ROUTES.some((_,i)=>galleryVisible(guardAt(i,s.elapsed),s,s.power>0?3.8:8));
  // Catering disguise gives a short grace period; carrying the artwork is suspicious.
  s.suspicion=clamp(s.suspicion+dt*(seen?(s.painting?42:keys.crouch?12:22):-18),0,100);
  if(keys.action && distance(s,GALLERY_POINTS.power)<1.5 && !s.powerUsed) {s.powerUsed=true;s.power=50;}
  if(keys.action && distance(s,GALLERY_POINTS.painting)<1.5 && !s.painting && s.power>0 && !seen && !n) {
    s.swap=Math.min(3,s.swap+dt);
    if(s.swap>=3){s.painting=true;s.forgery=false;}
  } else if(!s.painting)s.swap=0;
  if(s.suspicion>=100){finish(s,'caught');return;}
  if(s.time<=0){finish(s,'timeout');return;}
  if(keys.action && s.painting && distance(s,GALLERY_POINTS.exit)<1.5)finish(s,'escaped');
}
export function cancelGallery(s) {finish(s,'cancelled');}
export function restoreGallery(raw) {
  if(!raw||raw.version!==1||!['en','de','yo','pcm'].includes(raw.language)||!['ready','playing','won','lost'].includes(raw.phase))return null;
  const num=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
  if(!num(raw.x,-14,14)||!num(raw.z,-18,18)||!galleryWalkable(raw.x,raw.z)||!num(raw.angle,-Math.PI,Math.PI)||
    !num(raw.elapsed,0,180.1)||!num(raw.time,0,180)||Math.abs(raw.elapsed+raw.time-180)>.01||
    !num(raw.suspicion,0,100)||!num(raw.power,0,50)||!num(raw.swap,0,3)||
    ['powerUsed','painting','disguise','forgery'].some(k=>typeof raw[k]!=='boolean')||!raw.disguise||
    raw.painting===raw.forgery||raw.painting&&(!raw.powerUsed||raw.swap!==3)||!raw.powerUsed&&(raw.power!==0||raw.swap!==0)||
    !raw.record||!Number.isInteger(raw.record.wins)||!num(raw.record.wins,0,1e9)||!num(raw.record.best,0,180.1))return null;
  if(raw.phase==='ready'&&(raw.elapsed!==0||raw.x!==-11||raw.z!==14||raw.powerUsed||raw.painting||raw.suspicion!==0))return null;
  if(raw.phase==='won'&&(!raw.painting||raw.reason!=='escaped'||distance(raw,GALLERY_POINTS.exit)>=1.5||raw.record.wins<1||raw.suspicion>=100||raw.time<=0))return null;
  if(raw.phase==='lost'&&!['caught','timeout','cancelled'].includes(raw.reason))return null;
  if(['ready','playing'].includes(raw.phase)&&(raw.reason!==null||raw.suspicion>=100||raw.time<=0))return null;
  if(raw.reason==='caught'&&raw.suspicion!==100||raw.reason==='timeout'&&raw.time!==0)return null;
  const s=newGallery(raw.language,raw.record);
  for(const k of Object.keys(s))if(k!=='record')s[k]=raw[k];
  return s;
}
export function loadGallery(storage) {try{return restoreGallery(JSON.parse(storage.getItem(GALLERY_KEY)));}catch{return null;}}
export function saveGallery(storage,state) {try{storage.setItem(GALLERY_KEY,JSON.stringify(state));return true;}catch{return false;}}
