import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Close-range cockpit parts are shared across garage changes. Keep the
// normal sedan mesh for exterior views and small distant cars.
export function cabinTrim(dash){
 const rim=new T.Group();
 dash.add(rim);
 const leather=new T.MeshStandardMaterial({color:0x222730,roughness:.71});
 const enamel=new T.MeshStandardMaterial({color:0x0d131b,roughness:.38});
 const satin=new T.MeshStandardMaterial({color:0xa6b2b9,metalness:.45,roughness:.35});
 const gold=new T.MeshStandardMaterial({color:0xf5c65c,roughness:.48});
 const parts=new Map();
 function add(material,geometry,x,y,z,angle=0){
  if(!parts.has(material))parts.set(material,[]);
  geometry.rotateZ(angle);geometry.translate(x,y,z);
  parts.get(material).push(geometry.index?geometry.toNonIndexed():geometry);
 }
 function block(material,x,y,z,w,h,d,r=.003,angle=0){
  add(material,new RoundedBoxGeometry(w,h,d,1,r),x,y,z,angle);
 }
 function finish(parent){
  for(const [material,items] of parts){
   parent.add(new T.Mesh(mergeGeometries(items),material));
   items.forEach(item=>item.dispose());
  }
  parts.clear();
 }
 // Door pads, the top rail below the glass and recessed vent vanes.
 for(const side of [-1,1]){
  block(leather,side*1.52,1.33,-.1,.19,.91,2.95,.06);
  block(satin,side*1.416,1.65,-.1,.019,.016,2.85);
  block(enamel,side*1.416,1.56,-.1,.023,.14,2.85);
 }
 block(leather,0,1.865,-1.23,3.06,.105,.61,.038);
 for(const x of [-1.265,-.335,.54,1.12]){
  block(satin,x,1.795,-.924,.248,.102,.018,.009);
  block(enamel,x,1.795,-.91,.236,.09,.014,.007);
  for(let i=-1;i<=1;i++)block(leather,x,1.795+i*.021,-.897,.22,.009,.012);
  block(satin,x,1.795,-.89,.054,.011,.01);
 }
 finish(dash);
 add(leather,new T.TorusGeometry(.3,.041,12,72),0,0,0);
 add(gold,new T.TorusGeometry(.3,.042,12,6,.067),0,0,0,Math.PI/2-.0335);
 for(const sign of [-1,1]){
  block(leather,sign*.182,-.006,-.008,.19,.071,.047,.012,sign*.07);
  block(satin,sign*.18,-.034,.017,.177,.009,.009,.003,sign*.07);
  block(enamel,sign*.179,.001,.017,.104,.047,.011,.006,sign*.07);
  for(let i=-1;i<=1;i++)block(satin,sign*(.174+i*.024),.003,.024,.012,.003,.003);
  block(leather,sign*.057,-.175,-.012,.045,.211,.041,.01,sign*.28);
  block(satin,sign*.042,-.175,.012,.009,.18,.009,.003,sign*.28);
 }
 block(leather,0,0,.012,.265,.201,.085,.043);
 add(satin,new T.TorusGeometry(.05,.003,6,36),0,0,.056);
 add(enamel,new T.CylinderGeometry(.047,.047,.005,36).rotateX(Math.PI/2),0,0,.056);
 for(const side of [-1,1])block(gold,side*.012,.003,.06,.008,.055,.004,.002,side*.45);
 block(gold,0,-.004,.06,.022,.005,.004);
 finish(rim);
 return wheel=>{
  rim.position.copy(wheel.position);
  rim.rotation.copy(wheel.rotation);
  rim.scale.copy(wheel.scale);
 };
}
