// Shared source/traffic-checked pedestrian exit. Does not mutate game state.
export function findVehicleExit(s,colliders,bounds){
 const [min,max]=bounds,clear=p=>p.x>=min[0]&&p.x<=max[0]&&p.z>=min[1]&&p.z<=max[1]&&!colliders.some(c=>c.hit?c.hit(p,.5):p.x>c.x-c.w/2-.5&&p.x<c.x+c.w/2+.5&&p.z>c.z-c.d/2-.5&&p.z<c.z+c.d/2+.5);
 const safe=p=>{const steps=Math.ceil(Math.hypot(p.x-s.x,p.z-s.z)*2);for(let i=1;i<=steps;i++){const u=i/steps;if(!clear({x:s.x+(p.x-s.x)*u,z:s.z+(p.z-s.z)*u}))return false;}return true;};
 for(const [angle,distance] of [[0,5],[Math.PI,5],[0,3],[Math.PI,3],[Math.PI/2,4],[-Math.PI/2,4]]){const p={x:s.x+Math.cos(s.heading+angle)*distance,z:s.z+Math.sin(s.heading+angle)*distance};if(safe(p))return p;}
 return null;
}
