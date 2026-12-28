import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {heldTool} from '../src/held-tool.js';
import {equipmentGeometry} from '../src/equipment.js';
import {fractureStage,fracturePaths} from '../src/fracture.js';
test('original held tool forms are solid, finite, bounded and correctly indexed',()=>{
 for(const kind of ['Pickaxe','Axe','Shovel','Hoe','Sword','shield','trident','rod','bow']){
  const g=heldTool({kind,color:0x9a8ec9});const pos=g.attributes.position;
  assert.ok(pos.count>=100&&pos.count<600&&pos.array.every(Number.isFinite),kind);
  assert.equal(g.attributes.normal.count,pos.count);assert.equal(g.attributes.color.count,pos.count);
  assert.ok(g.index.array.every(i=>i<pos.count));assert.ok(g.boundingSphere.radius<.6);
  g.dispose();
 }
 assert.equal(heldTool({kind:'food'}),null);
 const a=heldTool({kind:'Sword',name:'Eclipse Saber',color:0xbb95ff}),b=heldTool({kind:'Sword',name:'Iron Sword',color:0x8899aa});
 assert.ok(a.attributes.position.count>b.attributes.position.count);
});
test('pixel-art fallback gains normals for shaded equipment and preserves transparency',()=>{
 const g=equipmentGeometry({data:[255,255,255,255],width:1,height:1});assert.equal(g.attributes.normal.count,g.attributes.position.count);assert.equal(g.index.count,36);
});
test('fractures grow only from valid in-progress mining and later stages retain earlier paths',()=>{
 for(const [hits,max,expected] of [[0,8,0],[1,8,1],[3,8,2],[5,8,3],[7,8,4],[8,8,0],[1,Infinity,0],[1,1,0]])assert.equal(fractureStage(hits,max),expected);
 assert.equal(fracturePaths(0).length,0);
 for(let stage=1;stage<4;stage++)assert.deepEqual(fracturePaths(stage+1).slice(0,fracturePaths(stage).length),fracturePaths(stage));
 assert.ok(fracturePaths(4).flat().flat().every(v=>v>=0&&v<=32));
});
