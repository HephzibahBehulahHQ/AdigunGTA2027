import * as THREE from 'three';
// Geometry uses real footprint coordinates. Surface detail and profile heights are original approximations.
export function facadeGeometry(building,profile=null){
 const points=building.p,base=building.base||0,height=profile?.estimatedHeight||building.h,top=Math.max(base+.25,height),bay=profile?.profile==='glass'?1.9:2.4,storey=3.2;
 const positions=[],uv=[];
 for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<.01)continue;const u=len/bay,v=(top-base)/storey;positions.push(a[0],base,a[1],b[0],base,b[1],b[0],top,b[1],a[0],base,a[1],b[0],top,b[1],a[0],top,a[1]);uv.push(0,0,u,0,u,v,0,0,u,v,0,v);}
 const walls=new THREE.BufferGeometry();walls.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));walls.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));walls.computeVertexNormals();
 const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(p[0],-p[1]))),roof=new THREE.ShapeGeometry(shape);roof.rotateX(-Math.PI/2);roof.translate(0,top,0);
 let gable=null;
 if(profile?.roofRise){
  let edge=0,longest=0;for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d>longest){longest=d;edge=i;}}
  const a=points[edge],b=points[(edge+1)%points.length],ux=(b[0]-a[0])/longest,uz=(b[1]-a[1])/longest,vx=-uz,vz=ux,us=points.map(p=>p[0]*ux+p[1]*uz),vs=points.map(p=>p[0]*vx+p[1]*vz),minU=Math.min(...us),maxU=Math.max(...us),minV=Math.min(...vs),maxV=Math.max(...vs),midV=(minV+maxV)/2;
  const vertex=(u,v,y)=>[u*ux+v*vx,y,u*uz+v*vz];const corners=[vertex(minU,minV,top),vertex(maxU,minV,top),vertex(maxU,maxV,top),vertex(minU,maxV,top),vertex(minU,midV,top+profile.roofRise),vertex(maxU,midV,top+profile.roofRise)];
  const triangles=[[0,1,5],[0,5,4],[4,5,2],[4,2,3],[0,4,3],[1,2,5]];gable=new THREE.BufferGeometry();gable.setAttribute('position',new THREE.Float32BufferAttribute(triangles.flatMap(t=>t.flatMap(i=>corners[i])),3));gable.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(gable.attributes.position.count*2),2));gable.computeVertexNormals();
 }
 return {walls,roof,gable,height:top,bayWidth:bay,storeyHeight:storey};
}
