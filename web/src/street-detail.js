import * as THREE from 'three';
import {roadInfo,hamburg} from './geography.js';
const box=new THREE.BoxGeometry(1,1,1);
function transformed(geometry,x,y,z,sx,sy,sz){const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion(),new THREE.Vector3(sx,sy,sz));return geometry.clone().applyMatrix4(m);}
// Templates are shared/instanced by 180m cells so thousands of source positions do not create thousands of draw calls.
export function streetTemplates(){
 const trunk=transformed(new THREE.CylinderGeometry(.16,.22,2.8,6),0,1.4,0,1,1,1),crown=transformed(new THREE.IcosahedronGeometry(1,0),0,4.7,0,2.4,3,2.4);
 const pole=transformed(new THREE.CylinderGeometry(.06,.11,7,6),0,3.5,0,1,1,1),head=transformed(box,.55,7,0,1.2,.18,.35),lens=transformed(box,.8,6.87,0,.6,.05,.22);
 const seat=transformed(box,0,.55,0,1.8,.12,.55),back=transformed(box,0,.85,.25,1.8,.65,.1),leg1=transformed(box,-.65,.25,0,.12,.5,.5),leg2=transformed(box,.65,.25,0,.12,.5,.5);
 return {tree:[['trunk',trunk],['leaf',crown]],lamp:[['metal',pole],['metal',head],['light',lens]],bench:[['wood',seat],['wood',back],['metal',leg1],['metal',leg2]]};
}
export function featurePlacement(feature){const info=roadInfo({x:feature.p[0],z:feature.p[1]}),edge=info.edge;return {x:feature.p[0],z:feature.p[1],angle:edge?Math.atan2(hamburg().nodes[edge.b][0]-hamburg().nodes[edge.a][0],hamburg().nodes[edge.b][1]-hamburg().nodes[edge.a][1]):0,scale:feature.kind==='tree'?.8+(Number(feature.id)%41)/100:1,roadDistance:info.distance,roadWidth:edge?.width||6};}
