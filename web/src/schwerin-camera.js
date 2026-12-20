import {PerspectiveCamera,Vector3} from 'three';
import {hamburg} from './geography.js';
import {STOPS,framed} from './schwerin-mission.js';

// Aim along the longest adjacent segment of the named source road.
export function streetAxis(key){
 const {hubs,nodes,roads}=hamburg(),h=hubs[key];
 const options=roads.filter(r=>r.a===h.node||r.b===h.node).map(r=>{
  const [x,z]=nodes[r.a===h.node?r.b:r.a];
  const dx=x-h.point[0],dz=z-h.point[1];
  return {priority:(r.name===h.name?1e6:0)+Math.hypot(dx,dz),yaw:Math.atan2(dx,-dz)};
 });
 return options.sort((a,b)=>b.priority-a.priority)[0].yaw;
}
export function photoLens(world){
 const canvas=world.renderer.domElement,lens=new PerspectiveCamera(65,1,.15,1000);
 let angle=0,active=false,locked=false;
 function render(s){
  const scene=world.scene,hidden=[];
  for(const node of scene.children){
   if(node.visible&&(node.userData.character?.role==='Isaac'||node.geometry?.type==='OctahedronGeometry'||node.geometry?.type==='TorusGeometry')){
    hidden.push(node);node.visible=false;
   }
  }
  lens.aspect=canvas.width/canvas.height;lens.updateProjectionMatrix();
  const yaw=streetAxis(STOPS[s.expedition.stage]);
  lens.position.set(s.x,1.86,s.z);
  lens.rotation.set(0,-yaw-angle,0);
  try{world.renderer.render(scene,lens);}finally{for(const node of hidden)node.visible=true;}
  const centre=new Vector3(s.x+Math.sin(yaw)*30,1.86,s.z-Math.cos(yaw)*30).project(lens);
  document.getElementById('target').style.left=Math.min(96,Math.max(4,(centre.x+1)*50))+'%';
  document.getElementById('finder').classList.toggle('aligned',framed(angle));
 }
 return {
  open(s){angle=s.expedition.stage===1?-.22:.22;active=true;locked=false;document.body.classList.add('aiming');render(s);},
  close(){active=false;document.body.classList.remove('aiming');},
  get active(){return active;},get angle(){return angle;},
  update(s,keys,dt){
   const direction=Number(!!keys.right)-Number(!!keys.left);
   // Latch the viewfinder at centre until the steering control is released.
   if(!direction)locked=false;
   if(!locked){
    const next=Math.min(.33,Math.max(-.33,angle+dt*.32*direction));
    if(angle*next<=0&&angle!==0){angle=0;locked=true;}
    else angle=next;
   }
   render(s);
  },
  capture(s){
   if(!active||!framed(angle))return null;
   render(s);
   const preview=document.createElement('canvas'),scale=Math.min(1,768/Math.max(canvas.width,canvas.height));
   preview.width=Math.round(canvas.width*scale);preview.height=Math.round(canvas.height*scale);
   preview.getContext('2d').drawImage(canvas,0,0,preview.width,preview.height);
   const data=preview.toDataURL('image/jpeg',.84);
   return data.startsWith('data:image/jpeg;base64,')?data:null;
  }
 };
}
