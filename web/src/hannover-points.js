// Pick actual public walkway contact points near the sourced road anchors.
import {hamburg,hub,inPolygon} from './geography.js';
import {createHamburgColliders} from './hamburg-collision.js';
let current=null,points=null;
function closest(p,a,b){const x=b[0]-a[0],z=b[1]-a[1],t=Math.max(0,Math.min(1,((p.x-a[0])*x+(p.z-a[1])*z)/(x*x+z*z||1)));return {x:a[0]+x*t,z:a[1]+z*t};}
export function actionPoints(){const map=hamburg();if(map===current)return points;const blockers=createHamburgColliders(map);const clear=p=>!blockers.some(c=>c.hit(p,.65))&&!map.water.some(poly=>inPolygon(p,poly));const safeLine=(a,b)=>{const count=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z));for(let i=0;i<=count;i++){const u=i/(count||1);if(!clear({x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u}))return false;}return true;};
 function roadside(p){let best=Infinity,width=0;for(const r of map.roads){if(!r.drive)continue;const q=closest(p,map.nodes[r.a],map.nodes[r.b]),d=Math.hypot(p.x-q.x,p.z-q.z);if(d<best){best=d;width=r.width;}}return best>width/2+.5;}
 const result={};for(const id of ['schiffgraben','friederiken','ufer']){const anchor=hub(id),candidates=[];for(const w of map.walkways){for(const p of [closest(anchor,w.a,w.b),...Array.from({length:5},(_,i)=>({x:w.a[0]+(w.b[0]-w.a[0])*i/4,z:w.a[1]+(w.b[1]-w.a[1])*i/4}))]){const distance=Math.hypot(p.x-anchor.x,p.z-anchor.z);if(distance>=4&&distance<=20)candidates.push({...p,distance,way:w.way,kind:w.kind});}}candidates.sort((a,b)=>a.distance-b.distance);const point=candidates.find(p=>clear(p)&&roadside(p)&&safeLine(anchor,p));if(!point)throw Error('No safe public walkway contact near '+id);result[id]={...point,x:Math.round(point.x*100)/100,z:Math.round(point.z*100)/100};}
 current=map;points=result;return points;
}
export function actionPoint(id){const p=actionPoints()[id];return {x:p.x,z:p.z};}
