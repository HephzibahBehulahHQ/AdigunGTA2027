// Test-only controller: use real controls to pass rivals on the outside lane.
// Track these waypoints independently of the game's wider checkpoint radius so
// the controller does not cut across rival lanes as soon as a gate is awarded.
export function createRaceDriver(){
 const path=[{x:-5,z:20},{x:-4,z:-34},{x:64,z:-34},{x:64,z:34},{x:-4,z:34}];
 let waypoint=0;
 return s=>{
  const target=path[waypoint===0?0:1+(waypoint-1)%4];
  const distance=Math.hypot(target.x-s.x,target.z-s.z);
  if(distance<3)waypoint++;
  const angle=Math.atan2(-(target.x-s.x),-(target.z-s.z));
  const diff=Math.atan2(Math.sin(angle-s.angle),Math.cos(angle-s.angle));
  const limit=distance<6?10:s.boost>0?34:24;
  return {
   up:(Math.abs(diff)<.8&&s.speed<limit)||s.speed<3,
   brake:(Math.abs(diff)>.4&&s.speed>6)||s.speed>limit+1,
   left:diff>.045,right:diff<-.045,
   boost:s.lap<3&&s.nitro===3-s.lap&&distance>20&&Math.abs(diff)<.1&&s.speed>14
  };
 };
}
