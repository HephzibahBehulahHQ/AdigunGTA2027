import {inPolygon,roadDistance} from './geography.js';
export function createHamburgColliders(map){
 const index=new Map();for(const b of map.buildings){if((b.base||0)>2.3)continue;const xs=b.p.map(p=>p[0]),zs=b.p.map(p=>p[1]),v={p:b.p,minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)};for(let x=Math.floor(v.minX/50);x<=Math.floor(v.maxX/50);x++)for(let z=Math.floor(v.minZ/50);z<=Math.floor(v.maxZ/50);z++){const key=x+','+z;if(!index.has(key))index.set(key,[]);index.get(key).push(v);}}
 let last=null,blocked=false;
 return [{kind:"building",hit(p,radius){for(const b of index.get(Math.floor(p.x/50)+','+Math.floor(p.z/50))||[]){if(p.x<b.minX-radius||p.x>b.maxX+radius||p.z<b.minZ-radius||p.z>b.maxZ+radius)continue;for(const [dx,dz] of [[0,0],[radius,0],[-radius,0],[0,radius],[0,-radius]])if(inPolygon({x:p.x+dx,z:p.z+dz},b.p))return true;}return false;}},{kind:"water",hit(p){if(last&&Math.hypot(p.x-last.x,p.z-last.z)<2)return blocked;last={x:p.x,z:p.z};blocked=map.water.some(poly=>inPolygon(p,poly))&&roadDistance(p).distance>8;return blocked;}}];
}
