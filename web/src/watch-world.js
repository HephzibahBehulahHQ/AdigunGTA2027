import * as T from 'three';
import {addHouse} from './watch-house.js';
import {createActors} from './watch-actors.js';
import {LOCKER,CORE} from './watch-game.js';

export function watchWorld(canvas,onError){
 const renderer=new T.WebGLRenderer({canvas,antialias:true});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,180);
 const house=addHouse(scene),actors=createActors(scene,onError);
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-1);
 const marker=new T.Vector3(),focus=new T.Vector3();
 let quality=1,slow=0,fast=0;
 function resize(){
  const ratio=innerWidth/innerHeight;
  const h=Math.max(22,Math.min(31,29/ratio));
  camera.left=-h*ratio/2;camera.right=-camera.left;
  camera.top=h/2;camera.bottom=-h/2;
  camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.5,devicePixelRatio)*quality);
  renderer.setSize(innerWidth,innerHeight,false);
 }
 resize();addEventListener('resize',resize);
 function aim(x,y){
  ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
  const target=ray.ray.intersectPlane(plane,new T.Vector3());
  return target&&{x:target.x,z:target.z};
 }
 function pin(id,p,visible){
  const node=document.getElementById(id);
  marker.set(p.x,1.35,p.z).project(camera);
  node.hidden=!visible;
  const icon=id==='core'?'♜':'▣';
  const label=marker.x<-.92?'← '+icon:marker.x>.92?icon+' →':icon;
  if(node.textContent!==label)node.textContent=label;
  node.style.left=T.MathUtils.clamp((marker.x+1)*50,8,92)+'%';
  node.style.top=(1-marker.y)*50+'%';
 }
 function render(s,dt){
  slow=dt>.065?slow+1:0;fast=dt<.023?fast+1:0;
  if(slow>=5&&quality>.5){quality-=.25;slow=0;resize();}
  if(fast>=130&&quality<1){quality+=.25;fast=0;resize();}
  const offset=Math.max(0,12-camera.right);
  focus.set(T.MathUtils.clamp(s.player.x,-offset,offset),0,0);
  camera.position.set(focus.x+3,28,16);
  camera.lookAt(focus);camera.updateMatrixWorld();
  house(s,dt);actors.update(s,dt);
  pin('locker',LOCKER,s.supplies>0);pin('core',CORE,true);
  // Portrait framing can hide both side doors. Keep off-screen threats visible.
  let west=0,east=0;
  for(const enemy of s.enemies){
   marker.set(enemy.x,1,enemy.z).project(camera);
   if(marker.x<-.96)west++;
   if(marker.x>.96)east++;
  }
  for(const [side,count] of [['west',west],['east',east]]){
   const el=document.getElementById(side);
   el.hidden=!count;
   const value=side==='west'?'◀ '+count:count+' ▶';
   if(count&&el.textContent!==value)el.textContent=value;
  }
  renderer.render(scene,camera);
 }
 return {render,aim,stats:()=>({...actors.stats(),quality})};
}
