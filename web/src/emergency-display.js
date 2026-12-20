import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Original reflective fleet livery. A single shared decal sheet carries the
// local vehicle identification and the high-visibility side and rear stripes.
function panels(){
 // Build the reflective transfer from the same pixels in headless and browser worlds.
 const pixels=new Uint8Array(512*256*4);
 const glyphs=[
  [30,17,17,30,16,16,16],[14,17,17,17,17,17,14],[16,16,16,16,16,16,31],
  [14,4,4,4,4,4,14],[31,1,2,4,8,16,31],[31,16,16,30,16,16,31],[14,4,4,4,4,4,14]
 ];
 const yellow=[231,250,88,255],blue=[9,77,168,255],white=[249,255,255,255];
 for(let y=0;y<256;y++)for(let x=0;x<512;x++){
  const col=Math.floor((x-30)/11),row=Math.floor((y-20)/13);
  const mark=col>=0&&row>=0&&row<7&&glyphs[Math.floor(col/6)]?.[row]&(16>>(col%6));
  const stripe=y<128?y<14||y>=110:(x+58-41*(1-Math.abs(y-192)/64))%58<31;
  pixels.set(mark?white:stripe?yellow:blue,4*((255-y)*512+x));
 }
 const texture=new T.DataTexture(pixels,512,256);
 texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=true;
 texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
 texture.needsUpdate=true;
 texture.anisotropy=4;
 const geometry=[];
 function plate(x,y,z,w,h,rx,ry,stripes=false){
  const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setY(i,(stripes?.012:.512)+uv.getY(i)*.476);
  g.rotateX(rx).rotateY(ry).translate(x,y,z);geometry.push(g);
 }
 for(const s of [-1,1]){
  plate(s*1.862,1.235,0,3.012,.806,0,s*Math.PI/2);
  // A slim stripe continues over the wheel openings without covering the tyres.
  for(const end of [-1,1])plate(s*1.862,1.687,end*2.345,1.667,.117,0,s*Math.PI/2,true);
 }
 // Include the shell bevel and follow the shallow slopes on the bonnet and boot.
 plate(0,1.838,-2.401,3.089,.946,-Math.PI/2+.021,Math.PI);
 plate(0,1.135,3.911,1.997,.564,0,0);
 plate(0,1.838,2.447,3.164,.82,-Math.PI/2+.018,0,true);
 const material=new T.MeshStandardMaterial({map:texture,roughness:.48,
  emissiveMap:texture,emissive:0xffffff,emissiveIntensity:.3});
 return new T.Mesh(mergeGeometries(geometry),material);
}

function bloom(){
 const size=64,bytes=new Uint8Array(size*size*4);
 for(let i=0;i<size*size;i++){
  const x=((i%size)-31.5)/32,y=(Math.floor(i/size)-31.5)/32,r=x*x+y*y;
  bytes.set([255,255,255,Math.round(255*Math.exp(-5*r)*Math.max(0,1-r))],4*i);
 }
 const tex=new T.DataTexture(bytes,size,size);
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;return tex;
}

let decal,halo;
const lens=new T.BoxGeometry(1.057,.248,.591);
const bulb=new T.BufferGeometry();
bulb.setAttribute('position',new T.Float32BufferAttribute([0,.117,0],3));
const dim=new T.Color(0x074cc6),bright=new T.Color(0x68eaff);
export function fitEmergencyLights(car){
 decal??=panels();halo??=bloom();
 car.add(decal.clone());
 const lights=[-1,1].map(side=>{
  const light=new T.Mesh(lens,new T.MeshBasicMaterial({color:0x1488ff,toneMapped:false}));
  light.position.set(side*.689,2.826,.22);
  const glow=new T.Points(bulb,new T.PointsMaterial({size:4.15,map:halo,color:0x087cff,
   blending:T.AdditiveBlending,transparent:true,opacity:.75,depthWrite:false,toneMapped:false}));

  light.add(glow);car.add(light);
  return {light,glow};
 });
 car.userData.lightbar=lights;
 // The tower scene addresses the two halves by their historical property names.
 car.userData.red=lights[0].light;car.userData.blue=lights[1].light;
}

export function createEmergencyDisplay(){
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 let phase=0,count=0,left=0,right=0;
 function update(cars,dt){
  count=0;
  for(const car of cars)if(car.visible)count++;
  if(!count){phase=left=right=0;return;}
  if(!reduced?.matches)phase=(phase+Math.max(0,dt)/1.4)%1;
  // Slow complementary fades keep the combined output approximately constant.
  const wave=reduced?.matches?0:Math.cos(2*Math.PI*phase);
  left=.59+.41*wave;right=.59-.41*wave;
  for(const car of cars){
   if(!car.visible)continue;
   car.userData.lightbar.forEach(({light,glow},i)=>{
    const value=i?right:left;
    light.material.color.lerpColors(dim,bright,value*value);
    glow.material.opacity=value;
   });
  }
 }
 function stats(){return {visible:count>0,count,phase,left,right,steady:!!reduced?.matches};}
 return {update,stats};
}
