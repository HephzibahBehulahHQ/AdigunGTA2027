import * as THREE from 'three';

// Periodic value noise. Both ends interpolate into the same lattice, including
// the last row/column sampled by bilinear filtering on a repeated texture.
function field(size,cells,random){
 const lattice=Float32Array.from({length:cells*cells},()=>random()*2-1);
 const result=new Float32Array(size*size);
 for(let y=0;y<size;y++){
  const v=y*cells/size,j=Math.floor(v),t=v-j,dy=t*t*(3-2*t);
  const a=j*cells,b=((j+1)%cells)*cells;
  for(let x=0;x<size;x++){
   const u=x*cells/size,i=Math.floor(u),s=u-i,dx=s*s*(3-2*s);
   const next=(i+1)%cells;
   const top=lattice[a+i]*(1-dx)+lattice[a+next]*dx;
   const bottom=lattice[b+i]*(1-dx)+lattice[b+next]*dx;
   result[y*size+x]=top+(bottom-top)*dy;
  }
 }
 return result;
}

function surface(name,size,metres,rgb,roughness,variation){
 const pixels=new Uint8ClampedArray(size*size*4);
 for(let i=0;i<size*size;i++){
  const shade=variation(i,i%size,Math.floor(i/size));
  pixels[i*4]=rgb[0]+shade;
  pixels[i*4+1]=rgb[1]+shade;
  pixels[i*4+2]=rgb[2]+shade;
  pixels[i*4+3]=255;
 }
 const map=new THREE.DataTexture(new Uint8Array(pixels.buffer),size,size);
 map.name=name;
 map.colorSpace=THREE.SRGBColorSpace;
 map.wrapS=map.wrapT=THREE.RepeatWrapping;
 map.repeat.setScalar(1/metres);
 map.generateMipmaps=true;
 map.magFilter=THREE.LinearFilter;
 map.minFilter=THREE.LinearMipmapLinearFilter;
 map.anisotropy=4;
 map.needsUpdate=true;
 return new THREE.MeshStandardMaterial({map,roughness});
}

function asphalt(random){
 const size=512;
 const grime=field(size,6,random),wear=field(size,21,random),grit=field(size,95,random);
 // World-space mapping has no lane direction. Short, softly feathered arcs
 // suggest tread abrasion without drawing continuous tracks across junctions.
 const rubber=new Float32Array(size*size);
 for(let n=0;n<32;n++){
  const cx=random()*size,cy=random()*size,angle=random()*Math.PI;
  const dx=Math.cos(angle),dy=Math.sin(angle),bend=(random()-.5)*.006;
  const length=23+random()*54,width=5+random()*5;
  for(let z=-80;z<=80;z++)for(let x=-80;x<=80;x++){
   const along=x*dx+z*dy;
   if(Math.abs(along)>=length)continue;
   const across=(z*dx-x*dy+bend*along*along)/width;
   if(Math.abs(across)>=1)continue;
   const i=((Math.floor(cy+z)+size)%size)*size+(Math.floor(cx+x)+size)%size;
   rubber[i]+=7*(1-across*across)*(1-(along/length)**2);
  }
 }
 return surface('Weathered asphalt',size,8,[54,63,69],.93,i=>{
  const chip=random();
  const aggregate=(random()+random()-1)*19+(chip<.022?17:chip>.97?-13:0);
  return aggregate+grime[i]*5+wear[i]*4+grit[i]*6-rubber[i];
 });
}

function pavement(random){
 const size=256;
 const stains=field(size,8,random),chips=field(size,72,random);
 const slabs=Float32Array.from({length:24},()=>random()*16-8);
 return surface('Staggered cut stone',size,2.4,[161,160,149],.96,(i,x,y)=>{
  // Six courses of 600 × 400 mm slabs, offset by half a stone.
  const row=Math.floor(y*6/size),u=(x+(row%2)*32)%size;
  const v=y-row*size/6;
  const edge=Math.min(u%64,64-u%64,v,size/6-v)+chips[i]*.55;
  const joint=edge<.85?-49:edge<2?(u%64<2.5||v<2.5?13:-16):0;
  return 3+slabs[row*4+Math.floor(u/64)]+joint+stains[i]*6+chips[i]*5+(random()-.5)*15;
 });
}

function paint(random){
 const size=128;
 const wear=field(size,14,random),pores=field(size,51,random);
 return surface('Worn ivory paint',size,1,[225,224,207],.83,i=>{
  const exposed=wear[i]*.46+pores[i]*.36+random()*.32;
  return 4+wear[i]*7+(random()-.5)*15-Math.max(0,exposed-.54)*290;
 });
}

export function createRoadSurfaces(){
 let seed=2027;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 return {roadMat:asphalt(random),sideMat:pavement(random),white:paint(random)};
}
