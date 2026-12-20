const prices={building:120,traffic:200,pedestrian:450};
export function activeIncident(s){
 return ['reported','pursuit'].includes(s.incident?.phase);
}
export function reportCrash(s,kind,impact){
 if(!s.inCar||!Object.hasOwn(prices,kind)||impact<(kind==='pedestrian'?1.5:9))return false;
 const previous=activeIncident(s)?s.incident:null;
 if(previous&&prices[kind]<=prices[previous.kind])return false;
 const phase=previous?.phase??'reported';
 s.incident={kind,phase,x:s.x,z:s.z,age:0,stop:0,remaining:12,
  base:previous?.base??s.wanted,fine:prices[kind]*(phase==='pursuit'?2:1)};
 s.wanted=Math.max(s.wanted,kind==='pedestrian'?2:1);
 s.heat=0;
 return true;
}
export function tickIncident(s,dt,seen){
 const i=s.incident;
 if(!i)return;
 i.age+=dt;
 if(!activeIncident(s)){if(i.age>=6)s.incident=null;return;}
 if(!s.wanted){s.incident=null;return;}
 if(i.phase==='reported'&&(Math.hypot(s.x-i.x,s.z-i.z)>22||i.age>15&&!i.stop)){
  i.phase='pursuit';i.fine*=2;i.stop=0;i.age=0;
  s.wanted=Math.min(5,s.wanted+1);
 }
 const fleeing=i.phase==='pursuit';
 i.stop=Math.abs(s.speed)<.65?i.stop+dt:0;
 if(fleeing)i.remaining=seen?12:i.remaining-dt;
 if(i.stop<4-1e-8&&i.remaining>0)return;
 i.phase=i.remaining<=0?'escaped':fleeing?'caught':'cleared';
 i.fine=i.phase==='escaped'?0:Math.min(i.fine,s.cash);
 s.cash-=i.fine;
 s.wanted=i.base;s.heat=0;
 if(!s.wanted)s.police=[];
 i.age=0;
}
export function restoreIncident(s,i,bounds){
 if(i==null)return true;
 if(!Object.hasOwn(prices,i.kind)||!['reported','pursuit'].includes(i.phase)||
    !Number.isInteger(i.base)||i.base<0||i.base>s.wanted||!s.wanted||
    ![i.x,i.z,i.age,i.remaining].every(Number.isFinite)||i.age<0||i.remaining<=0||i.remaining>12||
    i.x<bounds[0][0]||i.x>bounds[1][0]||i.z<bounds[0][1]||i.z>bounds[1][1])return false;
 s.incident={kind:i.kind,phase:i.phase,x:i.x,z:i.z,base:i.base,age:i.age,remaining:i.remaining,
  stop:0,fine:prices[i.kind]*(i.phase==='pursuit'?2:1)};
 return true;
}
