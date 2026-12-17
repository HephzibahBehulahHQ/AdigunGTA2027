// Input-only driver. Follow the actual centre checkpoint on close/tight streets;
// a fixed lane offset can leave a strict 3.5m checkpoint outside a turn's orbit.
export function routeKeys(s,cars,memory){
 if(!memory.initialized){const end=s.mission.points.at(-1),angle=Math.atan2(-(end.x-s.x),-(end.z-s.z));memory.reverse=Math.abs(Math.atan2(Math.sin(angle-s.heading),Math.cos(angle-s.heading)))>1.8;memory.initialized=true;}
 const elapsed=memory.remaining===undefined?0:Math.max(0,memory.remaining-s.expedition.remaining);memory.remaining=s.expedition.remaining;memory.stopped=Math.abs(s.speed)<.5?(memory.stopped||0)+elapsed:0;
 if(memory.escapeUntil!==undefined&&s.expedition.remaining>memory.escapeUntil)return [memory.reverse?'w':'s','a'];
 if(memory.stopped>2){memory.stopped=0;memory.escapeUntil=s.expedition.remaining-2;return [memory.reverse?'w':'s','a'];}
 const reverse=memory.reverse,p=s.mission.points[s.mission.index],desired=Math.atan2(-(p.x-s.x),-(p.z-s.z))+(reverse?Math.PI:0),error=Math.atan2(Math.sin(desired-s.heading),Math.cos(desired-s.heading));let speed=Math.abs(error)>.8?4:Math.abs(error)>.3?8:24;
 const direction=reverse?-1:1,fx=-Math.sin(s.heading)*direction,fz=-Math.cos(s.heading)*direction;
 for(const c of cars){const x=c.x-s.x,z=c.z-s.z,ahead=x*fx+z*fz,lateral=Math.abs(-x*fz+z*fx);if(ahead>0&&ahead<Math.max(10,Math.abs(s.speed)*2)&&lateral<2.8)speed=Math.min(speed,Math.max(0,(ahead-5)*.8));}
 const keys=[];if(reverse?s.speed>-speed+1:s.speed<speed-1)keys.push(reverse?'s':'w');if(reverse?s.speed<-speed-1:s.speed>speed+1)keys.push(' ');if(reverse?error<-.04:error>.04)keys.push('a');if(reverse?error>.04:error<-.04)keys.push('d');return keys;
}
