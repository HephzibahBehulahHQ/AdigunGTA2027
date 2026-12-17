// Original arcade diving trial for supplied Lua 18. Not a real diving model.
export const SALVAGE_SAVE='hephzibah-behulah-adigun-salvage-v1';
export const DIVE=Object.freeze({deadline:300,floor:-34,minX:-40,maxX:40,minZ:-15,maxZ:100});
export const CRATES=Object.freeze([
 Object.freeze({id:'bow',x:-12,y:-27,z:30}),
 Object.freeze({id:'midship',x:10,y:-28,z:52}),
 Object.freeze({id:'stern',x:-10,y:-29,z:72}),
]);
export const HULL=Object.freeze([
 Object.freeze({minX:-5,maxX:5,minZ:34,maxZ:48,minY:-33,maxY:-27}),
 Object.freeze({minX:-5,maxX:5,minZ:55,maxZ:69,minY:-33,maxY:-27}),
]);
export const CABINS=Object.freeze([Object.freeze({minX:-2,maxX:2,minZ:36,maxZ:40,minY:-27,maxY:-24.5})]);
export function wreckContact(p,margin=.5){
 return HULL.some(h=>{if(p.y<h.minY-margin||p.y>h.maxY+margin)return false;const ratio=Math.max(0,Math.min(1,(p.y-h.minY)/(h.maxY-h.minY))),halfWidth=3.5+1.5*ratio,inset=1-ratio;return Math.abs(p.x)<halfWidth+margin&&p.z>h.minZ+inset-margin&&p.z<h.maxZ-inset+margin;})||CABINS.some(h=>p.x>h.minX-margin&&p.x<h.maxX+margin&&p.z>h.minZ-margin&&p.z<h.maxZ+margin&&p.y>h.minY-margin&&p.y<h.maxY+margin);
}
const languages=['en','de','yo','pcm'];
export function createSalvageState(language='en',record={attempts:0,wins:0,bestTime:null}) {
 return {phase:'ready',reason:null,language:languages.includes(language)?language:'en',record:{...record},time:0,remaining:DIVE.deadline,x:0,y:0,z:0,heading:0,speed:0,vy:0,oxygen:100,health:100,cargo:[],interaction:null,progress:0,sharks:[]};
}
export function startSalvage(s){if(s.phase==='running')return false;const n=createSalvageState(s.language,s.record);n.phase='running';n.record.attempts++;Object.assign(s,n);return true;}
export function cancelSalvage(s){if(s.phase!=='running')return false;Object.assign(s,createSalvageState(s.language,s.record));return true;}
export function salvageTarget(s){return CRATES.find(c=>!s.cargo.includes(c.id))||{id:'boat',x:0,y:0,z:0};}
export const diveDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
function lose(s,reason){s.phase='lost';s.reason=reason;s.speed=s.vy=0;s.progress=0;s.interaction=null;}
function win(s){s.phase='won';s.reason='recovered';s.speed=s.vy=0;s.record.wins++;s.record.bestTime=s.record.bestTime===null?s.time:Math.min(s.record.bestTime,s.time);}
function wildlife(s,dt){
 for(let i=0;i<2;i++){
  if(s.time<18+i*62)continue;
  let a=s.sharks[i];
  if(!a){a={id:i,x:26,y:-22,z:48+i*16,mode:'patrol',heading:0};s.sharks[i]=a;}
  const d=diveDistance(s,a),retreat=s.time<(a.retreatUntil||0),chase=!retreat&&s.y< -3&&d<(a.mode==='chase'?26:18);
  a.mode=retreat?'retreat':chase?'chase':'patrol';
  const away=Math.atan2(a.x-s.x,a.z-s.z);
  let t=retreat?{x:a.x+Math.sin(away)*10,y:-20,z:a.z+Math.cos(away)*10}:chase?s:{x:18*Math.sin(s.time*.12+i*2),y:-22+3*Math.sin(s.time*.08),z:53+19*Math.cos(s.time*.12+i*2)};
  if(a.clearance&&Math.hypot(a.x-t.x,a.z-t.z)<2)a.clearance=false;
  const blocked=Array.from({length:8},(_,j)=>{const u=(j+1)/8;return wreckContact({x:a.x+(t.x-a.x)*u,y:a.y+(t.y-a.y)*u,z:a.z+(t.z-a.z)*u},1.1);}).some(Boolean);
  if(blocked)a.clearance=true;
  if(a.clearance)t=a.y< -22.5?{x:a.x,y:-22,z:a.z}:{x:t.x,y:-22,z:t.z};
  const delta={x:t.x-a.x,y:t.y-a.y,z:t.z-a.z},length=Math.hypot(delta.x,delta.y,delta.z),move=Math.min(length,(chase?3.5:2.5)*dt);
  if(length>.001){const next={x:a.x+delta.x/length*move,y:a.y+delta.y/length*move,z:a.z+delta.z/length*move};if(!wreckContact(next,1.1)){Object.assign(a,next);a.heading=Math.atan2(delta.x,delta.z);a.pitch=Math.atan2(delta.y,Math.hypot(delta.x,delta.z));}else{a.clearance=true;const up={x:a.x,y:Math.min(-22,a.y+2.5*dt),z:a.z};if(!wreckContact(up,1.1)){Object.assign(a,up);a.pitch=Math.PI/2;}else{const direction=Math.sign(a.x)||1,out={x:a.x+direction*2.5*dt,y:a.y,z:a.z};if(!wreckContact(out,1.1)){Object.assign(a,out);a.heading=direction*Math.PI/2;a.pitch=0;}}}}
  if(chase&&diveDistance(s,a)<2.3&&s.time>=(a.nextBite||0)){s.health=Math.max(0,s.health-20);a.nextBite=s.time+10;a.retreatUntil=s.time+6;a.mode='retreat';}
 }
}
function step(s,k,dt){
 s.time+=dt;s.remaining=Math.max(0,DIVE.deadline-s.time);
 if(s.remaining===0){lose(s,'deadline');return;}
 const old={x:s.x,y:s.y,z:s.z};
 s.heading+=((k.right?1:0)-(k.left?1:0))*1.35*dt;
 const max=5.5-s.cargo.length*.4;
 s.speed+=((k.up?10:0)-(k.down?8:0))*dt;
 s.speed*=Math.exp(-(k.brake?12:1.6)*dt);s.speed=Math.max(-3,Math.min(max,s.speed));
 s.vy+=((k.ascend?8:0)-(k.dive?8:0))*dt;
 s.vy*=Math.exp(-(k.brake?12:2)*dt);s.vy=Math.max(-3.4,Math.min(3.4,s.vy));
 s.x=Math.max(DIVE.minX,Math.min(DIVE.maxX,s.x+Math.sin(s.heading)*s.speed*dt));
 s.z=Math.max(DIVE.minZ,Math.min(DIVE.maxZ,s.z+Math.cos(s.heading)*s.speed*dt));
 s.y=Math.max(DIVE.floor+.75,Math.min(0,s.y+s.vy*dt));
 if(s.y===0&&s.vy>0||s.y===DIVE.floor+.75&&s.vy<0)s.vy=0;
 if(wreckContact(s)){
  s.x=old.x;s.y=old.y;s.z=old.z;s.speed*=.3;s.vy*=.3;
 }
 s.oxygen=Math.max(0,Math.min(100,s.oxygen+(s.y> -1?20:-(.5+Math.abs(s.y)*.008))*dt));
 wildlife(s,dt);
 if(s.health<=0){lose(s,'wildlife');return;}
 if(s.oxygen<=0){lose(s,'oxygen');return;}
 // Pick up in any order; each crate has a unique inventory identity.
 const target=CRATES.find(c=>!s.cargo.includes(c.id)&&diveDistance(s,c)<2.2);
 const boat=s.cargo.length===CRATES.length&&s.y> -1&&Math.hypot(s.x,s.z)<4;
 const action=target?.id||(boat?'boat':null);
 if(k.interact&&action&&Math.abs(s.speed)<.5&&Math.abs(s.vy)<.4){
  if(s.interaction!==action){s.interaction=action;s.progress=0;}
  s.progress+=dt;
  if(s.progress>=2){if(action==='boat')win(s);else{s.cargo.push(action);s.progress=0;s.interaction=null;}}
 }else{s.progress=0;s.interaction=null;}
}
export function tickSalvage(s,input={},dt=0){if(s.phase!=='running'||!Number.isFinite(dt)||dt<=0)return;let left=Math.min(dt,.25);while(left>1e-8&&s.phase==='running'){const d=Math.min(left,.01);step(s,input,d);left-=d;}}
export function salvageRecord(s){return {version:1,game:'wreck-salvage',language:s.language,record:{...s.record}};}
export function parseSalvageRecord(raw){
 try{
  const d=typeof raw==='string'?JSON.parse(raw):raw,r=d?.record;
  if(d?.version!==1||d.game!=='wreck-salvage'||!languages.includes(d.language)||!r||!Number.isSafeInteger(r.attempts)||!Number.isSafeInteger(r.wins)||r.attempts<0||r.attempts>1000000||r.wins<0||r.wins>r.attempts)return null;
  if(r.bestTime!==null&&(!Number.isFinite(r.bestTime)||r.bestTime<=0||r.bestTime>DIVE.deadline))return null;
  if((r.wins===0)!==(r.bestTime===null))return null;
  return {version:1,game:'wreck-salvage',language:d.language,record:{attempts:r.attempts,wins:r.wins,bestTime:r.bestTime}};
 }catch{return null;}
}
