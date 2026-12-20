// Replan a short pedestrian route from each actual position. A diagonal
// straight to Nauener Tor can run into its footprint or a stopped vehicle.
export function footKeys(staticColliders,start,target,tolerance,cars,blocked){
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const nearby=cars.filter(c=>distance(c,start)<32);
 const step=.8,seen=new Set(['0,0']),queue=[{...start,i:0,j:0}];
 function clear(p,from){
  return !staticColliders.some(c=>c.hit(p,.5))&&
   !nearby.some(c=>distance(c,p)<1.9&&distance(c,p)<=distance(c,from))&&
   !blocked.some(b=>distance(b,p)<.32);
 }
 for(let n=0;n<queue.length&&n<2200;n++){
  const from=queue[n],choices=[];
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
   const i=from.i+dx,j=from.j+dz,id=i+','+j;
   if(seen.has(id))continue;
   const p={i,j,x:start.x+i*step,z:start.z+j*step};
   if(!clear(p,from)||!clear({x:(p.x+from.x)/2,z:(p.z+from.z)/2},from))continue;
   seen.add(id);
   p.keys=from.keys||[dx>0?'d':dx<0?'a':'',dz>0?'s':dz<0?'w':''].filter(Boolean);
   if(distance(p,target)<tolerance)return p.keys;
   choices.push(p);
  }
  choices.sort((a,b)=>distance(a,target)-distance(b,target));
  queue.push(...choices);
 }
 return []; // Let crossing traffic clear, then sample the live scene again.
}
