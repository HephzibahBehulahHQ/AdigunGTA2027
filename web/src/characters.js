import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {publicAsset} from './public-assets.js';
const libraryPromises={};
const files=['adigun-man','behulah-woman'];
function loadLibrary(compact){const key=compact?'mobile':'desktop';return libraryPromises[key]||=Promise.all(files.map(name=>new GLTFLoader().loadAsync(publicAsset(`./characters/${name}${compact?'-mobile':''}.glb`))));}
export const characterDownloadMessage=lang=>({en:'Character download failed. Reload to try again.',de:'Figuren konnten nicht geladen werden. Lade die Seite erneut.',yo:'A kò lè gba àwọn ẹni inú eré wọlé. Tún ojú ìwé ṣí.',pcm:'Character download no work. Reload make you try again.'}[lang]||'Character download failed. Reload to try again.');
export const detailedPedestrians=(people,at,limit=8)=>new Set(people.map((p,i)=>({i,d:(p.x-at.x)**2+(p.z-at.z)**2})).filter(p=>p.d<35**2).sort((a,b)=>a.d-b.d||a.i-b.i).slice(0,limit).map(p=>p.i));
export function createCharacterSystem(lowHuman,onError=()=>{}){
 const compact=globalThis.matchMedia?.('(pointer:coarse)').matches||false,materialCache=new Map();let library,status='loading',failed=false,allocated=0,active=0;const actors=[],pools=[[],[]];
 loadLibrary(compact).then(value=>{library=value;status='ready';}).catch(()=>{status='failed';if(!failed){failed=true;onError();}});
 function rig(sex){const reused=pools[sex].pop();if(reused)return reused;const source=library[sex],root=clone(source.scene),mixer=new THREE.AnimationMixer(root),actions=Object.fromEntries(source.animations.map(c=>[c.name,mixer.clipAction(c)]));let shirt;
  root.traverse(o=>{if(o.isMesh){o.frustumCulled=false;if(compact){const original=o.material;if(!materialCache.has(original)){const m=new THREE.MeshLambertMaterial({color:original.color,map:original.map,alphaTest:original.alphaTest,transparent:original.transparent,side:original.side});m.name=original.name;materialCache.set(original,m);}o.material=materialCache.get(original);}if(o.material.name==='Adigun_Shirt'){o.material=o.material.clone();shirt=o.material;} }});root.rotation.y=Math.PI;allocated++;return {root,mixer,actions,shirt,current:null,mode:'idle'};
 }
 function release(a){if(!a.rig)return;a.group.remove(a.rig.root);a.rig.mixer.stopAllAction();a.rig.current=null;pools[a.sex].push(a.rig);a.rig=null;active--;}
 function create(color,role='',sex=0){const group=new THREE.Group(),low=lowHuman(color,role),a={group,low,color,sex,rig:null,role};group.add(low);group.userData.character=a;actors.push(a);return group;}
 function animate(group,{near=false,dt=0,speed=0,phase=0,mode='idle',steering=false}={}){const a=group.userData.character;if(!a)return;
  if(!near||status!=='ready'){release(a);a.low.visible=true;const limbs=a.low.userData.limbs||[];limbs.forEach((v,i)=>v.rotation.x=speed>0?Math.sin(phase)*(i===0||i===3?1:-1)*.5:0);return;}
  if(!a.rig){a.rig=rig(a.sex);a.group.add(a.rig.root);a.rig.shirt?.color.set(a.color);active++;}a.low.visible=false;
  const r=a.rig,name=speed>.1?(speed>3?'Jog_Fwd_Loop':'Walk_Loop'):mode==='talk'?'Idle_Talking_Loop':mode==='interact'?'Interact':'Idle_Loop',action=r.actions[name];
  if(r.current!==action){const previous=r.current;if(previous)previous.fadeOut(.18);action.reset().setEffectiveTimeScale(1).setEffectiveWeight(1);if(previous)action.fadeIn(.18);action.play();action.setLoop(name==='Interact'?THREE.LoopOnce:THREE.LoopRepeat,Infinity);action.clampWhenFinished=name==='Interact';r.current=action;r.mode=name;if(dt===0)r.mixer.update(0);}
  r.mode=name;action.timeScale=speed>.1?Math.max(.6,Math.min(1.7,speed/(speed>3?4:1.3))):1;r.mixer.update(Math.max(0,Math.min(.2,dt)));
  if(mode==='drive'){
   // Start from the authored idle clip each frame: offsets must never accumulate.
   function aim(name,childName,target){
    const bone=r.root.getObjectByName(name),child=r.root.getObjectByName(childName);if(!bone||!child)return;
    group.updateMatrixWorld(true);
    const position=bone.getWorldPosition(new THREE.Vector3()),point=group.localToWorld(new THREE.Vector3(...target));
    const parentRotation=bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
    const direction=point.sub(position).normalize().applyQuaternion(parentRotation);
    bone.quaternion.setFromUnitVectors(child.position.clone().normalize(),direction);
    bone.updateMatrixWorld(true);
   }
   for(const side of ['l','r']){
    const sign=side==='l'?-1:1;
    aim('thigh_'+side,'calf_'+side,[sign*.13,.86,-.4]);
    aim('calf_'+side,'foot_'+side,[sign*.13,.43,-.44]);
    if(steering)continue;
    aim('upperarm_'+side,'lowerarm_'+side,[sign*.28,1.08,-.24]);
    aim('lowerarm_'+side,'hand_'+side,[sign*.17,1.3,-.56]);
   }
   r.mode='seated-driver';
  }
 }
 return {create,animate,stats(){return {state:status,active,allocated,playerName:'Isaac',detailedPedestrianLimit:compact?2:8,models:files.map(name=>name+(compact?'-mobile':'')),materialMode:compact?'compact diffuse':'standard PBR',actors:actors.filter(a=>a.rig).map(a=>({role:a.role||'pedestrian',sex:a.sex,clip:a.rig.mode,time:a.rig.mixer.time,visible:a.group.visible,position:a.group.position.toArray(),scale:a.group.scale.x,head:a.rig.root.getObjectByName('Head')?.quaternion.toArray()}))};}};
}
