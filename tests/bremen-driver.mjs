// Input-only driver. It observes route/traffic geometry and uses the same keys as a player.
export function routeKeys(s,cars,reverse,memory){
 memory.stopped=Math.abs(s.speed)<.5?memory.stopped+1:0;
 if(memory.escape>0){memory.escape--;return [reverse?'w':'s','a'];}
 if(memory.stopped>40){memory.stopped=0;memory.escape=20;return [reverse?'w':'s','a'];}
 const points=s.mission.points,index=s.mission.index,p=points[index],before=points[Math.max(0,index-1)],after=points[Math.min(points.length-1,index+1)];
 const a=index?before:p,b=index?p:after,len=Math.hypot(b.x-a.x,b.z-a.z)||1,dx=(b.x-a.x)/len,dz=(b.z-a.z)/len;
 const target={x:p.x-dz*2.7,z:p.z+dx*2.7};
 const desired=Math.atan2(-(target.x-s.x),-(target.z-s.z))+(reverse?Math.PI:0),error=Math.atan2(Math.sin(desired-s.heading),Math.cos(desired-s.heading));
 let speed=Math.abs(error)>.8?4:Math.abs(error)>.3?8:24;
 const direction=reverse?-1:1,fx=-Math.sin(s.heading)*direction,fz=-Math.cos(s.heading)*direction;
 for(const c of cars){const x=c.x-s.x,z=c.z-s.z,ahead=x*fx+z*fz,lateral=Math.abs(-x*fz+z*fx);if(ahead>0&&ahead<Math.max(10,Math.abs(s.speed)*2)&&lateral<2.8)speed=Math.min(speed,Math.max(0,(ahead-5)*.8));}
 const keys=[];if(reverse?s.speed>-speed+1:s.speed<speed-1)keys.push(reverse?'s':'w');if(reverse?s.speed<-speed-1:s.speed>speed+1)keys.push(' ');
 if(reverse?error<-.04:error>.04)keys.push('a');if(reverse?error>.04:error<-.04)keys.push('d');return keys;
}
