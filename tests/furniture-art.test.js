import test from 'node:test';
import assert from 'node:assert/strict';
import {furnitureArt,furnitureParts} from '../src/furniture-art.js';
import {Raycaster,Mesh,Vector3} from 'three';
test('original furniture and climbing models are bounded, colored, cached and use one material',()=>{
 const art=furnitureArt();for(const [name,parts] of Object.entries(furnitureParts)){
  const model=art(name),g=model.geometry;
  assert.equal(model,art(name));assert.equal(g.getAttribute('position').count,g.getAttribute('color').count);
  assert.ok(parts.length>=10&&g.index.count/3<=240);assert.equal(g.groups.length,0);assert.ok(model.material.vertexColors);
  g.computeBoundingBox();const {min,max}=g.boundingBox;
  assert.ok(min.x>=-.54&&max.x<=.54&&min.z>=-.54&&max.z<=.54&&min.y>=-.51&&max.y<=.52,name);
  const ray=new Raycaster(new Vector3(0,name==='Red Bed'?-.10:0,2),new Vector3(0,0,-1));const mesh=new Mesh(g,model.material);
  assert.ok(ray.intersectObject(mesh).length,name+' front stays interactable');
 }
 assert.equal(art('Grass'),null);
});

test('ladder rungs stay on legacy mounting plane and scaffold center is open',()=>{
 const art=furnitureArt(),ladder=art('Ladder').geometry,scaffold=art('Scaffolding').geometry;
 ladder.computeBoundingBox();assert.ok(ladder.boundingBox.max.z<-.30);
 const mesh=new Mesh(scaffold,art('Scaffolding').material);
 const vertical=new Raycaster(new Vector3(0,2,0),new Vector3(0,-1,0));
 assert.equal(vertical.intersectObject(mesh).length,0);
 const side=new Raycaster(new Vector3(0,0,2),new Vector3(0,0,-1));
 assert.ok(side.intersectObject(mesh).length);
});
