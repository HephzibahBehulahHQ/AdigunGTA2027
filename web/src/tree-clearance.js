import {Box3,Matrix4,Ray,Vector3} from 'three';

const CELL=8;
const bucket=value=>Math.floor(value/CELL);

// The placement matrices and cell transforms in the street layer are static.
// Only write an instance when its occlusion changes, never rebuild the cell.
export function createTreeClearance(){
 const grid=new Map(),registeredMeshes=new WeakSet(),hidden=new Set(),dirty=new Set();
 const matrix=new Matrix4(),inverse=new Matrix4(),box=new Box3();
 const start=new Vector3(),end=new Vector3(),ray=new Ray();
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3();
 const empty=new Matrix4().makeScale(0,0,0);
 const counts={registered:0,hidden:0,checked:0,trunk:0,leaf:0};
 let frame=0;

 function register(mesh,part){
  if((part!=='leaf'&&part!=='trunk')||registeredMeshes.has(mesh))return;
  registeredMeshes.add(mesh);
  mesh.updateWorldMatrix(true,false);
  const geometry=mesh.geometry;
  if(!geometry.boundingBox)geometry.computeBoundingBox();
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,matrix);
   const entry={mesh,part,i,original:matrix.clone(),seen:0,blocked:0};
   box.copy(geometry.boundingBox).applyMatrix4(matrix.premultiply(mesh.matrixWorld));
   for(let x=bucket(box.min.x);x<=bucket(box.max.x);x++){
    if(!grid.has(x))grid.set(x,new Map());
    const column=grid.get(x);
    for(let z=bucket(box.min.z);z<=bucket(box.max.z);z++){
     if(!column.has(z))column.set(z,[]);
     column.get(z).push(entry);
    }
   }
   counts.registered++;
  }
 }

 function blocks(entry,camera,target){
  const {mesh,original}=entry;
  const {boundingBox,index,attributes:{position}}=mesh.geometry;
  inverse.multiplyMatrices(mesh.matrixWorld,original).invert();
  start.copy(camera).applyMatrix4(inverse);
  end.copy(target).applyMatrix4(inverse);
  const lengthSq=start.distanceToSquared(end);
  if(!lengthSq)return false;
  ray.origin.copy(start);
  ray.direction.subVectors(end,start).normalize();
  if(!ray.intersectsBox(boundingBox))return false;
  // The tapered trunk and faceted crown leave visible gaps inside their boxes.
  // Test actual triangles, stopping at the player even for non-uniform scales.
  const count=index?index.count:position.count;
  for(let i=0;i<count;i+=3){
   a.fromBufferAttribute(position,index?index.getX(i):i);
   b.fromBufferAttribute(position,index?index.getX(i+1):i+1);
   c.fromBufferAttribute(position,index?index.getX(i+2):i+2);
   if(ray.intersectTriangle(a,b,c,false,hit)&&start.distanceToSquared(hit)<=lengthSq)return true;
  }
  return false;
 }

 function setHidden(entry,value){
  const {mesh,i,part,original}=entry;
  mesh.setMatrixAt(i,value?empty:original);
  dirty.add(mesh);
  if(value)hidden.add(entry);
  else hidden.delete(entry);
  counts[part]+=value?1:-1;
 }

 function update(camera,target,enabled=true){
  frame++;
  counts.checked=0;
  if(enabled){
   const lastX=bucket(Math.max(camera.x,target.x)),lastZ=bucket(Math.max(camera.z,target.z));
   for(let x=bucket(Math.min(camera.x,target.x));x<=lastX;x++){
    const column=grid.get(x);
    if(!column)continue;
    for(let z=bucket(Math.min(camera.z,target.z));z<=lastZ;z++){
     const entries=column.get(z);
     if(!entries)continue;
     for(const entry of entries){
      if(entry.seen===frame)continue;
      entry.seen=frame;
      counts.checked++;
      if(!blocks(entry,camera,target))continue;
      entry.blocked=frame;
      if(!hidden.has(entry))setHidden(entry,true);
     }
    }
   }
  }
  for(const entry of hidden)if(entry.blocked!==frame)setHidden(entry,false);
  counts.hidden=hidden.size;
  for(const mesh of dirty)mesh.instanceMatrix.needsUpdate=true;
  dirty.clear();
 }
 return {register,update,stats:()=>({...counts})};
}
