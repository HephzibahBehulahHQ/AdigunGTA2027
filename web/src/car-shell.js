// Original Adigun vehicle surfaces; no downloaded manufacturer model or texture.
import * as THREE from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const profile=new THREE.Shape();
profile.moveTo(-3.85,.75);profile.quadraticCurveTo(-3.92,1.35,-3.4,1.5);
profile.lineTo(-3.15,1.75);profile.lineTo(-1.7,1.78);profile.lineTo(1.9,1.78);profile.lineTo(3,1.76);profile.lineTo(3.5,1.57);
profile.quadraticCurveTo(3.88,1.45,3.85,.75);profile.lineTo(3.38,.75);
profile.absarc(2.5,.75,.88,0,Math.PI,false);profile.lineTo(1.4,.63);profile.lineTo(-1.4,.63);profile.lineTo(-1.62,.75);
profile.absarc(-2.5,.75,.88,0,Math.PI,false);profile.closePath();
const body=mergeVertices(new THREE.ExtrudeGeometry(profile,{depth:3.6,bevelEnabled:true,bevelSize:.055,bevelThickness:.055,bevelSegments:2,steps:1,curveSegments:10}).translate(0,0,-1.8).rotateY(-Math.PI/2));
// Open the top panel between the front and rear glazing. Keep the sill,
// bonnet, roof, wheel arches and vertical body panels intact.
const cabinBody=body.clone();
const positions=body.attributes.position,indices=body.index.array,faces=[];
for(let i=0;i<indices.length;i+=3){
 const tri=indices.slice(i,i+3);
 const crossesCabin=tri.some(j=>positions.getZ(j)<-1.6)&&tri.some(j=>positions.getZ(j)>1.8);
 if(crossesCabin&&tri.every(j=>positions.getY(j)>1.7))continue;
 faces.push(...tri);
}
cabinBody.setIndex(faces);
const roof=mergeVertices(new RoundedBoxGeometry(2.85,.14,2,2,.055));
function surface(points){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return g;}
const panes=[
 [[-1.6,1.78,-1.55],[1.6,1.78,-1.55],[1.4,2.38,-.55],[-1.4,2.38,-.55]],
 [[1.6,1.78,1.85],[-1.6,1.78,1.85],[-1.4,2.38,1.05],[1.4,2.38,1.05]]
];
for(const side of [-1,1]){
 panes.push([[side*1.6,1.78,-1.5],[side*1.6,1.78,.4],[side*1.4,2.38,.4],[side*1.4,2.38,-.55]]);
 panes.push([[side*1.6,1.78,.53],[side*1.6,1.78,1.85],[side*1.4,2.38,1.05],[side*1.4,2.38,.53]]);
}
const windows=panes.map(surface),unit=new THREE.BoxGeometry(1,1,1),vertical=new THREE.Vector3(0,1,0);
export function addOriginalCarShell(parent,{paint,glass,rubber,chrome,openCabin=false}){
 const bodyMesh=new THREE.Mesh(openCabin?cabinBody:body,paint);bodyMesh.name='adigun-original-shell';parent.add(bodyMesh);
 const top=new THREE.Mesh(roof,paint);top.position.set(0,2.42,.25);parent.add(top);
 glass.side=THREE.DoubleSide;glass.forceSinglePass=true;
 for(const geometry of windows)parent.add(new THREE.Mesh(geometry,glass));
 function bar(a,b,width,depth,material=paint){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start),m=new THREE.Mesh(unit,material);m.position.copy(start).addScaledVector(delta,.5);m.quaternion.setFromUnitVectors(vertical,delta.clone().normalize());m.scale.set(width,delta.length(),depth);parent.add(m);}
 for(const side of [-1,1]){
  bar([side*1.62,1.75,-1.6],[side*1.43,2.4,-.58],.11,.14);
  bar([side*1.62,1.75,1.9],[side*1.43,2.4,1.09],.13,.14);
  bar([side*1.62,1.75,.46],[side*1.43,2.4,.46],.10,.14);
  const mirror=new THREE.Mesh(mergeVertices(new RoundedBoxGeometry(.27,.18,.4,1,.05)),paint);mirror.position.set(side*1.96,1.87,-1.02);parent.add(mirror);
  const handle=new THREE.Mesh(unit,chrome);handle.position.set(side*1.87,1.6,.15);handle.scale.set(.045,.065,.28);parent.add(handle);
  const sill=new THREE.Mesh(unit,rubber);sill.position.set(side*1.78,.68,0);sill.scale.set(.16,.18,2.85);parent.add(sill);
 }
 for(let x=-1.05;x<=1.05;x+=.3)bar([x,.88,-3.94],[x,1.15,-3.94],.035,.035,chrome);
 parent.userData.visualModel='Original Adigun sedan shell';
}
