import test from 'node:test';
import assert from 'node:assert/strict';
import {Matrix4,Vector3,PlaneGeometry,MeshLambertMaterial} from 'three';
import {floraPose,plantMatrix,flowerGeometry,mushroomGeometry,speciesGeometry,floraArt} from '../src/flora-art.js';
import {blocks} from '../src/world.js';
test('natural plants vary deterministically without moving the original block or exceeding its bounds',()=>{
 const points=[];
 for(let x=-20;x<=20;x++){
  const p=floraPose(42,x,12,-3,'Short Grass');assert.deepEqual(p,floraPose(42,x,12,-3,'Short Grass'));points.push(p.yaw);
  const array=new Float32Array(16);plantMatrix(array,0,x,12,-3,p);
  const matrix=new Matrix4().fromArray(array);
  const bottom=new Vector3(0,-.5,0).applyMatrix4(matrix),top=new Vector3(0,.5,0).applyMatrix4(matrix);
  assert.ok(Math.abs(bottom.y-11.5)<1e-5);assert.ok(top.y<=12.5+1e-5);
  assert.ok(Math.abs(bottom.x-x)<.041&&Math.abs(bottom.z+3)<.041);assert.ok(p.width<=1);
 }
 assert.ok(new Set(points).size>30);
 const standard={yaw:0,width:1,height:1,x:0,z:0,light:1};
 assert.deepEqual(floraPose(42,1,2,3,'Poppy',true),standard);
 assert.deepEqual(floraPose(42,1,2,3,'Wheat Crop'),standard);
});
test('flower and mushroom art has real finite colored surfaces in one block and bounded triangle counts',()=>{
 for(const [name,color] of [['Dandelion',0xe8c83c],['Poppy',0xc43838],['Cornflower',0x4e79cb],['Red Mushroom',0xb83d38],['Brown Mushroom',0x9c785a]]){
  const g=flowerGeometry(name,color)||mushroomGeometry(name,color);
  g.computeBoundingBox();const b=g.boundingBox;
  assert.ok(b.min.y>=-.501&&b.max.y<=.501,name);
  assert.ok(b.min.x>=-.5&&b.max.x<=.5&&b.min.z>=-.5&&b.max.z<=.5,name);
  assert.ok(g.attributes.position.count/3<=96,name);
  assert.equal(g.attributes.color.count,g.attributes.position.count);
  assert.ok([...g.attributes.normal.array].every(Number.isFinite));
 }
});
test('each registered plant has a cached colored geometry contained in one cell',()=>{
 const base=new PlaneGeometry(),materials=blocks.map(()=>new MeshLambertMaterial()),get=floraArt(blocks,materials,base);
 const id=name=>blocks.findIndex(b=>b.name===name);
 const flower=get(id('Poppy'));assert.equal(flower,get(id('Poppy')));
 const plants=blocks.filter(b=>b.shape==='plant');assert.equal(plants.length,40);
 for(const b of plants){
  const art=get(id(b.name)),g=art.geometry;assert.equal(art,get(id(b.name)));assert.notEqual(g,base,b.name);
  g.computeBoundingBox();const a=g.boundingBox;
  for(const axis of ['x','y','z'])assert.ok(a.min[axis]>=-.501&&a.max[axis]<=.501,b.name+' '+axis);
  assert.ok(g.attributes.position.count/3<=120,b.name);assert.equal(g.attributes.color.count,g.attributes.position.count);
  assert.ok([...g.attributes.normal.array].every(Number.isFinite),b.name);
 }
 assert.equal(get(id('Stone')),null);
});
