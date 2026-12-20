import * as T from 'three';

// Aircraft coordinates are measured from the cargo deck. Static details share
// one vertex-coloured mesh per moving assembly, including all deck rollers.
const v=(x,y,z)=>new T.Vector3(x,y,z);
const shell=0x748c98,belly=0x415766,brace=0x475967,pale=0xc4d2d3,
 dark=0x182732,rubber=0x101922,amber=0xf5ab39,red=0xe54934,navy=0x164460;
function assembly(name){
 const points=[],colors=[];
 function tri(a,b,c,paint){
  const color=new T.Color(paint);
  points.push(...a,...b,...c);
  for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
 }
 function quad(a,b,c,d,paint){tri(a,b,c,paint);tri(a,c,d,paint);}
 function join(a,b,paint,closed=true){
  for(let i=0;i<a.length-(closed?0:1);i++){
   const j=(i+1)%a.length;
   quad(a[i],a[j],b[j],b[i],Array.isArray(paint)?paint[i%paint.length]:paint);
  }
 }
 function beam(a,b,w,h,paint,round=0){
  const direction=v(...b).sub(v(...a)).normalize();
  const u=v(0,0,1);
  if(Math.abs(direction.z)>.95)u.set(0,1,0);
  u.cross(direction).normalize();
  const t=v(0,0,0).crossVectors(direction,u);
  const corners=round?Array.from({length:round},(_,i)=>[Math.cos(2*Math.PI*i/round),Math.sin(2*Math.PI*i/round)]):[[-1,-1],[1,-1],[1,1],[-1,1]];
  const end=p=>corners.map(([x,y])=>v(...p).addScaledVector(u,w*x/2).addScaledVector(t,h*y/2).toArray());
  const A=end(a),B=end(b);
  join(A,B,paint);
  for(let i=1;i<A.length-1;i++){tri(A[0],A[i+1],A[i],paint);tri(B[0],B[i],B[i+1],paint);}
 }
 function box(x,y,z,w,h,d,paint){beam([x,y,z-d/2],[x,y,z+d/2],w,h,paint);}
 function finish(){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,metalness:.18,roughness:.65}));
  mesh.name=name;return mesh;
 }
 return {beam,box,tri,quad,join,finish};
}
function lamp(parent,x,y,z,w,h,d,color){
 const light=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color,toneMapped:false}));
 light.position.set(x,y,z);parent.add(light);return light;
}

export function createAircraft(){
 const group=new T.Group();group.name='Adigun heavy transport';
 const body=assembly('Freight airframe'),gate=assembly('Aft loading ramp'),props=[];
 const {box,beam,join,quad,tri}=body;
 const section=(z,r=1,centre=2.3)=>Array.from({length:32},(_,i)=>{
  const a=i*Math.PI/16;
  return [Math.sin(a)*3.95*r,centre+Math.cos(a)*3.37*r,z];
 });
 const sections=[[-15.6,.035,1.35],[-15.24,.32,1.48],[-14.45,.54,1.7],[-13.4,.72,1.93],[-11.3,.91,2.1],[-8,1,2.3],[6,1,2.3]];
 for(let i=1;i<sections.length;i++){
  const paint=Array.from({length:32},(_,j)=>{
   const k=Math.min(j,31-j);
   if(i===4&&k>=3&&k<=6)return 0x112d40;
   return k===8?amber:k===9?navy:k>=10?belly:shell;
  });
  join(section(...sections[i-1]),section(...sections[i]),paint);
 }
 // Tapered rear fuselage remains above the exit opening.
 const aft=(z,w,y,h)=>Array.from({length:20},(_,i)=>[w*Math.sin(i*Math.PI/10),y+h*Math.cos(i*Math.PI/10),z]);
 const tail=[[5.8,2.56,5.51,.19],[10.9,2.47,5.87,.53],[15,1.52,6.45,.7],[19.9,.13,7.11,.16]];
 for(let i=1;i<tail.length;i++)join(aft(...tail[i-1]),aft(...tail[i]),shell);
 for(const d of [-1,1]){
  const fin=x=>[[x,6.4,11],[x,12.4,17.1],[x,12.4,19],[x,7,18.75]];
  quad(...fin(.21*d),navy);
  quad([.22*d,9,13.66],[.22*d,10,14.66],[.22*d,10,18.88],[.22*d,9,18.85],amber);
  for(const [z,y,x] of [[-13.4,3.8,1.6],[-13.4,3.25,2.51]]){
   beam([d*x,y,z],[d*x*1.27,y+.6,-11.3],.09,.09,shell);
  }
  // High wing, flaps and horizontal stabilizer with closed airfoil sections.
  function foil(x,y,z,chord,h){
   return [[0,0],[.12,.8],[.36,1],[.75,.54],[1,0],[.65,-.18],[.16,-.25]].map(([u,a])=>[d*x,y+a*h,z+u*chord]);
  }
  for(const [root,tip] of [[foil(0,5.3,-5.7,6.1,.86),foil(17,5.95,-1.7,2.3,.32)],[foil(0,10.96,15,3.8,.46),foil(6.7,11.46,17.7,1.6,.19)]]){
   join(root,tip,[pale,shell,shell,navy,belly,belly,pale]);
   for(let j=1;j<tip.length-1;j++)tri(tip[0],tip[j],tip[j+1],shell);
  }
  lamp(group,d*17,6.05,-.76,.18,.18,.46,d<0?0xff3821:0x50ffab);
  for(const x of [6.8,11.8]){
   const z=-8+x*.21,y=4.46;
   const nacelle=(a,r)=>Array.from({length:16},(_,i)=>[d*x+r*Math.sin(i*Math.PI/8),y+r*Math.cos(i*Math.PI/8),z+a]);
   const rings=[[0,.68],[.23,.94],[1.3,1.04],[3.25,.84],[4.6,.47],[4.66,.35]];
   for(let i=1;i<rings.length;i++)join(nacelle(...rings[i-1]),nacelle(...rings[i]),[0,pale,navy,shell,belly,dark][i]);
   beam([d*x,y,z-.18],[d*x,y,z+.25],1.28,1.28,rubber,16);
   beam([d*x,y,z-.75],[d*x,y,z-.15],.52,.52,pale,12);
   beam([d*x,y,z+1.6],[d*x,y+1.5,z+2],.54,.56,belly);
   const rotor=assembly('Propeller');
   for(let i=0;i<6;i++){
    const a=i*Math.PI/3,at=r=>[Math.sin(a)*r,Math.cos(a)*r,0];
    rotor.beam(at(.18),at(1.86),.21,.09,dark);
    rotor.beam(at(1.86),at(2.03),.2,.085,amber);
   }
   const prop=rotor.finish();prop.position.set(d*x,y,z-.48);props.push(prop);group.add(prop);
  }
  // Deck rails, recessed sidewall stiffeners and diagonal tension straps.
  box(d*3.35,1.55,-.5,.18,3.1,13,belly);
  tri([d*3.35,0,6],[d*2.365,0,6],[d*2.2,5.29,10.85],brace);
  beam([d*3.35,3.05,-7],[d*2.18,5.22,-7],.16,.16,brace);
  quad([d*3.44,3,-7],[d*3.44,3,6],[d*2.18,5.27,6],[d*2.18,5.27,-7],shell);
  tri([d*3.35,0,6],[d*3.35,3,6],[d*2.2,5.29,10.85],belly);
  tri([d*3.35,3,6],[d*2.18,5.27,6],[d*2.2,5.29,10.85],shell);
  beam([d*3.33,0,6],[d*2.2,5.29,10.85],.17,.17,brace);
  for(let i=0;i<=10;i++){
   const z=-7+i*1.3;
   beam([d*3.21,.05,z],[d*3.21,3,z],.13,.14,pale);
   beam([d*3.21,3,z],[d*2.12,5.17,z],.14,.14,pale);
   if(i<10){
    beam([d*3.2,.46,z],[d*3.2,2.82,z+1.3],.075,.075,shell);
    if(i%2===0)box(d*3.14,.96,z+.65,.12,.87,.94,d===1?navy:0x763a30);
    beam([d*2.75,3.6,z+.2],[d*2.75,3.6,z+1.04],.085,.085,amber);
   }
  }
  box(d*3.12,.3,-.5,.1,.15,13,amber);
  box(d*3.12,1.58,-.5,.1,.075,13,pale);
  lamp(group,d*1.92,5.12,-.5,.1,.065,12.6,d<0?0xffd49d:0xc2ecff);
 }
 join([[-.21,6.4,11],[-.21,12.4,17.1],[-.21,12.4,19],[-.21,7,18.75]],[[.21,6.4,11],[.21,12.4,17.1],[.21,12.4,19],[.21,7,18.75]],navy);
 box(0,5.34,-.5,4.4,.26,13,brace);
 box(0,2.58,-7.16,6.8,5.2,.3,brace);
 box(0,1.32,-6.91,1.49,2.65,.18,belly);
 box(0,1.68,-6.79,.93,.56,.08,dark);
 box(0,2.65,-6.79,1.55,.09,.08,amber);
 for(let i=0;i<10;i++)box(0,5.14,-6.9+i*1.3,4.4,.1,.14,pale);
 const length=Math.hypot(7,7*.23);
 function deck(part,start,end,width){
  part.box(0,-.17,(start+end)/2,width,.3,end-start,brace);
  for(const d of [-1,1]){
   part.box(d*1.85,-.012,(start+end)/2,.115,.016,end-start,amber);
   part.box(d*1.22,-.008,(start+end)/2,.72,.03,end-start,dark);
   for(let z=start+.14;z<end;z+=.29){
    part.beam([d*.93,-.03,z],[d*1.51,-.03,z],.115,.115,pale,6);
    part.box(d*(width/2-.16),0,z,.21,.03,.18,Math.round((z-start)/.29)%2?dark:amber);
   }
  }
 }
 deck(body,-7,6,6.65);deck(gate,0,length,4.75);
 for(let i=0;i<6;i++)gate.box(0,-.37,.6+i*1.17,4.7,.12,.12,belly);
 const ramp=gate.finish();ramp.position.z=6;
 const lights=[-1,1].map(d=>lamp(group,d*2.96,2.53,5.96,.28,.44,.17,0xff4029));
 group.add(body.finish(),ramp);
 const closed=-Math.acos(4.85/length),open=Math.atan(.23);
 function update(s,dt){
  const p=s.plane;
  group.position.set(p.x,p.y,p.z);
  ramp.rotation.x=closed+(open-closed)*p.ramp;
  for(const light of lights)light.material.color.setHex(p.ramp>=1?0x4eff99:p.ramp>0?0xffb03d:0xff4029);
  for(const [i,prop] of props.entries())prop.rotation.z=(i%2?1:-1)*s.time*48;
 }
 return {group,update};
}

// Suspended ram-air wing: thirteen rounded cells, open leading intakes,
// stitched lower ribs, four independent line fans and body harnesses.
export function createChute(){
 const group=new T.Group();group.name='Adigun ram-air cargo rig';
 const wing=assembly('Inflated cells'),harness=assembly('Freight harness');
 function cell(u,t,upper){
  const x=13*u-6.5;
  const arch=1.96*(x/6.5)**2;
  const swell=Math.max(0,Math.sin(Math.PI*13*u)**2);
  const chord=(t-.5)*4.2;
  const camber=.51*Math.sin(Math.PI*(.18+.82*t));
  const thickness=(1-t)*.17+Math.sin(Math.PI*t)*.08;
  return [x,9.24-arch+.13*chord+(upper?camber+.22*swell:-thickness-.11*swell),chord+.011*x*x];
 }
 for(let i=0;i<13;i++){
  const paint=[navy,amber,amber,pale,0xe55724,0xe55724,navy,0xe55724,0xe55724,pale,amber,amber,navy][i];
  const rib=u=>[0,.045,.15,.3,.56,.81,1].map(t=>cell(u,t,true));
  const bottom=u=>[0,.045,.15,.3,.56,.81,1].map(t=>cell(u,t,false));
  for(let j=0;j<4;j++){
   const a=(i+j/4)/13,b=(i+(j+1)/4)/13;
   wing.join(rib(a),rib(b),[pale,paint,paint,paint,paint,navy],false);
   wing.join(bottom(a),bottom(b),[navy,paint,paint,paint,paint,navy],false);
   wing.quad(cell(a,.04,true),cell(b,.04,true),cell(b,.04,false),cell(a,.04,false),dark);
   wing.quad(cell(a,1,true),cell(b,1,true),cell(b,1,false),cell(a,1,false),navy);
  }
  wing.join(rib(i/13),bottom(i/13),navy,false);
  if(i===12)wing.join(rib(1),bottom(1),navy,false);
 }
 const canopy=wing.finish();group.add(canopy);
 const lines=[];
 for(const side of [-1,1])for(const end of [-1,1]){
  const anchor=v(side*1.05,1.05,end*1.47);
  const link=v(side*1.27,2.44,end*1.35);
  harness.beam(anchor.toArray(),link.toArray(),.055,.052,amber);
  harness.beam([side*1.05,1.05,end*1.47],[side*1.05,.48,end*1.96],.055,.052,amber);
  for(let j=0;j<=6;j++){
   const u=side<0?j/13:1-j/13;
   lines.push([link,v(...cell(u,end<0?.16:.81,false))]);
  }
 }
 const positions=new T.BufferAttribute(new Float32Array(lines.length*6),3);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',positions);
 const strands=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0x263244}));
 strands.frustumCulled=false;
 const straps=harness.finish();
 group.add(strands,straps);
 const tmp=v(0,0,0);
 function update(s,dt){
  const car=s.car,k=s.canopy;
  group.position.set(car.x,car.y,car.z);
  group.rotation.y=car.heading;
  group.visible=k>0;
  if(!group.visible)return;
  // Inflate with the same deployment fraction that governs simulated drag.
  const extent=.035+.965*k;
  const lift=Math.min(1,k*1.75);
  const pull=Math.min(1,k*3);
  const flare=s.flare>0&&s.flare<2.1?Math.sin(s.flare*Math.PI/2.1):0;
  canopy.scale.set(extent,extent,.12+.88*extent);
  canopy.position.set(0,2.44+6.8*lift-9.24*extent,1.1*(1-k));
  canopy.rotation.set(.16*flare,0,car.heading*.17);
  canopy.updateMatrix();
  straps.position.y=1.05*(1-pull);
  straps.scale.y=pull;
  for(const [i,[start,tip]] of lines.entries()){
   positions.setXYZ(i*2,start.x,start.y*pull+straps.position.y,start.z);
   tmp.copy(tip).applyMatrix4(canopy.matrix);
   positions.setXYZ(i*2+1,tmp.x,tmp.y,tmp.z);
  }
  positions.needsUpdate=true;
 }
 return {group,update};
}
