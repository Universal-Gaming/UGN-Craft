import test from 'node:test';
import assert from 'node:assert/strict';
import {lampParts} from '../src/lamp-forms.js';
import {furnitureArt} from '../src/furniture-art.js';
import {Mesh,Raycaster,Vector3} from 'three';
test('original lamps fit existing cells, expose selective emissive cores and are pickable',()=>{
 const art=furnitureArt();
 for(const [name,parts] of Object.entries(lampParts)){
  const model=art(name),g=model.geometry;
  assert.equal(model,art(name));assert.equal(g.groups.length,0);
  assert.ok(parts.some(p=>p.glow>0)&&parts.some(p=>p.glow===0));
  const glow=g.getAttribute('coreGlow');assert.equal(glow.count,g.getAttribute('position').count);
  assert.ok(glow.array.some(v=>v>0));assert.ok(glow.array.some(v=>v===0));
  assert.ok(g.index.count/3<=240);
  g.computeBoundingBox();const {min,max}=g.boundingBox;
  assert.ok(min.y>=-.51&&max.y<=.25&&Math.max(Math.abs(min.x),Math.abs(max.x),Math.abs(min.z),Math.abs(max.z))<=.21,name);
  assert.ok(new Raycaster(new Vector3(0,-.25,2),new Vector3(0,0,-1)).intersectObject(new Mesh(g,model.material)).length,name);
  assert.equal(model.material.customProgramCacheKey(),'ugn-core-glow-v1');
 }
 assert.equal(art('Chest').geometry.getAttribute('coreGlow'),undefined);
 assert.equal(Object.keys(lampParts).length,6);
});
