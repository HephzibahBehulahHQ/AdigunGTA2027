// Original game balance: percentages, not a real vehicle range prediction.
export const VEHICLE_COUNT=6;
export const freshEnergy=()=>Array(VEHICLE_COUNT).fill(100);
export const validEnergy=v=>Array.isArray(v)&&v.length===VEHICLE_COUNT&&Array.from(v).every(n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=100);
export const restoreEnergy=v=>v===undefined?freshEnergy():validEnergy(v)?[...v]:null;
export const electric=s=>s.car===2;
export const energyLevel=s=>s.energy[s.car];
export function consumeEnergy(s,metres,seconds,powered){if(!s.inCar)return;const drain=metres*(electric(s)?100/30000:100/20000)+(powered&&!electric(s)?seconds*.0005:0);s.energy[s.car]=Math.max(0,energyLevel(s)-drain);}
export function reserveEnergy(s){s.energy[s.car]=Math.max(20,energyLevel(s));}
export function serviceQuote(s,point){
 const level=energyLevel(s),amount=Math.min(25,100-level),cost=Math.ceil(amount*(electric(s)?2:3));
 let reason='ok';
 if(!s.inCar)reason='vehicle';
 else if(Math.hypot(s.x-point.x,s.z-point.z)>18)reason='location';
 else if(Math.abs(s.speed)>=1)reason='moving';
 else if(s.wanted>0)reason='wanted';
 else if(s.health<=0||s.vehicle<=0)reason='disabled';
 else if(amount<=0)reason='full';
 else if(s.cash<cost)reason='cash';
 return {reason,amount,cost};
}
export function refillEnergy(s,point){const q=serviceQuote(s,point);if(q.reason!=='ok')return q;s.cash-=q.cost;s.energy[s.car]=Math.min(100,energyLevel(s)+q.amount);return q;}
