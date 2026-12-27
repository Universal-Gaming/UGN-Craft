import test from 'node:test';
import assert from 'node:assert/strict';
import {equipmentGeometry,handPose} from '../src/equipment.js';
test('pixel extrusion removes shared faces and keeps transparent gaps',()=>{
 const geometry=alpha=>equipmentGeometry({width:alpha.length,height:1,data:alpha.flatMap(a=>[255,40,0,a])});
 assert.equal(geometry([255]).index.count,36);
 const g=geometry([255,255]);
 assert.equal(g.index.count,60);
 assert.equal(g.attributes.color.count,g.attributes.position.count);
 assert.equal(geometry([255,0,255]).index.count,72);
});
test('held gear stays to the right of the crosshair in portrait and landscape',()=>{
 for(const aspect of [.4,.462,.7,1,1.777,2.2]){
  const {scale,x}=handPose(aspect);
  assert.ok(x>.29*scale&&x<aspect*.7);
 }
});
