import * as T from 'three';
import { LAND, HANGAR, ZONE, OBSTACLES } from './freight-game.js';

const {minX,maxX,minZ,maxZ}=LAND;
const width=maxX-minX,length=maxZ-minZ,midZ=(minZ+maxZ)/2;
const sun=new T.Vector3(-.72,.8,-.52).normalize();

// Bake all the pavement markings together so the view from the plane can mipmap
// down to the actual pixel footprint without stripes flickering against asphalt.
function apron(){
 const canvas=document.createElement('canvas'),scale=10;
 canvas.width=width*scale;canvas.height=length*scale;
 const ctx=canvas.getContext('2d',{alpha:false});
 ctx.scale(scale,scale);ctx.translate(-minX,-minZ);
 const white='#f6f1dc',yellow='#ffbd24',orange='#fa6421',ink='#242f36';
 function paint(x,z,w,d,color){
  ctx.fillStyle=color;ctx.fillRect(x-w/2,z-d/2,w,d);
 }
 function stripe(x,z,r,w,color,dash=[]){
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.setLineDash(dash);
  ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
 }
 let seed=1209;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 paint(0,midZ,width,length,'#444a4a');
 for(let i=minX;i<maxX;i+=5)for(let j=minZ;j<maxZ;j+=5){
  const c=Math.floor(123+random()*13);
  paint(i+2.5,j+2.5,4.9,4.9,'rgb('+c+','+(c+4)+','+(c+4)+')');
 }
 // Two outboard runway strips. Threshold numbers follow the local -Z axis.
 for(const side of [-1,1]){
  const x=side*76;
  paint(x,midZ,34,length-6,'#424e55');
  for(const s of [-1,1]){
   paint(x+s*15,midZ,.48,length-8,white);
   paint(x+s*16,midZ,.25,length-8,yellow);
  }
  for(let z=minZ+53;z<maxZ-45;z+=12)paint(x,z,.55,6,white);
  for(const s of [-1,1]){
   ctx.save();ctx.translate(x,s===1?maxZ-6:minZ+6);
   if(s===-1)ctx.rotate(Math.PI);
   paint(0,0,30,1,white);
   for(let i=0;i<8;i++)paint((i-3.5)*3.3,-10,1.8,14,white);
   for(const a of [-1,1]){
    paint(a*9,-45,3.8,11,white);
    for(let i=0;i<32;i++)paint(a*(2+random()*3),-50-random()*28,.3,random()*24,'#131d2214');
   }
   ctx.fillStyle=white;ctx.textAlign='center';ctx.font='bold 14px sans-serif';
   ctx.fillText(s===1?'36':'18',0,-22);ctx.restore();
  }
  paint(side*54,midZ,.3,length-4,yellow);
  paint(side*98,midZ,.5,length-4,white);
  paint(0,midZ+side*(length/2-2),195,.5,white);
 }
 const {x,z,radius:r}=ZONE;
 stripe(x,z,r/2,r,ink);
 stripe(x,z,r-1.6,3.2,orange);
 stripe(x,z,r-.4,.8,white);
 stripe(x,z,r-5,1.8,white,[Math.PI*(r-5)/16,Math.PI*(r-5)/16]);
 stripe(x,z,r-9,.3,'#9bafb4');
 stripe(x,z,12,2,white);
 stripe(x,z,6,12,orange);
 for(let i=0;i<4;i++){
  ctx.save();ctx.translate(x,z);ctx.rotate(i*Math.PI/2);
  paint(0,18,1.4,6,white);paint(0,24,3,4,orange);ctx.restore();
 }
 for(const s of [-1,1]){
  paint(s*6,-71,.42,72,yellow);paint(s*6.7,-71,.18,72,yellow);
  paint(s*2.7,-77,.8,80,'#28333833');
 }
 for(let z=-42;z>-105;z-=12){
  ctx.fillStyle=yellow;ctx.beginPath();
  ctx.moveTo(-3,z+2);ctx.lineTo(0,z-1);ctx.lineTo(3,z+2);
  ctx.lineTo(3,z);ctx.lineTo(0,z-3);ctx.lineTo(-3,z);ctx.fill();
 }
 for(const b of OBSTACLES){
  const w=b.hx*2,d=b.hz*2;
  paint(b.x,b.z,w+2,d+2,ink);
  for(let j=0;j<20;j++)paint(b.x+j*.045*b.height,b.z+j*.0325*b.height,w,d,'#0816220b');
  for(let i=-b.hx;i<b.hx;i+=2)for(const s of [-1,1])paint(b.x+i+.5,b.z+s*(b.hz+.5),1,1,yellow);
 }
 paint(6,HANGAR.z+5,91,36,'#101c294f');
 const {x:hx,z:hz,radius:hr}=HANGAR;
 stripe(hx,hz,hr/2,hr,'#096d68');stripe(hx,hz,hr-.32,.64,'#64ffe2');
 stripe(hx,hz,hr+.3,.3,ink);
 for(const s of [-1,1])paint(hx+s*1.1,hz,1.35,4.6,white);
 const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),data=pixels.data;
 for(let i=0;i<data.length;i+=4){
  const noise=26*(random()-.5);data[i]+=noise;data[i+1]+=noise;data[i+2]+=noise;
 }
 ctx.putImageData(pixels,0,0);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return tex;
}

// A single, periodic noise sampler is shared between high clouds and wind waves.
function atmosphere(scene){
 const samples=new Uint8Array(256*256);
 let seed=27183;
 for(let i=0;i<samples.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;samples[i]=seed>>>24;
 }
 const noise=new T.DataTexture(samples,256,256,T.RedFormat);
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.magFilter=T.LinearFilter;
 noise.generateMipmaps=true;noise.minFilter=T.LinearMipmapLinearFilter;noise.needsUpdate=true;
 const uniforms={field:{value:noise},t:{value:0},sun:{value:sun},
  shore:{value:new T.Vector3(width/2,length/2,midZ)}};
 const prelude=`
  varying vec3 p;
  uniform sampler2D field;
  uniform float t;
  uniform vec3 sun, shore;
  float n(vec2 uv){return texture2D(field,uv).r;}
  vec3 horizon=vec3(.69,.81,.86);
  vec3 sky(vec3 d){
   float glow=max(dot(d,sun),0.);
   return mix(horizon,vec3(.042,.23,.51),sqrt(clamp(d.y*1.48,0.,1.)))
    + vec3(1.,.79,.45)*(.23*pow(glow,12.)+1.6*pow(glow,220.)+5.*smoothstep(.9998,.99992,glow));
  }
 `;
 const finish=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
 const dome=new T.Mesh(new T.SphereGeometry(1,32,16),new T.ShaderMaterial({
  uniforms,depthWrite:false,side:T.BackSide,
  vertexShader:`varying vec3 p;void main(){
   p=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*p,1.)).xyww;
  }`,
  fragmentShader:prelude+`
   void main(){
    vec3 d=normalize(p);vec3 c=sky(d);
    vec2 uv=d.xz*.014/max(.025,d.y)+vec2(.00016*t,0.);
    float f=.5*n(uv)+.28*n(uv*2.1)+.15*n(uv*4.4)+.07*n(uv*9.);
    float cloud=smoothstep(.5,.71,f)*smoothstep(.02,.17,d.y);
    gl_FragColor=vec4(mix(c,mix(vec3(1.,.97,.91),vec3(.55,.65,.75),smoothstep(.65,.92,f)),cloud),1.);
  `+finish
 }));
 dome.frustumCulled=false;dome.renderOrder=10;scene.add(dome);
 const water=new T.Mesh(new T.PlaneGeometry(12000,12000),new T.ShaderMaterial({
  uniforms,
  vertexShader:`varying vec3 p;void main(){
   p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,
  fragmentShader:prelude+`
   void main(){
    vec3 d=normalize(p-cameraPosition);float dist=length(p-cameraPosition);
    vec2 q=abs(p.xz-vec2(0.,shore.z))-shore.xy;
    float beach=length(max(q,0.));
    vec2 uv=p.xz*vec2(.0018,.0042);
    float a=n(uv+vec2(.0008,.0018)*t);
    float b=n(uv.yx*2.5-vec2(.0015,.0029)*t);
    float f=n(uv*.12-vec2(0.,t*.0004));
    vec3 normal=normalize(vec3(a-.5,4.,b-.5));
    vec3 r=reflect(d,normal);
    float spec=pow(max(0.,dot(r,sun)),220.);
    vec3 deep=mix(vec3(.006,.078,.145),vec3(.018,.28,.32),f*.42+.5*exp(-beach*.026));
    vec3 c=mix(deep,sky(r),.045+.68*pow(1.-clamp(-dot(d,normal),0.,1.),5.));
    c+=vec3(1.,.87,.67)*spec*1.9;
    c+=smoothstep(.7,.82,.6*a+.4*b)*.36;
    c=mix(c,vec3(.8,.95,1.),smoothstep(.45,.94,a+.27*b)*exp(-beach*.38));
    gl_FragColor=vec4(mix(c,horizon,smoothstep(350.,4200.,dist)*.96),1.);
  `+finish
 }));
 water.rotation.x=-Math.PI/2;water.position.y=-1.15;scene.add(water);
 return uniforms.t;
}

export function addAirfield(scene){
 scene.fog=new T.Fog(0xd8e8ed,580,4200);
 const key=new T.DirectionalLight(0xffebcc,2.1);
 key.position.copy(sun).multiplyScalar(300);
 scene.add(key,new T.HemisphereLight(0xe4f6ff,0xa7babf,1.8));
 const clock=atmosphere(scene);
 const surface=new T.Mesh(new T.PlaneGeometry(width,length),
  new T.MeshStandardMaterial({map:apron(),roughness:.95}));
 surface.rotation.x=-Math.PI/2;surface.position.z=midZ;scene.add(surface);

 // Static steelwork, quay, beacon lenses and container ribs use two draw calls.
 const steel=[],lights=[],dummy=new T.Object3D();
 const charcoal=0x20323d,white=0xe6e8df,paint=0xf08b22;
 function box(x,y,z,w,h,d,color,lit=false,tilt=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.z=tilt;dummy.updateMatrix();
  (lit?lights:steel).push([dummy.matrix.clone(),new T.Color(color)]);
 }
 // Leave the upper face open so it never competes with the runway at altitude.
 const quay=new T.Mesh(new T.BoxGeometry(width,4,length),
  new T.MeshStandardMaterial({color:0x69757a}));
 quay.geometry.clearGroups();
 const indices=quay.geometry.index.array;
 quay.geometry.setIndex([...indices.slice(0,12),...indices.slice(18)]);
 quay.position.set(0,-2,midZ);scene.add(quay);
 for(const sign of [-1,1]){
  for(let z=minZ+3;z<maxZ;z+=6){
   box(sign*(maxX-.18),-.65,z,.36,1.2,.65,charcoal);
   for(const x of [61,91])box(sign*x,.04,z,.36,.08,.36,0x9fe5ff,true);
  }
  for(let x=minX+2;x<maxX;x+=4){
   box(x,-.64,midZ+sign*(length/2-.2),.36,1.18,.4,charcoal);
  }
  for(let z=-40;z>=-104;z-=4)box(sign*6,.05,z,.26,.1,.56,0xffcb43,true);
  for(let z=-98;z>=-134;z-=6)box(sign*6,10.15,z,.55,.12,3,0xcefff9,true);
 }
 const colors=[0xb94226,0x197181,0x265079,0xcf8736,0x983933,0x266b67,0x466787];
 OBSTACLES.forEach(({x,z,hx,hz,height},i)=>{
  const alongX=hx>hz,a=alongX?hx:hz,b=alongX?hz:hx;
  function local(u,y,v,w,h,d,c,lit){
   if(alongX)box(x+u,y,z+v,w,h,d,c,lit);
   else box(x+v,y,z+u,d,h,w,c,lit);
  }
  const count=Math.ceil(a*2/12),size=a*2/count,floors=height>=5?2:1,step=height/floors;
  for(let k=0;k<count;k++)for(let row=0;row<floors;row++){
   const u=(k+.5)*size-a,y=(row+.5)*step,c=colors[(i+row*2+k)%colors.length];
   local(u,y,0,size-.16,step-.12,2*b-.24,c);
   for(const sign of [-1,1]){
    for(let j=1;j<size/.8;j++)local(u-size/2+j*.8,y,sign*(b-.12),.12,step-.16,.24,c);
    local(u,y+step/2-.1,sign*(b-.125),size-.04,.2,.24,charcoal);
    local(u-size/2+.1,y,sign*(b-.12),.2,step,.24,charcoal);
    local(u-size/2+.85,y+.2,sign*(b-.04),.96,.5,.08,white);
    local(u-size/2+.85,y+.2,sign*(b-.015),.8,.12,.03,charcoal);
    if(k===0||k===count-1){
     const dir=k===0?-1:1;
     for(let j=1;j<=4;j++)local(dir*(a-.04),y,sign*j*b*.19,.08,step-.3,.1,white);
    }
   }
  }
  for(const s of [-1,1])for(const t of [-1,1])local(s*(a-.35),height-.14,t*(b-.34),.6,.28,.6,0xff4a16,true);
 });
 // Cantilevered canopy. The uprights occupy the two cargo footprints.
 for(const s of [-1,1]){
  for(const z of [-96,-81])box(45*s,9,z,1.5,6,1.5,charcoal);
  box(s*45,11.8,-109,1,1.6,58,charcoal);
  for(let i=0;i<6;i++)box(s*45,12.8,-91-8*i,.7,.42,7.8,white);
  box(s*22,13.4,-116,45.6,.42,38,0x81949e,false,-s*.101);
  for(let z=-97;z>=-135;z-=2)box(s*22,13.65,z,45.6,.18,.18,white,false,-s*.101);
  for(const z of [-97,-116,-135]){
   box(s*22,13,z,45.6,.35,.42,charcoal,false,-s*.101);
   box(s*22,10.4,z,45,.4,.5,charcoal);
   for(let j=0;j<11;j++){
    const x=2+j*4,h=4.8-.102*x;
    box(s*x,10.45+h/2,z,.2,Math.hypot(4,h),.24,white,false,(j%2?1:-1)*Math.atan2(4,h));
   }
  }
  box(s*24,10.45,-96.67,39,.32,.2,paint);
  box(s*1.6,12.18,-96.5,4,.65,.36,0x53ffbc,true,s*.57);
 }
 box(0,13,-96.76,9,4,.28,charcoal);
 for(let i=0;i<40;i++){
  const a=i*Math.PI/20;
  box(HANGAR.x+Math.sin(a)*HANGAR.radius,.03,HANGAR.z+Math.cos(a)*HANGAR.radius,.36,.06,.36,0x62ffbf,true);
 }
 // Place windsocks atop the outbound cargo rows, clear of the driving lane.
 const socks=[];
 for(const sign of [-1,1]){
  const x=sign*52,z=14;
  box(x,8.5,z,.15,7,.15,white);
  box(x,12.25,z,.22,.28,.22,0xff2e12,true);
  const pivot=new T.Group();pivot.position.set(x,12,z);
  const sleeve=new T.Group();pivot.add(sleeve);scene.add(pivot);socks.push({pivot,sleeve});
  for(let i=0;i<5;i++){
   const band=new T.Mesh(new T.CylinderGeometry(.76-i*.1,.86-i*.1,1.02,12,1,true),
    new T.MeshStandardMaterial({color:i%2?white:0xff4c11,side:T.DoubleSide}));
   band.position.y=i+.5;sleeve.add(band);
  }
 }
 // Moored freighters sit outside the flight path and the playable quay.
 function freighter(x,z,size,hull){
  function part(u,y,v,w,h,d,c){
   box(x+u*size,-1.15+y*size,z+v*size,w*size,h*size,d*size,c);
  }
  part(0,2,0,168,5,26,0x842f24);
  part(0,7,0,167,8,27,hull);
  part(0,11,0,167,.5,27,white);
  for(let i=0;i<5;i++)part(85+i*2,7+i*.44,0,2,8-i*.8,24-5*i,hull);
  for(let i=0;i<10;i++)for(let j=0;j<4-(i%3===0?1:0);j++){
   part(-42+12.6*i,12.6+j*2.85,0,12.2,2.7,24,colors[(i*3+j)%colors.length]);
  }
  part(-59,20,0,15,18,19,white);
  for(let i=0;i<3;i++)part(-59,23+i*2.6,0,15.2,.9,19.1,charcoal);
  part(-59,30,0,19,2.5,26,charcoal);
  part(-59,31.7,0,19.6,1,26.6,white);
  part(-72,22,0,7,22,9,paint);part(-72,33,0,7.2,3,9.2,charcoal);
  part(-58,38,0,1.2,12,1,white);part(-58,41,0,8,1,1,white);
 }
 freighter(-330,-650,1,0x1a324a);
 freighter(470,-920,1.25,0x283949);
 freighter(610,350,.9,0x173b4e);
 for(const batch of [steel,lights]){
  const material=batch===steel?new T.MeshStandardMaterial({roughness:.72}):new T.MeshBasicMaterial();
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,batch.length);
  batch.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
  scene.add(mesh);
 }
 return function update(s,dt){
  const {x,z}=s.wind,speed=Math.hypot(x,z);
  clock.value=s.time;
  socks.forEach(({pivot,sleeve},i)=>{
   const phase=s.time*4+i;
   pivot.rotation.y=Math.atan2(x,z)+.065*Math.sin(phase);
   sleeve.rotation.x=Math.PI-.26-1.21*Math.min(1,speed/6)-.05*Math.cos(phase);
  });
 };
}
