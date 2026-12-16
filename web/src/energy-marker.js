import * as THREE from 'three';
// Original game service marker. Deliberately separate from licensed real-world data.
export function addEnergyMarker(scene,point){
 const g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:0xd4af37,emissive:0x443609});
 const ring=new THREE.Mesh(new THREE.TorusGeometry(4.5,.08,6,40),mat);ring.rotation.x=-Math.PI/2;ring.position.y=.25;g.add(ring);
 const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle='#132434';x.fillRect(0,0,512,128);x.strokeStyle='#d4af37';x.lineWidth=6;x.strokeRect(3,3,506,122);x.fillStyle='#ffe29a';x.textAlign='center';x.font='bold 42px Arial';x.fillText('ADIGUN ENERGY',256,80);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const sign=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:true}));sign.position.set(6,3,0);sign.scale.set(3,.75,1);g.add(sign);const post=new THREE.Mesh(new THREE.BoxGeometry(.12,2.7,.12),mat);post.position.set(6,1.5,0);g.add(post);g.position.set(point[0],0,point[1]);scene.add(g);return g;
}
