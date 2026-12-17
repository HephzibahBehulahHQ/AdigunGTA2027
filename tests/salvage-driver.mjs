export function diveInput(s,t){
 const dx=t.x-s.x,dz=t.z-s.z,dy=t.y-s.y,horizontal=Math.hypot(dx,dz),heading=Math.atan2(dx,dz),error=Math.atan2(Math.sin(heading-s.heading),Math.cos(heading-s.heading));
 const near=horizontal<1.2&&Math.abs(dy)<.7;
 if(near)return {brake:true,interact:true};
 const wanted=Math.min(4.5,horizontal*.8),vertical=Math.abs(dy)>.3;
 return {left:horizontal>1&&error<-.05,right:horizontal>1&&error>.05,up:horizontal>1&&Math.abs(error)<.55&&s.speed<wanted,brake:(horizontal<1&&!vertical)||s.speed>wanted+.3,ascend:vertical&&dy>0,dive:vertical&&dy<0};
}
