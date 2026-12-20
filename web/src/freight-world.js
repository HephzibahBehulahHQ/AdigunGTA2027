import * as T from 'three';
import {createCharacterSystem} from './characters.js';
import {createTruck} from './freight-truck.js';
import {createAircraft,createChute} from './freight-aircraft.js';
import {addAirfield} from './freight-airfield.js';

export function freightWorld(canvas,onError){
 const renderer=new T.WebGLRenderer({canvas,antialias:true});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,5000);
 const airfield=addAirfield(scene),aircraft=createAircraft(),chute=createChute();
 const people=createCharacterSystem(()=>new T.Group(),onError);
 const driver=people.create(0xe98e35,'Isaac'),actor=people.create(0xe98e35,'Isaac');
 const truck=createTruck(driver);
 scene.add(aircraft.group,truck.group,chute.group,actor);
 let quality=1,slow=0,fast=0;
 function resize(){
  camera.aspect=innerWidth/innerHeight;
  camera.fov=camera.aspect<.8?72:54;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(1.5,devicePixelRatio)*quality);
  renderer.setSize(innerWidth,innerHeight,false);
 }
 resize();addEventListener('resize',resize);
 function render(s,dt,moving){
  slow=dt>.065?slow+1:0;fast=dt<.023?fast+1:0;
  if(slow>=5&&quality>.5){quality-=.25;slow=0;resize();}
  if(fast>=130&&quality<1){quality+=.25;fast=0;resize();}
  const {car:c,plane:p,player:a,stage}=s;
  const boarding=stage==='board',drive=stage==='drive';
  const airborne=stage==='fall'||stage==='chute';
  aircraft.group.visible=!drive&&c.z-p.z<490;
  aircraft.update(s,dt);chute.update(s,dt);airfield(s,dt);
  truck.group.position.set(c.x,c.y,c.z);
  truck.group.rotation.set(stage==='roll'?-Math.atan(.23)*T.MathUtils.clamp((s.rollDistance-2)/5,0,1):0,c.heading,airborne?-c.vx*.008:0,'YXZ');
  truck.update(s,dt);
  actor.visible=boarding;driver.visible=!boarding;
  actor.position.set(a.x,a.y,a.z);
  if(moving)actor.rotation.y=Math.atan2(-moving.x,-moving.z);
  people.animate(actor,{near:boarding,dt,speed:moving?3.4:0});
  people.animate(driver,{near:!boarding,dt,mode:'drive'});
  const portrait=camera.aspect<.8;
  if(boarding){
   camera.position.set(-2.2,184.1,p.z+5.25);
   camera.lookAt(portrait?-1.5:-.6,180.8,p.z-.6);
  }else if(drive){
   camera.position.set(c.x+Math.sin(c.heading)*8,3.2,c.z+Math.cos(c.heading)*8);
   camera.lookAt(c.x-Math.sin(c.heading)*4,1,c.z-Math.cos(c.heading)*4);
  }else if(airborne){
   const extend=portrait?1.35:1;
   camera.position.set(c.x+4*extend,c.y+15*extend,c.z+17*extend);
   camera.lookAt(c.x,c.y+4,c.z-3);
  }else{
   // Start wide to establish the aircraft, then track the opening cargo ramp.
   const spread=(portrait?2.45:1.55)-p.ramp*(portrait?1.08:.58);
   camera.position.set((13-7*p.ramp)*spread,p.y+7-3*p.ramp,p.z+24*spread);
   camera.lookAt(0,p.y+2,p.z+3+s.rollDistance*.65);
  }
  renderer.render(scene,camera);
 }
 return {render,stats:()=>({...people.stats(),quality})};
}
