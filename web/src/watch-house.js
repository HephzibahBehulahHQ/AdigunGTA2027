import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {HOUSE,COVER,WALLS,ENTRIES,CORE,LOCKER} from './watch-game.js';

const {hx,hz}=HOUSE;
const apronX=hx+4,north=-hz-4,depth=hz-north,mid=(hz+north)/2;
const brass=0xcb965e,iron=0x27323a,wood=0x894834,linen=0xeedcba,aluminium=0x9caab2;
function generator(){
 let seed=846;
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}

// Paint the deck, timber grain, woven mats, pools of window light and contact
// shadows together. No full-scene shadow pass on the phone renderer.
function floorTexture(){
 const canvas=document.createElement('canvas'),density=76,rnd=generator();
 canvas.width=apronX*2*density;canvas.height=depth*density;
 const c=canvas.getContext('2d',{alpha:false});
 c.scale(density,density);c.translate(apronX,-north);
 function rect(x,z,w,d,color){
  c.fillStyle=color;c.fillRect(x-w/2,z-d/2,w,d);
 }
 function border(x,z,w,d,color,size){
  c.strokeStyle=color;c.lineWidth=size;c.strokeRect(x-w/2,z-d/2,w,d);
 }
 function light(x,z,w,d,color){
  c.save();c.translate(x,z);c.scale(w,d);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  rect(0,0,2,2,g);c.restore();
 }
 rect(0,mid,apronX*2,depth,'#1b2b38');
 for(let i=0;i<apronX*2;i++)for(let j=north;j<hz;j++){
  const v=68+Math.floor(rnd()*10);
  rect(-apronX+i+.5,j+.5,.98,.98,'rgb('+v+','+(v+18)+','+(v+33)+')');
 }
 border(0,mid,2*apronX-.45,depth-.45,'#a8c6ce',.046);
 border(0,mid,2*apronX-.62,depth-.62,'#1c2a38',.025);
 for(const p of ENTRIES){
  c.save();c.translate(p.x,p.z);c.rotate(Math.sign(p.x)*Math.PI/2);
  for(const s of [-1,1]){
   rect(s*1.35,-1.98,.042,3.8,'#ccb080');
   for(let j=0;j<10;j++)rect(s*1.17,-.55-j*.34,.13,.11,'#ddd8c5');
  }
  light(0,-1.3,2.52,3.26,'rgba(255,195,102,.42)');c.restore();
 }
 rect(0,0,2*hx,2*hz,'#392c2b');
 for(let i=0;i<56;i++){
  const z=-hz+i*.25+.125;
  for(let x=-hx;x<hx;){
   const w=Math.min(hx-x,2+rnd()*3),v=125+Math.floor(rnd()*23);
   rect(x+w/2,z,w-.016,.236,'rgb('+v+','+(v-39)+','+(v-65)+')');
   for(let j=0;j<22;j++){
    const len=rnd()*w;
    rect(x+len/2+rnd()*(w-len),z+(rnd()-.5)*.212,len,.012,j%2?'#ffffff0d':'#12040019');
   }
   x+=w;
  }
 }
 border(0,0,2*hx-.9,2*hz-.9,'#583928',.091);
 border(0,0,2*hx-1.11,2*hz-1.11,'#e0b471',.034);
 // Geometric wool runners keep the middle sightline and circulation lane clear.
 for(const s of [-1,1]){
  const x=s*5.1;
  rect(x,0,7.23,9.82,'#1c242954');rect(x,0,7.14,9.72,'#375359');
  for(let j=0;j<6;j++)border(x,0,7-.105*j,9.57-.105*j,['#c8915f','#845642','#bb966f'][j%3],.04);
  for(let i=-5;i<=5;i++)for(let j=-7;j<=7;j++){
   c.save();c.translate(x+i*.55,j*.55);c.rotate(Math.PI/4);
   border(0,0,.37,.37,'#ddc1a424',.035);
   rect(0,0,.093,.093,(i+j)%2?'#bd73548c':'#d9b5797a');c.restore();
  }
  for(let j=-175;j<175;j++)rect(x,j*.027,7.11,.013,'#0000001a');
  for(let j=-59;j<60;j++)for(const f of [-1,1])rect(x+j*.059,f*4.92,.025,.11,'#bf986b');
  light(x,0,4.7,7.1,'rgba(134,191,210,.16)');
  for(let i=0;i<4;i++)light(s*(2.5+i*2),-hz+.42,1.52,3.64,'rgba(255,184,99,.58)');
  for(let i=0;i<3;i++)light(s*(hx-.65),1.85+1.94*i,2.7,1.62,'rgba(237,156,78,.36)');
 }
 for(const b of [...COVER,...WALLS]){
  const w=b.hx*2,d=b.hz*2;
  for(let j=1;j<=16;j++){
   rect(b.x+j*.014,b.z+j*.02,w+j*.063,d+j*.063,'rgba(7,11,15,.054)');
  }
 }
 for(const p of [LOCKER,CORE])light(p.x,p.z,1.7,1.7,'rgba(54,245,206,.46)');
 const pixels=c.getImageData(0,0,canvas.width,canvas.height),bytes=pixels.data;
 for(let i=0;i<bytes.length;i+=4){
  const n=21*(rnd()-.5);bytes[i]+=n;bytes[i+1]+=n;bytes[i+2]+=n;
 }
 c.putImageData(pixels,0,0);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return map;
}

function sea(scene){
 const rnd=generator(),data=new Uint8Array(256*256);
 for(let i=0;i<data.length;i++)data[i]=rnd()*256;
 const noise=new T.DataTexture(data,256,256,T.RedFormat);
 noise.wrapS=noise.wrapT=T.RepeatWrapping;
 noise.minFilter=T.LinearMipmapLinearFilter;noise.magFilter=T.LinearFilter;
 noise.generateMipmaps=true;noise.needsUpdate=true;
 const time={value:0};
 const water=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShaderMaterial({
  uniforms:{noise:{value:noise},time,edge:{value:new T.Vector3(apronX,depth/2,mid)}},
  vertexShader:`varying vec2 world;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    world=p.xz;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   varying vec2 world;
   uniform sampler2D noise;
   uniform float time;
   uniform vec3 edge;
   float sampleWave(vec2 p){return texture2D(noise,p).r;}
   void main(){
    vec2 uv=world*vec2(.008,.025);
    float a=sampleWave(uv+vec2(.0009,.006)*time);
    float b=sampleWave(uv*1.87-vec2(.003,.005)*time);
    float ripples=sampleWave(uv*4.+vec2(.002,-.009)*time);
    float f=.48*a+.31*b+.21*ripples;
    float shore=length(max(abs(world-vec2(0.,edge.z))-edge.xy,0.));
    float glow=exp(-shore*.44);
    vec3 c=mix(vec3(.006,.036,.091),vec3(.014,.196,.231),f*f+glow*.56);
    float glitter=pow(max(0.,1.-abs(world.x+6.+.38*world.y)*.065),4.);
    c+=vec3(.36,.58,.82)*smoothstep(.59,.86,f)*(.19+glitter);
    float reflection=cos(world.x*.97+f*3.4+sin(world.y*.65));
    c+=vec3(.8,.42,.18)*glow*pow(max(0.,reflection),7.)*f*f;
    float foam=exp(-abs(shore-.19-.14*sin(time*1.7+world.x)-.24*f)*4.);
    c=mix(c,vec3(.62,.85,.85),foam*smoothstep(.33,.9,f));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }));
 water.rotation.x=-Math.PI/2;water.position.y=-.83;scene.add(water);
 return time;
}

// Assemble the architecture in three static batches (opaque, glass, illuminated).
function batch(){
 const parts=[];
 function shape(g,color,x,y,z,rx=0,ry=0,rz=0){
  if(g.index)g=g.toNonIndexed();
  g.deleteAttribute('uv');
  g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
  const c=new T.Color(color),colors=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<colors.length;i+=3)c.toArray(colors,i);
  g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g);
 }
 function box(c,x,y,z,w,h,d,r=0,angle=0){
  shape(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z,0,angle);
 }
 function mesh(material){return new T.Mesh(mergeGeometries(parts),material);}
 return {shape,box,mesh};
}

function shell(frame,lit,glass){
 const {box}=frame;
 for(const b of WALLS){
  const front=b.z>hz-.5,side=b.hz>b.hx;
  const length=2*Math.max(b.hx,b.hz),depth=2*Math.min(b.hx,b.hz);
  // Cut away the near wall above the sill to avoid hiding actors approaching it.
  const h=front?Math.min(.56,b.height):b.height;
  function local(u,y,v,w,t,d,c,target=frame){
   target.box(c,b.x+(side?v:u),y,b.z+(side?u:v),side?d:w,t,side?w:d);
  }
  local(0,.24,0,length,.48,depth,iron);
  local(0,.47,0,length,.047,depth+.025,brass);
  local(0,h-.065,0,length,.13,depth+.036,iron);
  local(0,h+.008,0,length,.017,depth*.7,wood);
  const n=Math.ceil(length/1.49);
  for(let i=0;i<=n;i++){
   const u=(length-.1)*(i/n-.5);
   local(u,h/2,0,.098,h,depth,aluminium);
   if(front||i===n)continue;
   const mid=u+(length-.1)/n/2;
   local(mid,h*.5+.189,0,length/n-.06,h-.59,.029,0x6799ab,glass);
   local(mid,.84,0,length/n,.035,.065,brass);
   local(mid,1.94,0,length/n,.032,.066,iron);
   local(mid,h-.165,side?-Math.sign(b.x)*depth*.4:.15,length/n-.1,.042,.053,0xffcb89,lit);
  }
 }
 for(const p of ENTRIES){
  const side=p.x!==0;
  box(iron,p.x,.01,p.z,side?.4:3.2,.02,side?3.2:.4);
  for(const s of [-1,1]){
   const x=p.x+(side?0:1.55*s),z=p.z+(side?1.55*s:0);
   box(iron,x,1.31,z,.24,2.62,.24);
   for(const y of [.42,1.98,2.58])lit.box(0xff9d46,x,y,z,.266,.093,.266);
   for(let i=0;i<5;i++){
    const u=.13+i*.267;
    lit.box(0xffbe6e,p.x+(side?0:s*u),.023,p.z+(side?s*u:0),side?.09:.18,.012,side?.18:.09);
   }
  }
 }
}

function furnishings(frame,lit){
 const {box,shape}=frame;
 for(const b of COVER){
  const {x,z,height:h}=b,w=2*b.hx,d=2*b.hz;
  const cabinet=d>w;
  const stain=cabinet?0x834c32:0x3e565b;
  box(iron,x,.083,z,w,.166,d,.027);
  box(stain,x,h/2,z,w-.058,h-.121,d-.058,.057);
  box(iron,x,h-.081,z,w,.081,d,.035);
  if(!cabinet){
   // Paired reinforced cases with ribbed lids, recessed handles and brass clasps.
   for(const s of [-1,1]){
    const a=x+s*w*.245;
    box(0x567475,a,h-.031,z,w*.461,.044,d-.16,.02);
    for(let i=-3;i<=3;i++)box(0x344951,a+i*.161,h-.009,z,.063,.018,d-.342);
    for(const v of [-1,1]){
     box(iron,a+.581*v,h/2,z,.085,h,d-.012);
     box(brass,a+.581*v,h-.32,z+d/2-.022,.137,.199,.046);
     box(iron,a,.78,z+v*(d/2-.018),.51,.203,.04);
     box(aluminium,a,.78,z+v*(d/2-.01),.31,.048,.025);
     box(iron,a,h-.2,z+v*(d/2-.017),w*.46,.055,.034);
    }
    box(linen,a-.338,h,z+.39,.241,.006,.136);
    for(let i=0;i<5;i++)box(iron,a-.412+i*.033,h+.004,z+.39,.014,.004,.099);
   }
  }else{
   // Sideboards double as cover. Flush chart worktops, brass pulls and drawers.
   for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
    const y=.37+j*.41;
    for(const side of [-1,1]){
     box(0xa56543,x+side*(w/2-.02),y,z+i*1.12,.031,.377,1.061);
     box(brass,x+side*(w/2-.005),y+.08,z+i*1.12,.012,.05,.261);
    }
   }
   box(0xca9267,x,h-.027,z,w-.072,.048,d-.072,.021);
   for(let i=-4;i<=4;i++)box(0xa76d4b,x+i*.124,h,z,.011,.003,d-.128);
   box(0x233d4b,x,h+.004,z-.47,.981,.009,1.42,0,.083);
   box(linen,x,h+.011,z-.47,.94,.006,1.373,0,.083);
   for(let i=0;i<10;i++)box(0x778686,x,h+.016,z-.96+i*.103,.716,.006,.009,0,.083);
   for(let i=-2;i<=2;i++)box(0x4a7483,x+i*.103,h+.022,z-.483,.027,.005,.35+i*.076,0,.083);
   shape(new T.CylinderGeometry(.217,.22,.025,24),brass,x,h+.011,z+.87);
   shape(new T.CylinderGeometry(.19,.19,.014,24),iron,x,h+.029,z+.87);
   lit.box(0xbbf5ee,x,h+.038,z+.87,.025,.004,.305,0,-.441);
   for(let i=0;i<3;i++)box([0x34565d,0xc1894e,0x955438][i],x-.21,h+.006,z+1.27+i*.082,.515,.018,.063);
  }
 }
}

function coast(frame,lit){
 const rnd=generator(),{shape,box}=frame;
 box(iron,0,-.685,mid,2*apronX,1.34,depth);
 // Low stone embankments outside the playable apron.
 for(const s of [-1,1]){
  for(let i=0;i<=9;i++){
   const x=s*(apronX+.189),z=north+i*2;
   box(wood,x,-.348,z,.317,1.55,.317);
   box(iron,x,.387,z,.343,.193,.343);
   if(i%2===0)lit.box(0xffcc88,x,.489,z,.237,.026,.237);
  }
  for(const side of [-1,1]){
   const z=mid+side*(depth/2+.24);
   box(wood,s*apronX/2,-.088,z,apronX,.21,.441);
   for(let i=0;i<28;i++)box(0x986047,s*(i*.5+.25),.027,z,.475,.041,.378);
  }
  for(let i=0;i<55;i++){
   const x=s*(apronX+1.5+rnd()*3),z=north-4+rnd()*26;
   const r=.26+rnd()*.81;
   shape(new T.DodecahedronGeometry(r,0).scale(1,.75,1.124),
    [0x385460,0x687678,0x445159,0x6a6d68][i%4],x,-.74,z,rnd(),rnd(),rnd());
  }
 }
 // Agaves in outdoor troughs just beyond the seawall.
 for(const side of [-1,1])for(const x of [-11.9,-8.7,8.7,11.9]){
  const z=mid+side*(depth/2+.835);
  box(iron,x,-.26,z,2.861,.942,1.021,.067);
  box(brass,x,.198,z,2.853,.03,1.013);box(0x372b25,x,.214,z,2.744,.021,.911);
  for(let j=-1;j<=1;j++){
   for(let i=0;i<16;i++){
    const angle=i*2.39,lean=.16+i*.061,len=.524+rnd()*.42;
    const leaf=new T.ConeGeometry(.108,len,4).scale(1,1,.28);
    leaf.translate(0,len/2,0);
    shape(leaf,[0x417460,0x84a769,0x205d56,0x749972][i%4],
     x+j*.849,.211,z+rnd()*.23-.115,lean,angle);
   }
  }
 }
}

function stations(scene,frame,lit){
 const {x,z}=LOCKER;
 const rounds=batch();
 for(let i=-1;i<=1;i++){
  const a=x+i*.305;
  rounds.box(0xffcf61,a,.049,z+.064,.196,.026,.495);
  rounds.box(0xfff0ac,a,.049,z+.39,.228,.027,.077);
  rounds.shape(new T.ConeGeometry(.102,.216,10),0xff8e43,a,.059,z-.283,-Math.PI/2);
 }
 const ammo=rounds.mesh(new T.MeshBasicMaterial({vertexColors:true}));
 scene.add(ammo);
 for(const p of [CORE,LOCKER]){
  frame.shape(new T.CylinderGeometry(.899,.899,.027,48),iron,p.x,.016,p.z);
  frame.box(iron,p.x,.476,hz,1.82,.929,.385,.074);
  for(const s of [-1,1])frame.box(brass,p.x+s*.788,.568,hz,.081,.873,.397);
  for(let i=-4;i<=4;i++)lit.box(p===CORE?0x5ef1ff:0xffc167,p.x+i*.15,.948,hz,.085,.014,.196);
 }
 const shield=batch();
 const polygon=new T.Shape();
 polygon.moveTo(0,-.565);polygon.lineTo(.485,-.399);polygon.lineTo(.405,.19);
 polygon.lineTo(0,.596);polygon.lineTo(-.405,.19);polygon.lineTo(-.485,-.399);polygon.closePath();
 shield.shape(new T.ShapeGeometry(polygon),0xeeeeee,CORE.x,.056,CORE.z,Math.PI/2);
 const symbol=shield.mesh(new T.MeshBasicMaterial({side:T.DoubleSide}));
 scene.add(symbol);
 const approach=ENTRIES.map(p=>{
  const bar=new T.Mesh(new T.BoxGeometry(2.94,.027,.115),new T.MeshBasicMaterial({color:0xff5d24}));
  bar.position.set(p.x*1.044,.039,p.z*1.063);bar.rotation.y=p.x?Math.PI/2:0;scene.add(bar);return bar;
 });
 const rings=[CORE,LOCKER].map(p=>{
  const ring=new T.Mesh(new T.RingGeometry(.787,.881,56),
   new T.MeshBasicMaterial({transparent:true,opacity:.9}));
  ring.rotation.x=-Math.PI/2;ring.position.set(p.x,.048,p.z);scene.add(ring);return ring;
 });
 return s=>{
  const pulse=.83+.165*Math.cos(s.time*6);
  ammo.visible=s.supplies>0;
  rings[1].material.color.set(ammo.visible?0xffc16a:0x606974);
  rings[0].material.color.set(s.integrity>50?0x57f7ff:s.integrity>25?0xffaf39:0xff4821);
  symbol.material.color.copy(rings[0].material.color);
  for(const ring of rings)ring.material.opacity=pulse;
  approach.forEach((bar,i)=>{
   bar.visible=s.nextEntry===i;
   bar.material.color.set(0xff5726).multiplyScalar(pulse);
  });
 };
}

export function addHouse(scene){
 const frame=batch(),glass=batch(),lit=batch(),clock=sea(scene);
 const sun=new T.DirectionalLight(0xffe6c6,1.91);
 sun.position.set(-15,19,-9);
 scene.add(sun,new T.HemisphereLight(0xd2e5ff,0x806e67,1.91));
 const floor=new T.Mesh(new T.PlaneGeometry(2*apronX,depth),
  new T.MeshStandardMaterial({map:floorTexture(),roughness:.7}));
 floor.position.z=mid;floor.rotation.x=-Math.PI/2;scene.add(floor);
 shell(frame,lit,glass);furnishings(frame,lit);coast(frame,lit);
 const indicators=stations(scene,frame,lit);
 const glazing=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.24,
  roughness:.13,depthWrite:false,side:T.DoubleSide});
 glazing.forceSinglePass=true;
 scene.add(frame.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.69})),
  glass.mesh(glazing),lit.mesh(new T.MeshBasicMaterial({vertexColors:true})));
 return function update(s,dt){
  clock.value=s.time;indicators(s);
 };
}
