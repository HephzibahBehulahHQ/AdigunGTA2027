const arrows=['↑','↗','→','↘','↓','↙','←','↖'];

// Local map axes are east (+X) and south (+Z). Positive vehicle yaw turns left.
export function routeBearing(s){
 const target=s.mission?.points[s.mission.index];
 if(!target||!s.inCar||!s.expedition.active||s.expedition.phase!=='route')return null;
 const dx=target.x-s.x,dz=target.z-s.z;
 const angle=Math.atan2(dx,-dz)+s.heading;
 const sector=((Math.round(angle*4/Math.PI)%8)+8)%8;
 return {arrow:arrows[sector],meters:Math.ceil(Math.hypot(dx,dz))};
}
