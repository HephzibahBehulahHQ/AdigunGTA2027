import {BufferGeometry,Float32BufferAttribute} from 'three';

// Batch horizontal road decks per renderer cell. Absolute metre UVs keep
// the aggregate and paving aligned where two streets share the same ground.
export function streetRibbons(map,cell,materials){
 const batches=new Map(),junctions=new Map(),phases=new Map();
 const stats={segments:0,junctions:0,markings:0,triangles:0};
 function batch(x,z,material){
  const c=cell(x,z);
  if(!batches.has(c))batches.set(c,new Map());
  const group=batches.get(c);
  if(!group.has(material))group.set(material,{positions:[],uv:[]});
  return group.get(material);
 }
 function triangle(b,y,a,c,d){
  if((c[0]-a[0])*(d[1]-a[1])>(c[1]-a[1])*(d[0]-a[0]))[c,d]=[d,c];
  b.positions.push(a[0],y,a[1],c[0],y,c[1],d[0],y,d[1]);
  b.uv.push(...a,...c,...d);
  stats.triangles++;
 }
 for(const r of map.roads){
  if(r.drive===false)continue;
  for(const id of [r.a,r.b]){
   if(!junctions.has(id))junctions.set(id,[]);
   junctions.get(id).push(r);
  }
 }
 for(const r of map.roads){
  const a=map.nodes[r.a],b=map.nodes[r.b];
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  if(length<.01)continue;
  stats.segments++;
  const x=dx/length,z=dz/length;
  function ribbon(width,y,mat,from=0,to=length){
   const half=width/2;
   const point=(d,w)=>[a[0]+x*d-z*w,a[1]+z*d+x*w];
   const layer=batch((a[0]+b[0])/2,(a[1]+b[1])/2,mat);
   const p=point(from,half),q=point(from,-half),s=point(to,half),t=point(to,-half);
   triangle(layer,y,p,q,s);triangle(layer,y,q,t,s);
  }
  ribbon(r.width+3,.08,materials.sideMat);
  if(r.drive===false)continue;
  ribbon(r.width,.21,materials.roadMat);
  if(r.width<=6||r.kind==='pedestrian'||r.oneway)continue;
  const previous=phases.get(r.way);
  const offset=previous?.node===r.a?previous.offset:0;
  phases.set(r.way,{node:r.b,offset:(offset+length)%8});
  const inset=id=>junctions.get(id).length>2?Math.max(...junctions.get(id).map(edge=>edge.width/2))+.5:0;
  const first=inset(r.a),last=length-inset(r.b);
  for(let d=1-offset;d<last;d+=8){
   const start=Math.max(d,first),end=Math.min(d+3,last);
   if(end-start<.05)continue;
   ribbon(.13,.235,materials.white,start,end);stats.markings++;
  }
 }
 // Fill the outside wedges at bends without widening straight segments.
 for(const [id,edges] of junctions){
  if(edges.length<2)continue;
  const p=map.nodes[id];
  const angles=edges.map(r=>{
   const other=map.nodes[id===r.a?r.b:r.a];
   return {angle:Math.atan2(other[1]-p[1],other[0]-p[0]),radius:r.width/2};
  }).sort((a,b)=>a.angle-b.angle);
  for(let i=0;i<angles.length;i++){
   const a=angles[i],b=angles[(i+1)%angles.length];
   const gap=b.angle-a.angle+(i===angles.length-1?2*Math.PI:0)-Math.PI;
   if(gap<.001)continue;
   stats.junctions++;
   const count=Math.ceil(gap/(Math.PI/8));
   for(const [extra,y,mat] of [[0,.21,materials.roadMat],[1.5,.08,materials.sideMat]]){
    const layer=batch(...p,mat);
    const edge=t=>{
     const angle=a.angle+Math.PI/2+gap*t,r=a.radius+(b.radius-a.radius)*t+extra;
     return [p[0]+r*Math.cos(angle),p[1]+r*Math.sin(angle)];
    };
    for(let n=0;n<count;n++)triangle(layer,y,p,edge(n/count),edge((n+1)/count));
   }
  }
 }
 for(const [c,group] of batches)for(const [mat,data] of group){
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(data.positions,3));
  geo.setAttribute('uv',new Float32BufferAttribute(data.uv,2));
  geo.computeVertexNormals();
  c.parts.set(mat,[geo]);
 }
 return stats;
}
