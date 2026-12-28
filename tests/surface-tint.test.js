import test from 'node:test';
import assert from 'node:assert/strict';
import {grassTint,leafLight} from '../src/surface-tint.js';
import {surfaceArt} from '../src/surface-art.js';
import {terrainTile} from '../src/terrain-art.js';
test('meadow tint is bounded, deterministic and consistent across chunk seams',()=>{
 const a=grassTint(42),b=grassTint(42);
 for(let x=-40;x<=40;x++)for(let z=-18;z<=18;z++){
  const rgb=a(x,z);assert.ok(rgb.every(v=>v>.77&&v<1.25));assert.deepEqual(rgb,b(x,z));
  if(x%16===0)assert.ok(rgb.every((v,i)=>Math.abs(v-a(x-1,z)[i])<.17));
 }
});
test('moisture alters the color subtly and canopy tips are lighter',()=>{
 const dry=grassTint(42,()=>({wet:0})),wet=grassTint(42,()=>({wet:1}));
 assert.ok(dry(0,0)[0]>wet(0,0)[0]);assert.ok(dry(0,0)[2]<wet(0,0)[2]);
 assert.ok(leafLight(42,1,2,3,true)>leafLight(42,1,2,3,false));
});
test('instance palette respects player edits and existing wild canopy',()=>{
 const blocks=[{name:'Grass'},{name:'Oak Leaves'},{name:'Stone'}],world=new Map(),edits=new Map([['0,1,0',0]]),values=[];
 const mesh={setColorAt(i,c){values[i]=[c.r,c.g,c.b]}};
 surfaceArt(42,world,edits,blocks,false)(mesh,0,[[0,1,0],[1,1,0]]);
 assert.deepEqual(values[0],[1,1,1]);assert.notDeepEqual(values[1],[1,1,1]);
 values.length=0;surfaceArt(42,world,edits,blocks,true)(mesh,1,[[0,2,0]]);assert.equal(values.length,0);
 surfaceArt(42,world,edits,blocks,false)(mesh,1,[[0,2,0]]);assert.equal(values.length,1);
});
test('new turf limits large dark/light patches',()=>{
 const tile=terrainTile('Grass','top'),luma=c=>.21*(c>>16&255)+.72*(c>>8&255)+.07*(c&255),ls=tile.map(luma);
 assert.ok(Math.max(...ls)-Math.min(...ls)<70);
});
