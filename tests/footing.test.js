import {supported,safeAxis} from '../src/footing.js';
import assert from 'node:assert/strict';
import test from 'node:test';
test('edge guard works on positive and negative corners without jumping gaps',()=>{
 for(const sign of [-1,1])for(const center of [-20,0,18]){
  const p={x:center,y:2.12,z:center};
  const solid=(x,y,z)=>y===0&&(x===center||x===center+sign*2)&&z===center;
  for(const axis of ['x','z']){
   p[axis]+=safeAxis(p,axis,sign*3,solid);
   assert.ok(Math.abs(p[axis]-center)>.6&&Math.abs(p[axis]-center)<.75);
   assert.ok(supported(p,solid));
  }
 }
});
test('extending a bridge restores movement while empty air cannot provide footing',()=>{
 const p={x:.7,y:2.15,z:0};
 assert.equal(supported(p,()=>false),false);
 assert.equal(safeAxis(p,'x',.5,(x,y,z)=>y===0&&z===0&&[0,1].includes(x)),.5);
});
