import * as THREE from 'three';

// The camera sits just above the trunk, facing backwards along local +Z.
// The screen flips X so a car on the driver's left stays on the left.
export function positionRearCamera(camera,car){
 camera.position.set(0,2.1,3.8).multiplyScalar(car.scale.x)
  .applyQuaternion(car.quaternion).add(car.position);
 camera.quaternion.copy(car.quaternion);
 camera.rotateY(Math.PI);
 camera.rotateX(-.115);
}

export function createRearView(scene){
 const rear=new THREE.PerspectiveCamera(26,4,.1,180);
 const target=new THREE.WebGLRenderTarget(384,96);
 const ratio=new THREE.Vector2();
 const offset={value:0};
 const glass=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
  uniforms:{feed:{value:target.texture},size:{value:ratio},offset},
  depthTest:false,depthWrite:false,transparent:true,
  vertexShader:`
   varying vec2 coord;
   uniform vec2 size;
   uniform float offset;
   void main(){
    coord=uv;
    gl_Position=vec4(position.xy*size+vec2(0.,offset),0.,1.);
   }`,
  fragmentShader:`
   varying vec2 coord;
   uniform sampler2D feed;
   void main(){
    vec2 edge=abs(coord-.5)*vec2(4.,1.)-vec2(1.86,.36);
    float d=length(max(edge,0.))+min(max(edge.x,edge.y),0.);
    if(d>.14) discard;
    vec3 bezel=d>.121?vec3(.11,.15,.18):vec3(.006,.009,.014);
    vec3 image=texture2D(feed,vec2(1.-coord.x,coord.y)).rgb;
    gl_FragColor=vec4(d>.072?bezel:image,1.);
    #include <colorspace_fragment>
   }`
 }));
 glass.name='rear-view-monitor';
 glass.frustumCulled=false;glass.renderOrder=10000;
 glass.visible=false;scene.add(glass);
 let frames=0,elapsed=0;
 function render(renderer,car,aspect,dt){
  const height=Math.min(.069,aspect*.16);
  offset.value=aspect<.8?-.13:-.193;
  ratio.set(4*height/aspect,height);
  elapsed+=dt;
  if(glass.visible&&elapsed<1/15)return;
  elapsed=0;
  positionRearCamera(rear,car);
  const previous=renderer.getRenderTarget();
  glass.visible=false;
  try{
   renderer.setRenderTarget(target);
   renderer.render(scene,rear);
   frames++;
  }finally{
   renderer.setRenderTarget(previous);
   glass.visible=true;
  }
 }
 function dispose(){
  scene.remove(glass);
  glass.geometry.dispose();glass.material.dispose();target.dispose();
 }
 return {render,dispose,stats:()=>({frames,position:rear.position.toArray(),width:ratio.x,height:ratio.y,centerY:(1-offset.value)/2})};
}
