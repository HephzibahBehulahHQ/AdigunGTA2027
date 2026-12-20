import * as T from 'three';

// A soft footprint in the same orientation as the body. These contact
// shadows are deliberately independent of the time-of-day directional light.
export function streetShadows(scene,capacity){
 const size=64,pixels=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)*2/size-1,v=(y+.5)*2/size-1;
  const r=Math.pow(u**4+v**4,.25);
  pixels[4*(y*size+x)+3]=Math.round(155*(1-T.MathUtils.smoothstep(r,.34,1)));
 }
 const map=new T.DataTexture(pixels,size,size);
 map.magFilter=map.minFilter=T.LinearFilter;
 map.needsUpdate=true;
 const shape=new T.PlaneGeometry().rotateX(-Math.PI/2);
 const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const batch=new T.InstancedMesh(shape,material,capacity);
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
 batch.frustumCulled=false;
 batch.renderOrder=-2;
 scene.add(batch);
 const pose=new T.Object3D();
 function place(body,walking=false){
  if(!body.visible)return;
  pose.position.set(body.position.x,.245,body.position.z);
  pose.rotation.y=body.rotation.y;
  if(walking)pose.scale.set(.98,1,.75);
  else pose.scale.set(5.2*body.scale.x,1,10.6*body.scale.z);
  pose.updateMatrix();
  batch.setMatrixAt(batch.count++,pose.matrix);
 }
 return {
  update(player,person,inCar,traffic,walkers,npcs,cops,rivals){
   batch.count=0;
   place(player);
   if(!inCar)place(person,true);
   for(const {mesh} of traffic)place(mesh);
   for(const {mesh} of walkers)place(mesh,true);
   for(const {mesh} of npcs)place(mesh,true);
   for(const mesh of cops)place(mesh);
   for(const mesh of rivals)place(mesh);
   batch.instanceMatrix.needsUpdate=true;
  },
  count:()=>batch.count
 };
}
