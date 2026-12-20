const arrows=['↑','↗','→','↘','↓','↙','←','↖'];

// Local map axes are east (+X) and south (+Z). Positive vehicle yaw turns left.
export function routeBearing(s,freePoints=[]){
 if(!s.inCar)return null;
 const target=s.expedition.active
  ? (s.expedition.phase==='route'?s.mission?.points[s.mission.index]:null)
  : freePoints[0];
 if(!target)return null;
 const dx=target.x-s.x,dz=target.z-s.z;
 const angle=Math.atan2(dx,-dz)+s.heading;
 const sector=((Math.round(angle*4/Math.PI)%8)+8)%8;
 return {arrow:arrows[sector],meters:Math.ceil(Math.hypot(dx,dz))};
}
