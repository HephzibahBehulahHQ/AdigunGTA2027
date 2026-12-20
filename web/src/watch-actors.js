import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createCharacterSystem} from './characters.js';

const CYAN=0x40eaf4,CORAL=0xff6237;
const vec=(x,y,z)=>new T.Vector3(x,y,z);
const clamp=T.MathUtils.clamp;
const flat=color=>new T.MeshBasicMaterial({color,toneMapped:false});

// One draw per tool. The origin is the dominant hand's grip.
function toolGeometry(accent){
 const parts=[];
 function part(x,y,z,w,h,d,paint){
  const piece=new T.BoxGeometry(w,h,d).translate(x,y,z);
  const c=new T.Color(paint),rgb=[];
  for(let i=0;i<piece.attributes.position.count;i++)rgb.push(c.r,c.g,c.b);
  piece.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  parts.push(piece);
 }
 part(0,.068,-.099,.107,.116,.398,0x283646);
 part(0,.119,-.099,.117,.04,.32,accent);
 part(0,-.015,0,.065,.19,.076,0x152232);
 part(0,.079,-.364,.07,.07,.16,0x8497a4);
 part(0,.079,-.447,.094,.1,.041,accent);
 part(0,.165,-.05,.076,.067,.095,0x152232);
 part(0,.17,-.001,.043,.039,.008,accent);
 part(0,.005,-.169,.087,.064,.148,0x778490);
 for(let i=0;i<5;i++)part(0,.062,-.14-i*.026,.113,.054,.012,0x0d1523);
 const merged=mergeGeometries(parts);
 for(const part of parts)part.dispose();
 return merged;
}

// Analytical two-link solve. Start from the current clip's shoulder and
// rotate both animated bones in their parent's coordinates to retain twist.
function arm(root,side){
 const upper=root.getObjectByName('upperarm_'+side);
 const fore=root.getObjectByName('lowerarm_'+side);
 const hand=root.getObjectByName('hand_'+side);
 const a=fore.position.length(),b=hand.position.length();
 const shoulder=vec(),joint=vec(),axis=vec(),bend=vec(),to=vec(),from=vec();
 const inv=new T.Quaternion(),delta=new T.Quaternion();
 function rotate(bone,child,goal){
  inv.setFromRotationMatrix(bone.parent.matrixWorld).invert();
  to.setFromMatrixPosition(bone.matrixWorld).sub(goal).negate().normalize().applyQuaternion(inv);
  from.copy(child.position).normalize().applyQuaternion(bone.quaternion);
  bone.quaternion.premultiply(delta.setFromUnitVectors(from,to));
  bone.updateMatrixWorld(true);
 }
 return (target,hint)=>{
  shoulder.setFromMatrixPosition(upper.matrixWorld);
  axis.subVectors(target,shoulder);
  const length=clamp(axis.length(),Math.abs(a-b)+.0001,a+b-.0001);
  axis.normalize();
  const along=(length*length+a*a-b*b)/(2*length);
  bend.copy(hint).addScaledVector(axis,-hint.dot(axis)).normalize();
  joint.copy(shoulder).addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-along*along)));
  rotate(upper,fore,joint);
  rotate(fore,hand,target);
  return shoulder.setFromMatrixPosition(hand.matrixWorld);
 };
}

export function createActors(scene,onError){
 const system=createCharacterSystem(()=>new T.Group(),onError);
 const hardware=[toolGeometry(CYAN),toolGeometry(CORAL)];
 const finish=new T.MeshStandardMaterial({vertexColors:true,metalness:.2,roughness:.52});
 const ringBase=new T.RingGeometry(.47,.55,48).rotateX(-Math.PI/2);
 const shadow=flat(0x101926),flare=flat(0xffe491);
 const sparkGeo=new T.OctahedronGeometry(1);
 const marker=new T.ConeGeometry(.107,.24,4).rotateX(-Math.PI/2);
 const actors=[],targets=new Map();
 const grip=vec(),support=vec(),elbow=vec(),forward=vec(),wrist=vec();
 function make(enemy,sex){
  const color=enemy?CORAL:CYAN;
  const model=system.create(enemy?0xce4528:0x067f9d,enemy?'Raider':'Isaac',sex);
  const tool=new T.Mesh(hardware[enemy?1:0],finish);
  const magazine=new T.Mesh(new T.BoxGeometry(.075,.15,.074),flat(color));
  const muzzle=new T.Mesh(sparkGeo,flare);
  tool.add(magazine,muzzle);
  const base=new T.Mesh(ringBase,shadow);
  const ring=new T.Mesh(ringBase.clone(),flat(color));
  const tip=new T.Mesh(marker,ring.material);
  base.position.y=.023;ring.position.y=.034;tip.position.set(0,.078,-.69);
  model.add(base,ring,tip,tool);
  scene.add(model);
  const actor={model,tool,ring,magazine,muzzle,enemy,sex,active:false};
  actors.push(actor);
  return actor;
 }
 const hero=make(false,0);
 function display(actor,state){
  const {model,tool,ring,magazine,muzzle,enemy}=actor;
  const rig=model.userData.character.rig;
  model.visible=!!rig;
  if(!rig)return;
  if(actor.rig!==rig){
   actor.rig=rig;
   actor.left=arm(rig.root,'l');actor.right=arm(rig.root,'r');
  }
  const flash=clamp((state.flash||0)/.12,0,1);
  const reload=state.reload>0?Math.sin(Math.PI*clamp(state.reload/1.3,0,1)):0;
  const fraction=clamp(state.health/(state.maxHealth||100),0,1);
  ring.geometry.setDrawRange(0,6*Math.ceil(fraction*48));
  ring.material.color.setHex(fraction<=.25?0xff334b:enemy?CORAL:CYAN);
  ring.rotation.y=state.reload>0?state.reload*4:0;
  // The actual wrist drives the tool. A support hand reaches under the
  // fore-end and drops to the magazine during the reload animation.
  model.updateMatrixWorld(true);
  grip.set(.085,1.125+.035*flash-.14*reload,-.192+.06*flash+.085*reload).applyMatrix4(model.matrixWorld);
  elbow.set(.56,-1,.16).applyQuaternion(model.quaternion);
  wrist.copy(actor.right(grip,elbow));
  tool.position.copy(wrist).sub(model.position).applyAxisAngle(up,-model.rotation.y);
  tool.rotation.set(.16*flash+.42*reload,0,-.6*reload);
  support.set(-.04,-.015-.132*reload,-.179+.098*reload).applyQuaternion(tool.quaternion).add(tool.position).applyMatrix4(model.matrixWorld);
  elbow.set(-.46,-1,.16).applyQuaternion(model.quaternion);
  actor.left(support,elbow);
  magazine.position.set(0,-.071-.112*reload,-.081);
  muzzle.visible=flash>0;
  muzzle.position.set(0,.079,-.53);
  muzzle.scale.set(.084*flash,.084*flash,.176*flash);
 }
 const up=vec(0,1,0);
 function animate(actor,state,dt){
  actor.active=true;
  const {model}=actor;
  model.position.set(state.x,0,state.z);
  model.rotation.y=state.heading;
  system.animate(model,{near:true,dt,speed:Math.abs(state.speed||0)});
  display(actor,state);
 }
 // All tracers and impact fragments share a single dynamic instance buffer.
 const effects=new T.InstancedMesh(sparkGeo,flat(0xffffff),192);
 effects.frustumCulled=false;effects.count=0;
 effects.instanceMatrix.setUsage(T.DynamicDrawUsage);
 scene.add(effects);
 const transform=new T.Object3D(),tint=new T.Color();
 function streak(x,y,z,dx,dy,dz,width,length,color){
  if(effects.count>=effects.instanceMatrix.count)return;
  transform.position.set(x,y,z);
  transform.quaternion.setFromUnitVectors(up,forward.set(dx,dy,dz).normalize());
  transform.scale.set(width,length,width);transform.updateMatrix();
  effects.setMatrixAt(effects.count,transform.matrix);
  effects.setColorAt(effects.count++,tint.setHex(color));
 }
 let projectiles=0,impacts=0;
 function update(s,dt){
  animate(hero,s.player,dt);
  for(const [id,actor] of targets){
   if(s.enemies.some(e=>e.id===id&&e.health>0))continue;
   actor.model.visible=false;actor.active=false;
   system.animate(actor.model,{near:false});targets.delete(id);
  }
  for(const enemy of s.enemies){
   if(enemy.health<=0)continue;
   let actor=targets.get(enemy.id);
   if(!actor){
    const sex=Number(enemy.id)%2===1?1:0;
    actor=actors.find(a=>!a.active&&a.enemy&&a.sex===sex)||make(true,sex);
    targets.set(enemy.id,actor);
   }
   animate(actor,enemy,dt);
  }
  effects.count=0;
  projectiles=s.shots.length;impacts=s.impacts.length;
  for(const shot of s.shots)streak(shot.x,1.2,shot.z,shot.vx,0,shot.vz,.055,.34,shot.hostile?0xff7629:0x69fcff);
  for(const hit of s.impacts){
   const f=clamp(hit.life/.18,0,1),radius=(1-f)*.61;
   for(let j=0;j<7;j++){
    const dx=Math.cos(j*2.4),dz=Math.sin(j*2.4),dy=(j%3)*.65-.45;
    streak(hit.x+radius*dx,1.2+radius*dy,hit.z+radius*dz,dx,dy,dz,.026*f,.14*f,hit.kind==='core'?CYAN:j%2?0xffa747:0xfff0c6);
   }
  }
  if(effects.count){
   effects.instanceMatrix.needsUpdate=true;
   effects.instanceColor.needsUpdate=true;
  }
 }
 function stats(){
  const visible=actors.filter(a=>a.active&&a.model.visible);
  return {...system.stats(),visibleEnemies:visible.filter(a=>a.enemy).length,
   muzzleFlashes:visible.filter(a=>a.muzzle.visible).length,equipped:visible.length,projectiles,impacts};
 }
 return {update,stats};
}
