import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const black=0x141b20,trim=0x303d48,chrome=0xcad3d7,orange=0xff6908,amber=0xffb028,white=0xeefaff;
const radius=.51,axle=1.625;
const vec=(...a)=>new T.Vector3(...a);

// Merge by function so wheels, glass and lamps can move or light independently.
function parts(){
 const list=[];
 function add(raw,c,x,y,z,rx=0,ry=0,rz=0){
  const g=raw.index?raw.toNonIndexed():raw;
  g.deleteAttribute('uv');
  g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
  const a=new Float32Array(g.attributes.position.count*3),color=new T.Color(c);
  for(let i=0;i<a.length;i+=3)color.toArray(a,i);
  g.setAttribute('color',new T.BufferAttribute(a,3));list.push(g);
 }
 function box(c,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0){
  add(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz);
 }
 function rod(c,a,b,r){
  const u=vec(...a),v=vec(...b),dir=v.clone().sub(u);
  const g=new T.CylinderGeometry(r,r,dir.length(),10);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),dir.normalize()));
  add(g,c,...u.lerp(v,.5).toArray());
 }
 function mesh(material=new T.MeshStandardMaterial({roughness:.48,metalness:.18,vertexColors:true})){
  return new T.Mesh(mergeGeometries(list),material);
 }
 return {add,box,rod,mesh};
}

function wheelModel(){
 const {add,box,mesh}=parts();
 function disk(color,r,w,x){add(new T.CylinderGeometry(r,r,w,32),color,x,0,0,0,0,Math.PI/2);}
 disk(black,.48,.395,0);
 disk(trim,.35,.404,0);disk(black,.285,.415,0);
 add(new T.TorusGeometry(.298,.022,6,32),chrome,.21,0,0,0,Math.PI/2);
 add(new T.TorusGeometry(.425,.057,8,32),0x212629,.155,0,0,0,Math.PI/2);
 disk(chrome,.10,.46,0);disk(trim,.07,.48,0);
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16;
  for(const s of [-1,1]){
   const t=a+s*.041;
   box(i%2?0x202528:0x1d2123,s*.106,.486*Math.cos(t),.486*Math.sin(t),.2,.044,.066,0,t);
  }
  if(i%4===0){
   box(trim,.216,.188*Math.cos(a),.188*Math.sin(a),.042,.193,.07,0,a);
   box(amber,.234,.089*Math.cos(a),.089*Math.sin(a),.03,.026,.026,0,a);
  }
 }
 return mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.76}));
}

function shadowPlane(){
 const size=64,alpha=new Uint8Array(size*size*4);
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const f=(j*size+i)*4;
  const r=((i-31.5)/32)**4+((j-31.5)/32)**4;
  alpha[f]=alpha[f+1]=alpha[f+2]=255;alpha[f+3]=Math.max(0,1-r)*205;
 }
 const tex=new T.DataTexture(alpha,size,size);
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 const shadow=new T.Mesh(new T.PlaneGeometry(2.6,5),
  new T.MeshBasicMaterial({map:tex,color:0x081119,transparent:true,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.018;
 return shadow;
}

export function createTruck(driver){
 const group=new T.Group(),body=new T.Group(),wheel=wheelModel(),wheels=[];
 group.name='freight-4x4';group.add(body);
 const shell=parts(),glass=parts(),lamps=parts(),rear=parts();
 const {box,rod,add}=shell;
 // The exposed ladder frame sits between the two solid axles.
 box(black,0,.62,0,1.52,.27,4.76);
 for(const sign of [-1,1]){
  const z=sign*axle;
  rod(trim,[-1.03,radius,z],[1.03,radius,z],.085);
  add(new T.SphereGeometry(.166,12,8),black,0,radius,z);
  for(const side of [-1,1]){
   const pivot=new T.Group(),tire=wheel.clone();
   pivot.position.set(side*1.051,radius,z);
   tire.rotation.y=side<0?Math.PI:0;
   pivot.add(tire);group.add(pivot);wheels.push({pivot,tire,front:sign===-1});
   rod(amber,[side*.74,.47,z],[side*.54,.98,z-sign*.23],.056);
   rod(chrome,[side*.71,.45,z],[side*.49,.88,z+sign*.22],.037);
   for(let j=0;j<6;j++)add(new T.TorusGeometry(.083,.019,5,12),orange,side*.73,.56+j*.048,z,Math.PI/2);
   // Angular flares bridge a real cutout around each tire.
   const arch=new T.Shape();
   arch.absarc(0,0,.657,0,Math.PI,false);
   arch.absarc(0,0,.566,Math.PI,0,true);arch.closePath();
   add(new T.ExtrudeGeometry(arch,{depth:.235,bevelEnabled:false,curveSegments:9}),black,side*1.043,.51,z,0,side*Math.PI/2);
  }
 }
 // Beltline, embossed bonnet, two-door cab and locking load bed.
 box(orange,0,1.196,-1.62,2.184,.292,1.50,.065);
 box(orange,0,1.196,1.35,2.184,.292,1.92,.065);
 box(black,0,.848,.388,1.99,.53,.112);
 box(black,0,.956,-.924,1.99,.54,.182);
 box(orange,0,1.329,-1.705,2.12,.148,1.29,.061,-.052);
 box(black,0,1.398,-1.72,.91,.075,.92,.035,-.052);
 for(let i=0;i<6;i++)box(trim,0,1.451-i*.006,-1.36-i*.113,.73,.028,.052);
 box(black,0,1.352,1.405,2.135,.082,1.79,.036);
 for(let i=0;i<17;i++)box(trim,0,1.393,.66+i*.095,1.94,.014,.025);
 box(orange,0,2.095,-.08,2.003,.146,1.405,.058);
 box(trim,0,1.245,-.886,2.02,.224,.341,.041);
 box(black,0,1.233,-.082,.28,.19,1.163,.031);
 // Glazing follows the raked A posts and the straight rear bulkhead.
 glass.box(0x71b0ce,0,1.679,-.899,1.916,.822,.022,0,.484);
 glass.box(0x84a8c1,0,1.683,.492,1.88,.717,.022);
 for(const s of [-1,1]){
  box(orange,s*1.032,.948,-.003,.12,.788,2.05,.042);
  box(trim,s*.949,1.035,-.222,.064,.566,1.33,.025);
  const side=new T.Shape();
  side.moveTo(-1.064,1.339);side.lineTo(-.703,2.042);side.lineTo(.473,2.042);side.lineTo(.473,1.339);side.closePath();
  glass.add(new T.ShapeGeometry(side),0x5086a3,s*.975,0,0,0,-Math.PI/2);
  rod(orange,[s*.985,1.322,-1.101],[s*.965,2.065,-.716],.062);
  box(orange,s*.967,1.696,.486,.137,.772,.154,.028);
  box(black,s*.985,1.678,.316,.044,.718,.047);
  box(black,s*1.067,1.343,-.299,.065,.044,1.528);
  box(trim,s*1.103,.94,.488,.027,.75,.018);
  box(trim,s*1.103,.94,-.926,.027,.75,.018);
  box(black,s*1.11,1.224,.226,.055,.067,.265,.022);
  box(black,s*1.118,.592,0,.226,.116,1.887,.042);
  for(let i=0;i<13;i++)box(chrome,s*1.158,.652,-.82+i*.134,.122,.01,.046);
  box(black,s*1.088,1.459,-.862,.243,.07,.067);
  box(trim,s*1.208,1.53,-.849,.182,.234,.125,.042);
  box(chrome,s*1.208,1.53,-.785,.146,.191,.011);
  box(black,s*.48,1.007,-.021,.596,.143,.566,.067);
  box(trim,s*.48,1.327,.217,.552,.652,.122,.052,-.093);
  box(trim,s*.48,1.753,.253,.348,.24,.14,.045);
  rod(black,[s*.949,1.361,1.635],[s*.921,2.097,.692],.058);
  rod(black,[s*.921,2.097,.692],[s*.92,1.355,.692],.058);
  rod(trim,[s*.85,2.156,-.586],[s*.85,2.156,.583],.039);
  // Pressed metal corner panels, bumpers, recovery points and reflectors.
  for(const end of [-1,1]){
   box(orange,s*.842,.99,end*2.293,.485,.374,.207,.04);
   box(black,s*.877,.733,end*2.358,.558,.218,.268,.044);
   rod(orange,[s*.538,.63,end*2.351],[s*.538,.526,end*2.407],.049);
  }
  box(black,s*.849,1.132,-2.389,.422,.329,.074,.032);
  lamps.box(white,s*.849,1.17,-2.43,.345,.083,.023);
  lamps.box(amber,s*1.002,1.07,-2.43,.045,.099,.023);
  box(black,s*.943,1.105,2.39,.24,.422,.071,.036);
  for(let j=0;j<3;j++)rear.box(0xff2912,s*.943,1.02+j*.104,2.433,.182,.062,.025);
 }
 rod(trim,[-.921,2.097,.692],[.921,2.097,.692],.056);
 box(black,0,2.178,-.657,1.705,.124,.129,.026);
 for(let i=-6;i<=6;i++)lamps.box(white,.123*i,2.18,-.727,.098,.069,.015);
 add(new T.TorusGeometry(.183,.019,7,24),black,-.48,1.406,-.424,-.348);
 rod(black,[-.48,1.406,-.424],[-.48,1.265,-.852],.048);
 box(trim,-.48,1.406,-.424,.317,.057,.046);
 box(black,0,1.001,-2.359,1.383,.538,.117,.034);
 for(let i=-5;i<=5;i++)box(trim,i*.112,1.001,-2.424,.049,.454,.022);
 box(chrome,0,1.031,-2.449,.214,.134,.037,.014);
 box(trim,0,1.054,2.317,1.711,.554,.127,.038);
 box(orange,0,1.077,2.369,1.61,.457,.066,.028);
 box(black,0,1.227,2.411,.326,.07,.04);
 for(const s of [-1,1]){
  box(trim,0,.694,s*2.388,1.597,.215,.224,.038);
  box(chrome,0,.673,s*2.479,.471,.131,.039);
 }
 const panes=glass.mesh(new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.235,
  roughness:.13,depthWrite:false,side:T.DoubleSide}));
 panes.material.forceSinglePass=true;
 const tails=rear.mesh(new T.MeshBasicMaterial({vertexColors:true}));
 body.add(shell.mesh(),panes,tails,lamps.mesh(new T.MeshBasicMaterial({vertexColors:true})));
 driver.position.set(-.48,.105,.023);driver.scale.setScalar(1);body.add(driver);
 const shadow=shadowPlane();group.add(shadow);
 let lastHeading=0,lastSpeed=0,turn=0,rebound=0,driving=false;
 function update(s,dt){
  const c=s.car,road=s.stage==='drive',roll=s.stage==='roll';
  driver.visible=s.stage!=='board';
  shadow.visible=road||(!roll&&s.stage!=='fall'&&s.stage!=='chute');
  if(s.phase==='paused')return;
  const speed=road?c.speed:roll?-s.rollSpeed:0;
  if(road&&!driving)rebound=.076;
  const yaw=road&&driving&&Math.abs(speed)>.2&&dt>0?
   Math.atan((c.heading-lastHeading)*axle*2/(speed*dt)):0;
  turn=T.MathUtils.damp(turn,T.MathUtils.clamp(yaw,-.49,.49),18,dt);
  for(const {pivot,tire,front} of wheels){
   if(front)pivot.rotation.y=turn;
   tire.rotation.x-=speed*dt/radius;
  }
  tails.material.color.setScalar(road&&Math.abs(speed)<Math.abs(lastSpeed)?1:.48);
  body.rotation.z=turn*speed*.006;
  body.position.y=-rebound;
  rebound=road?rebound*Math.exp(-dt*12):0;
  lastSpeed=speed;lastHeading=c.heading;driving=road;
 }
 return {group,update};
}
