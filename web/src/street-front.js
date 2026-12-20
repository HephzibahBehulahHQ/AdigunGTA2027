import * as T from 'three';
import {drawBrickBay} from './brick-front.js';
import {drawOfficeBay} from './office-front.js';

const utility=new Set(['roof','carport','garages','garage','shed','service','transformer_tower','storage_tank','container']);
const bay=160,storey=208;
export const styles=['brick','stone','glass','warehouse','plain'];
export function frontCounts(){
 return {total:0,brick:0,stone:0,glass:0,warehouse:0,plain:0,atlasWidth:bay*4,atlasHeight:storey*4};
}
function hash(id){
 let seed=2166136261;
 for(const c of String(id))seed=Math.imul(seed^c.charCodeAt(0),16777619);
 return seed>>>0;
}

// A design choice for game surfaces. Building type does not establish real cladding.
export function frontStyle(b,profile){
 if(profile?.profile==='warehouse'||profile?.profile==='glass')return profile.profile;
 if(utility.has(b.type)||b.h-(b.base||0)<2.2)return 'plain';
 if(b.type==='office'||b.type==='commercial')return 'glass';
 if(b.type==='industrial'||b.type==='warehouse')return 'brick';
 const seed=hash(b.id);
 return seed%5<2?'brick':'stone';
}

export function prepareFront(geometry,building,profile){
 const style=frontStyle(building,profile);
 const seed=hash(building.id);
 const uv=geometry.attributes.uv;
 const tint=new T.Color().setRGB(.76+(seed%23)/100,.76+((seed>>>6)%23)/100,.76+((seed>>>12)%23)/100);
 const colors=new Uint8Array(uv.count*3);
 // One quad per source edge. Whole bays avoid slicing windows at exterior corners.
 // Elevated building parts use upper storeys only. Very short edges use a jamb.
 const above=(building.base||0)>1;
 for(let i=0;i<uv.count;i+=6){
  const width=uv.getX(i+1),height=uv.getY(i+2);
  const narrow=width<.55;
  const bays=narrow?.055:Math.max(1,Math.round(width));
  const offset=narrow?0:(seed+i/6)%4;
  const floors=Math.max(1,Math.round(height));
  for(let j=i;j<i+6;j++){
   uv.setXY(j,offset+(uv.getX(j)>0?bays:0),(above?1:0)+(uv.getY(j)>0?floors:0));
   colors[j*3]=Math.round(255*tint.r);
   colors[j*3+1]=Math.round(255*tint.g);
   colors[j*3+2]=Math.round(255*tint.b);
  }
 }
 geometry.setAttribute('color',new T.BufferAttribute(colors,3,true));
 return style;
}

function atlas(style){
 const surface=document.createElement('canvas');
 surface.width=4*bay;surface.height=4*storey;
 const ctx=surface.getContext('2d',{alpha:false});
 const draw=style==='brick'||style==='warehouse'?drawBrickBay:drawOfficeBay;
 for(let row=0;row<4;row++)for(let column=0;column<4;column++){
  ctx.save();ctx.translate(column*bay,(3-row)*storey);
  ctx.beginPath();ctx.rect(0,0,bay,storey);ctx.clip();
  draw(ctx,{row,column,warehouse:style==='warehouse',glass:style==='glass'});
  ctx.restore();
 }
 const pixels=ctx.getImageData(0,0,surface.width,surface.height);
 let seed=hash(style);
 for(let i=0;i<pixels.data.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const grain=(seed>>>28)-7;
  for(let j=i;j<i+3;j++)pixels.data[j]+=grain;
 }
 ctx.putImageData(pixels,0,0);
 const map=new T.CanvasTexture(surface);
 map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4;
 return map;
}

export function streetMaterials(){
 const materials={};
 for(const style of styles){
  const plain=style==='plain';
  const m=new T.MeshStandardMaterial({color:plain?0x85888a:0xffffff,
   map:plain?null:atlas(style),vertexColors:true,roughness:style==='glass'?.35:.85,side:T.DoubleSide});
  // Repeat only floors 1–3. Differentiating unwrapped UVs preserves the correct
  // mip level at row boundaries without multiplying meshes or roof polygons.
  if(!plain)m.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    vec2 grid=vMapUv;
    float row=grid.y<1.0 ? grid.y : 1.0+mod(grid.y-1.0,3.0);
    vec2 atlasUV=vec2(grid.x,row)*0.25;
    diffuseColor*=textureGrad(map,atlasUV,dFdx(grid)*0.25,dFdy(grid)*0.25);
   `);
  };
  materials[style]=m;
 }
 return materials;
}
