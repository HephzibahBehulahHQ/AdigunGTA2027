// Original bounded stunt simulation inspired by supplied Lua 12, not FiveM/GTA assets.
export const BRIDGE_SAVE='hb-adigungta2027-bridge-v1';
export const TRACK=Object.freeze({deckLength:24,deckHalfWidth:4.5,roadHalfWidth:8,roadY:2,farBank:52,finishMin:85,finishMax:132,deadline:45,gravity:18});
export function bridgePose(time){const t=((time%14)+14)%14;let angle=0,rate=0;if(t>=3&&t<5){angle=(t-3)*.24;rate=.24;}else if(t>=5&&t<9)angle=.48;else if(t>=9&&t<11){angle=(11-t)*.24;rate=-.24;}return {angle,rate,warning:angle>.001,tipZ:24*Math.cos(angle),tipY:2+24*Math.sin(angle)};}
export function createBridgeState(language='en',record={attempts:0,wins:0,bestTime:null}){return {phase:'ready',reason:null,time:0,remaining:45,x:0,z:-70,y:2,heading:0,speed:0,vx:0,vy:0,vz:0,pitch:0,mode:'near',health:100,launches:0,landed:false,language:['en','de','yo','pcm'].includes(language)?language:'en',record:{...record}};}
export function startBridge(s){if(s.phase==='running')return false;const next=createBridgeState(s.language,s.record);next.phase='running';next.record.attempts++;Object.assign(s,next);return true;}
export function cancelBridge(s){if(s.phase!=='running')return false;Object.assign(s,createBridgeState(s.language,s.record));return true;}
function lose(s,reason){s.phase='lost';s.reason=reason;s.speed=0;}
function win(s){s.phase='won';s.reason='parked';s.record.wins++;s.record.bestTime=s.record.bestTime===null?s.time:Math.min(s.record.bestTime,s.time);s.speed=0;}
function launch(s,pose){s.mode='air';s.launches++;const speed=s.speed*1.06;s.vx=Math.sin(s.heading)*speed;s.vz=Math.cos(s.heading)*speed*Math.cos(pose.angle);s.vy=Math.abs(s.speed)*Math.sin(pose.angle)+TRACK.deckLength*Math.cos(pose.angle)*pose.rate;s.speed=speed;}
function step(s,input,dt){
 s.time+=dt;s.remaining=Math.max(0,45-s.time);if(s.remaining===0){lose(s,'deadline');return;}
 const pose=bridgePose(s.time);
 if(s.mode==='air'){
  const oldY=s.y;s.x+=s.vx*dt;s.z+=s.vz*dt;s.y+=s.vy*dt-.5*18*dt*dt;s.vy-=18*dt;s.pitch=Math.atan2(s.vy,Math.max(1,Math.hypot(s.vx,s.vz)));
  const bank=s.z>=52?'far':s.z<=0?'near':null;
  if(bank){
   if(oldY<2){lose(s,'quay');return;}
   if(s.y<=2&&s.vy<0){s.y=2;if(Math.abs(s.x)>8||s.z< -110||s.z>158){lose(s,'barrier');return;}if(Math.abs(s.vy)>33){lose(s,'impact');return;}s.health=Math.max(0,s.health-Math.max(0,Math.abs(s.vy)-18)*2);s.mode=bank;s.landed=bank==='far';const direction=Math.sign(s.speed)||1;s.speed=direction*Math.hypot(s.vx,s.vz);s.heading=Math.atan2(s.vx*direction,s.vz*direction);s.vx=s.vy=s.vz=0;s.pitch=0;}
  }else if(s.y<=0){s.y=0;lose(s,'water');return;}
 }else{
  const acceleration=(input.up?14:0)-(input.down?16:0);s.speed+=acceleration*dt;if(input.brake)s.speed=Math.sign(s.speed)*Math.max(0,Math.abs(s.speed)-32*dt);s.speed*=Math.exp(-.13*dt);s.speed=Math.max(-16,Math.min(34,s.speed));
  const steer=(input.right?1:0)-(input.left?1:0);s.heading+=steer*1.05*Math.min(1,Math.abs(s.speed)/5)*Math.sign(s.speed)*dt;
  const deck=s.mode==='deck';s.x+=Math.sin(s.heading)*s.speed*dt;s.z+=Math.cos(s.heading)*s.speed*(deck?Math.cos(pose.angle):1)*dt;
  if(s.mode==='near'&&s.z>=0)s.mode='deck';
  if(s.mode==='deck'){
   if(Math.abs(s.x)>3.3){s.x=Math.sign(s.x)*3.3;s.health=Math.max(0,s.health-Math.max(0,Math.abs(s.speed)-3)*.4);s.speed*=.4;}
   s.y=2+Math.min(s.z,pose.tipZ)*Math.tan(pose.angle);s.pitch=pose.angle;
   if(s.z>pose.tipZ){s.y=pose.tipY;launch(s,pose);}else if(s.z<0){s.mode='near';s.y=2;s.pitch=0;}
  }else{
   s.y=2;s.pitch=0;
   if(Math.abs(s.x)>8||s.z< -110||s.z>158){lose(s,'barrier');return;}
   if(s.mode==='far'&&s.z<52){s.mode='air';s.vx=Math.sin(s.heading)*s.speed;s.vz=Math.cos(s.heading)*s.speed;s.vy=0;}
  }
 }
 if(s.health<=0){lose(s,'impact');return;}
 if(s.mode==='far'&&s.landed&&s.z>=TRACK.finishMin+2.05&&s.z<=TRACK.finishMax-2.05&&Math.abs(s.x)<=3.15&&Math.abs(s.speed)<1)win(s);
}
export function tickBridge(s,input={},dt=0){if(s.phase!=='running'||!Number.isFinite(dt)||dt<=0)return;let left=Math.min(dt,.25);while(left>1e-8&&s.phase==='running'){const d=Math.min(.01,left);step(s,input,d);left-=d;}}
export function bridgeRecord(s){return {version:1,game:'drawbridge',language:s.language,record:{...s.record}};}
export function restoreBridgeRecord(v){if(v?.version!==1||v.game!=='drawbridge'||!['en','de','yo','pcm'].includes(v.language))return null;const r=v.record;if(!r||!Number.isInteger(r.attempts)||r.attempts<0||r.attempts>1e7||!Number.isInteger(r.wins)||r.wins<0||r.wins>r.attempts||!(r.bestTime===null||Number.isFinite(r.bestTime)&&r.bestTime>0&&r.bestTime<=45)||r.wins===0&&r.bestTime!==null||r.wins>0&&r.bestTime===null)return null;return createBridgeState(v.language,{attempts:r.attempts,wins:r.wins,bestTime:r.bestTime});}
