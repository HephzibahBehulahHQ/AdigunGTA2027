// Real OSM coordinates. No network request or map-provider key is required during play.
let map=null,adj=null,roadCells=null;
export function setHamburg(data){map=data;roadCells=new Map();data.roads.forEach((r,i)=>{const a=data.nodes[r.a],b=data.nodes[r.b];for(let x=Math.floor(Math.min(a[0],b[0])/50);x<=Math.floor(Math.max(a[0],b[0])/50);x++)for(let z=Math.floor(Math.min(a[1],b[1])/50);z<=Math.floor(Math.max(a[1],b[1])/50);z++){const k=x+','+z;if(!roadCells.has(k))roadCells.set(k,[]);roadCells.get(k).push(i);}});adj=new Map(Object.keys(data.nodes).map(id=>[id,[]]));for(const edge of data.roads){if(edge.drive===false)continue;const a=data.nodes[edge.a],b=data.nodes[edge.b],cost=Math.hypot(a[0]-b[0],a[1]-b[1]);adj.get(edge.a).push({id:edge.b,cost});adj.get(edge.b).push({id:edge.a,cost});}return map;}
export function hamburg(){if(!map)throw Error('Hamburg geographic data not loaded');return map;}
export function point(id){const p=hamburg().nodes[id];return {x:p[0],z:p[1]};}
export function nearestNode(p){let best=null,d=Infinity;for(const [id,v] of Object.entries(hamburg().nodes)){const q=(p.x-v[0])**2+(p.z-v[1])**2;if(q<d){best=id;d=q;}}return best;}
export function routeBetween(from,to){
 if(!adj)throw Error('Road graph not initialized');const start=typeof from==='string'?from:nearestNode(from),goal=typeof to==='string'?to:nearestNode(to);if(start===goal)return [point(start)];
 const g=new Map([[start,0]]),prev=new Map(),heap=[];const target=point(goal),score=id=>Math.hypot(point(id).x-target.x,point(id).z-target.z);
 function push(item){heap.push(item);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p].f<=item.f)break;heap[i]=heap[p];i=p;}heap[i]=item;}
 function pop(){const first=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let c=i*2+1;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=last.f)break;heap[i]=heap[c];i=c;}heap[i]=last;}return first;}
 push({id:start,f:score(start),cost:0});let found=false;
 while(heap.length){const v=pop();if(v.cost!==g.get(v.id))continue;if(v.id===goal){found=true;break;}for(const n of adj.get(v.id)||[]){const d=v.cost+n.cost;if(d<(g.get(n.id)??Infinity)){g.set(n.id,d);prev.set(n.id,v.id);push({id:n.id,cost:d,f:d+score(n.id)});}}}
 if(!found)throw Error('No connected Hamburg road route');const ids=[goal];while(ids[ids.length-1]!==start){ids.push(prev.get(ids[ids.length-1]));if(ids.length>20000)throw Error('Invalid road path');}return ids.reverse().map(point);
}
export function routeLength(path){return path.reduce((s,p,i)=>i?s+Math.hypot(p.x-path[i-1].x,p.z-path[i-1].z):0,0);}
export function roadInfo(p){
 const m=hamburg(),cx=Math.floor(p.x/50),cz=Math.floor(p.z/50),ids=new Set();for(let x=cx-1;x<=cx+1;x++)for(let z=cz-1;z<=cz+1;z++)for(const id of roadCells.get(x+','+z)||[])ids.add(id);
 function measure(indices){let best=Infinity,edge=null;for(const i of indices){const r=m.roads[i],a=m.nodes[r.a],b=m.nodes[r.b],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.z-a[1])*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(p.x-a[0]-dx*t,p.z-a[1]-dz*t);if(d<best){best=d;edge=r;}}return {distance:best,street:edge?.name||'Hamburg',edge};}
 const local=measure([...ids].sort((a,b)=>a-b));return local.distance<=50?local:measure(m.roads.keys());
}
export function roadDistance(p){const r=roadInfo(p);return {distance:r.distance,street:r.street};}

export function inPolygon(p,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p.z)!==(b[1]>p.z)&&p.x<(b[0]-a[0])*(p.z-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
export function hub(key){const h=hamburg().hubs[key];return {x:h.point[0],z:h.point[1]};}
