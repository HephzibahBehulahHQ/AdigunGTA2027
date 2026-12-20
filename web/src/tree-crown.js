import * as T from 'three';

const v=(x,y,z)=>new T.Vector3(x,y,z);
const up=v(0,1,0);

// One opaque vertex-coloured buffer per material. The colour attribute is
// normalized linear RGB so all trees in a cell can share the same two draws.
function surface(){
 const positions=[],normals=[],colors=[],uv=[];
 function vertex(p,n,c,u=0,v=0){
  uv.push(u,v);
  positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);
  colors.push(Math.round(255*c.r),Math.round(255*c.g),Math.round(255*c.b));
 }
 function geometry(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.computeBoundingBox();g.computeBoundingSphere();
  return g;
 }
 return {vertex,geometry};
}

function branches(){
 const bark=surface();
 // Tapered open sections. The ends are buried in the ground, trunk or foliage.
 function limb(a,b,r0,r1,sides){
  const axis=b.clone().sub(a).normalize();
  const u=v(0,0,1).cross(axis).normalize(),w=axis.clone().cross(u);
  const tilt=(r0-r1)/a.distanceTo(b);
  function emit(i,top){
   const angle=i*2*Math.PI/sides;
   const radial=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(w,Math.sin(angle));
   const p=(top?b:a).clone().addScaledVector(radial,top?r1:r0);
   const c=new T.Color(i%2?0x755441:0x544438);
   c.multiplyScalar(.63+.45*Math.min(p.y/1.5,1));
   bark.vertex(p,radial.addScaledVector(axis,tilt).normalize(),c);
  }
  for(let i=0;i<sides;i++){
   emit(i,false);emit(i+1,false);emit(i,true);
   emit(i,true);emit(i+1,false);emit(i+1,true);
  }
 }
 const fork=v(.065,2.38,-.045);
 limb(v(0,0,0),fork,.247,.165,6);
 limb(v(.065,2.31,-.045),v(-.22,5.91,.15),.17,.064,6);
 for(const [x,y,z,start] of [[1.63,4.62,.49,2.15],[-1.28,4.23,1.08,2.43],
  [-1.45,5.36,-.9,2.84],[.58,4.34,-1.48,2.28],[.52,5.2,1.54,3.04]]){
  limb(v(.03,start,0),v(x,y,z),.118,.044,3);
 }
 return bark.geometry();
}

function foliage(){
 const leaf=surface();
 let seed=5943;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 // Seven overlapping sprays. Staggered rings and uneven lower skirts leave
 // distinct forks visible from the street and overlapping tiers seen from above.
 function spray(x,y,z,rx,ry,rz,tone){
  const centre=v(x,y,z),phase=random()*Math.PI*2;
  const tip=v(x+.35*(random()-.5),y+ry,z+.36*(random()-.5));
  const root=v(x*.85,y-ry*.86,z*.85);
  function ring(high){
   return Array.from({length:5},(_,i)=>{
    const angle=phase+(i+(high?.5:0))*Math.PI*.4;
    const spread=.78+random()*.29;
    return v(x+rx*spread*Math.cos(angle),y+ry*((high?.42:-.38)+.48*(random()-.5)),
     z+rz*spread*Math.sin(angle));
   });
  }
  const lower=ring(false),upper=ring(true);
  function triangle(a,b,c){
   const face=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
   if(face.dot(a.clone().sub(centre))<0){[b,c]=[c,b];face.negate();}
   const variation=.83+random()*.25;
   const tangent=b.clone().sub(a).normalize(),bitangent=face.clone().cross(tangent);
   for(const p of [a,b,c]){
    const n=p.clone().sub(centre).normalize().lerp(face,.19).addScaledVector(up,.36).normalize();
    const exposure=T.MathUtils.clamp((p.y-2.66)/5+.19*n.y+.16*(random()-.5),0,1);
    const color=new T.Color(0x1d4638).lerp(new T.Color(tone),exposure);
    color.multiplyScalar(variation*(.77+random()*.39));
    leaf.vertex(p,n,color,p.dot(tangent)/2.8,p.dot(bitangent)/2.8);
   }
  }
  for(let i=0;i<5;i++){
   const j=(i+1)%5;
   triangle(root,lower[i],lower[j]);triangle(lower[i],upper[i],lower[j]);
   triangle(lower[j],upper[i],upper[j]);triangle(tip,upper[i],upper[j]);
  }
 }
 spray(1.18,4.36,.27,1.22,1.34,1.31,0x829947);
 spray(-1.04,4.08,.88,1.37,1.59,1.16,0x748f48);
 spray(-1.16,4.98,-.84,1.25,1.75,1.27,0x668745);
 spray(.49,4.34,-1.08,1.47,1.43,1.18,0x799445);
 spray(.55,5.03,1.23,1.19,1.45,1.22,0x6a9047);
 spray(.62,5.97,-.34,1.48,1.38,1.38,0x739547);
 spray(-.51,6.12,.33,1.45,1.63,1.52,0x88a452);
 return leaf.geometry();
}

export function treeCrown(){
 return {trunk:branches(),crown:foliage()};
}

// Opaque mottling for close views. This is a linear intensity map, leaving the
// canopy's colour and exposure gradients in the vertex attributes.
export function leafTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d',{alpha:false});
 let seed=501;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 ctx.fillStyle='#565e59';ctx.fillRect(0,0,256,256);
 for(let i=0;i<590;i++){
  const x=256*rnd(),y=256*rnd(),phase=rnd()*Math.PI,level=72+95*rnd();
  for(let j=0;j<13;j++){
   const angle=phase+j*2.39,r=3+12*rnd();
   const value=Math.round(level+rnd()*77);
   ctx.fillStyle='rgb('+value+','+value+','+(value-14)+')';
   ctx.beginPath();ctx.ellipse(x+r*Math.cos(angle),y+r*Math.sin(angle),3+rnd()*5,1.3+rnd()*2,angle,0,Math.PI*2);ctx.fill();
  }
 }
 const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;
 return map;
}
