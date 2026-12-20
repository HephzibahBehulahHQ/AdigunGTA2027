import test from 'node:test';
import assert from 'node:assert/strict';
import {InstancedMesh,Matrix4,MeshBasicMaterial,Vector3} from 'three';
import {streetTemplates} from '../web/src/street-detail.js';
import {createTreeClearance} from '../web/src/tree-clearance.js';

const v=(x,y,z)=>new Vector3(x,y,z);
const parts=Object.fromEntries(streetTemplates().tree);
function trees(part,positions){
 const mesh=new InstancedMesh(parts[part],new MeshBasicMaterial(),positions.length);
 positions.forEach(([x,z],i)=>mesh.setMatrixAt(i,new Matrix4().makeTranslation(x,0,z)));
 return mesh;
}
function matrix(mesh,i){
 const result=new Matrix4();
 mesh.getMatrixAt(i,result);
 return result;
}

test('only actual foreground intersections disappear, including indexed trunks and nonindexed crowns',()=>{
 const clearance=createTreeClearance();
 const positions=[[0,0],[0,-9],[0,9],[3,0]];
 const trunk=trees('trunk',positions),leaf=trees('leaf',positions);
 const original=leaf.instanceMatrix.array.slice();
 clearance.register(trunk,'trunk');
 clearance.register(leaf,'leaf');
 clearance.register(leaf,'leaf');
 clearance.update(v(0,4.7,6),v(0,4.7,-6),true);
 assert.equal(clearance.stats().registered,8);
 assert.equal(clearance.stats().hidden,1);
 assert.equal(clearance.stats().leaf,1);
 assert.equal(matrix(leaf,0).determinant(),0);
 assert.deepEqual(leaf.instanceMatrix.array.slice(16),original.slice(16));
 assert.deepEqual(trunk.instanceMatrix.array,original);
 const version=leaf.instanceMatrix.version;
 clearance.update(v(0,4.7,5),v(0,4.7,-5),true);
 assert.equal(leaf.instanceMatrix.version,version);
 clearance.update(v(0,1,6),v(0,1,-6),true);
 assert.deepEqual(leaf.instanceMatrix.array,original);
 assert.equal(matrix(trunk,0).determinant(),0);
 assert.equal(clearance.stats().trunk,1);
 clearance.update(null,null,false);
 assert.deepEqual(trunk.instanceMatrix.array,original);
 assert.equal(clearance.stats().hidden,0);
});

test('a ray through empty space near a crown corner or above the tree preserves it',()=>{
 const clearance=createTreeClearance(),leaf=trees('leaf',[[0,0]]);
 clearance.register(leaf,'leaf');
 for(const [x,y] of [[1.95,7],[0,12]]){
  clearance.update(v(x,y,5),v(x,y,-5),true);
  assert.equal(clearance.stats().checked,1);
  assert.equal(clearance.stats().hidden,0);
 }
 assert.equal(leaf.instanceMatrix.version,0);
});

test('translated cells, negative grid edges, scale and rotation restore exactly after relocation',()=>{
 const clearance=createTreeClearance(),leaf=trees('leaf',[[0,0]]);
 leaf.position.set(-16,1,8);
 leaf.setMatrixAt(0,new Matrix4().makeRotationY(.8).scale(v(1.2,.9,1.1)).setPosition(-.4,.18,0));
 const original=leaf.instanceMatrix.array.slice();
 clearance.register(leaf,'leaf');
 clearance.update(v(-15.6,5.4,12),v(-15.6,5.4,4),true);
 assert.equal(clearance.stats().hidden,1);
 assert.equal(clearance.stats().checked,1);
 clearance.update(v(100,5,0),v(100,5,1),true);
 assert.equal(clearance.stats().checked,0);
 assert.deepEqual(leaf.instanceMatrix.array,original);
});

test('queries stay local and batch uploads for several blockers in the same mesh',()=>{
 const clearance=createTreeClearance();
 const distant=Array.from({length:5000},(_,i)=>[100+i,100]);
 const leaf=trees('leaf',[[0,-3],[0,3],...distant]);
 clearance.register(leaf,'leaf');
 clearance.update(v(0,4,7),v(0,4,-7),true);
 assert.equal(clearance.stats().checked,2);
 assert.equal(clearance.stats().hidden,2);
 assert.equal(leaf.instanceMatrix.version,1);
 clearance.update(v(0,4,0),v(0,4,0),true);
 assert.equal(clearance.stats().hidden,0);
 assert.equal(leaf.instanceMatrix.version,2);
});
