import {Matrix4,Quaternion,Vector3} from 'three';

const point=bone=>new Vector3().setFromMatrixPosition(bone.matrixWorld);
const rotation=object=>object.getWorldQuaternion(new Quaternion());
const axisZ=new Vector3(0,0,1);
function frame(up,forward){
 const y=up.normalize(),x=y.clone().cross(forward).normalize(),z=x.clone().cross(y);
 return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z));
}

// Keep the original skinned fingers, forearms and their weights. Only the
// cockpit needs a restricted index buffer, since the eye is inside the head.
function armsOnly(mesh){
 const g=mesh.geometry,skin=g.attributes.skinIndex,weight=g.attributes.skinWeight;
 const arm=mesh.skeleton.bones.map(b=>/^(upperarm|lowerarm|hand|thumb|index|middle|ring|pinky)_/.test(b.name));
 const keep=new Uint8Array(skin.count);
 for(let i=0;i<skin.count;i++){
  let amount=0;
  for(let j=0;j<4;j++)if(arm[skin.getComponent(i,j)])amount+=weight.getComponent(i,j);
  keep[i]=amount>.25;
 }
 const faces=[],ids=g.index.array;
 for(let i=0;i<ids.length;i+=3)if(keep[ids[i]]&&keep[ids[i+1]]&&keep[ids[i+2]])faces.push(ids[i],ids[i+1],ids[i+2]);
 if(!faces.length)return null;
 const subset=g.clone();
 subset.setIndex(faces);
 return subset;
}

function rotateToward(bone,child,goal){
 const direction=goal.clone().sub(point(bone)).normalize().applyQuaternion(rotation(bone.parent).invert());
 const current=child.position.clone().normalize().applyQuaternion(bone.quaternion);
 bone.quaternion.premultiply(new Quaternion().setFromUnitVectors(current,direction));
 bone.updateMatrixWorld(true);
}

export function driverGrip(root){
 const meshes=[];
 root.traverse(mesh=>{
  if(mesh.isSkinnedMesh)meshes.push({mesh,original:mesh.geometry,visible:mesh.visible});
 });
 let inside=false;
 function view(cockpit){
  if(inside===cockpit)return;
  inside=cockpit;
  for(const entry of meshes){
   const {mesh,original,visible}=entry;
   if(cockpit&&entry.arms===undefined)entry.arms=armsOnly(mesh);
   mesh.visible=visible&&(!cockpit||!!entry.arms);
   mesh.geometry=cockpit&&entry.arms?entry.arms:original;
  }
 }
 const arms=['l','r'].map((side,i)=>{
  const bone=name=>root.getObjectByName(name+'_'+side);
  return {sign:i?1:-1,upper:bone('upperarm'),lower:bone('lowerarm'),hand:bone('hand'),
   index:bone('index_01'),pinky:bone('pinky_01'),middle:bone('middle_01'),tip:bone('middle_03')};
 });
 function update(wheel,cockpit){
  view(cockpit);
  root.updateWorldMatrix(true,true);
  wheel.updateWorldMatrix(true,false);
  const tilt=rotation(wheel.parent).multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),wheel.rotation.x));
  // Slide the rim through the palms at full lock instead of crossing wrists.
  const turn=.62*Math.tanh(wheel.rotation.z/.62);
  const radius=.30*wheel.getWorldScale(new Vector3()).x;
  const centre=point(wheel);
  const grips=[];
  for(const {sign,upper,lower,hand,index,pinky,middle,tip} of arms){
   const grip=tilt.clone().multiply(new Quaternion().setFromAxisAngle(axisZ,turn+sign*.22));
   const target=new Vector3(sign*radius,0,0).applyQuaternion(grip).add(centre);
   const knuckle=point(middle).lerp(point(tip),.5);
   const basis=frame(point(index).sub(point(pinky)),knuckle.clone().sub(point(hand)));
   const desired=frame(new Vector3(0,1,0).applyQuaternion(grip),new Vector3(0,0,-1).applyQuaternion(tilt));
   const change=desired.multiply(basis.invert());
   const wrist=target.clone().sub(knuckle.sub(point(hand)).applyQuaternion(change));
   const orientation=change.multiply(rotation(hand));
   const shoulder=point(upper),elbow=point(lower);
   const a=shoulder.distanceTo(elbow),b=elbow.distanceTo(point(hand));
   const reach=wrist.clone().sub(shoulder);
   const length=Math.min(a+b-.0001,Math.max(Math.abs(a-b)+.0001,reach.length()));
   reach.normalize();
   const along=(length*length+a*a-b*b)/(2*length);
   const pole=new Vector3(sign*.45,-1,.1).applyQuaternion(rotation(wheel.parent));
   pole.addScaledVector(reach,-pole.dot(reach)).normalize();
   const joint=shoulder.addScaledVector(reach,along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)));
   rotateToward(upper,lower,joint);
   rotateToward(lower,hand,wrist);
   hand.quaternion.copy(rotation(hand.parent).invert().multiply(orientation));
   hand.updateMatrixWorld(true);
   const position=point(middle).lerp(point(tip),.5);
   grips.push({position:position.toArray(),error:position.distanceTo(target)});
  }
  return {cockpit,turn,grips};
 }
 return {update,restore:()=>view(false)};
}
