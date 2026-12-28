import test from 'node:test';
import assert from 'node:assert/strict';
import {drawPlant} from '../src/plants.js';
import {extraBlocks as blocks} from '../src/registry.js';
function tile(name,color){
 const pixels=Array(256).fill(null);
 const ctx={fillStyle:null,fillRect(x,y,w,h){
  assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=16&&y+h<=16,name+' bounds');
  assert.match(this.fillStyle,/^#[0-9a-f]{6}$/i);
  for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++)pixels[b*16+a]=this.fillStyle;
 }};
 drawPlant(ctx,name,color);return pixels;
}
test('Wildlight plant art remains rooted, transparent, deterministic and in bounds',()=>{
 const list=blocks.filter(b=>b.shape==='plant'&&!b.texture);
 assert.ok(list.length>=25);
 for(const b of list){
  const p=tile(b.name,b.color),used=p.filter(Boolean);
  assert.ok(used.length>=12&&used.length<190,b.name);
  assert.ok(p.slice(240).some(Boolean),b.name+' rooted');
  assert.deepEqual(p,tile(b.name,b.color));
  assert.ok(new Set(used).size>=3,b.name);
 }
});
test('meadow species have different silhouettes independent of pigment',()=>{
 const names=['Dandelion','Poppy','Cornflower','Allium','Fern','Short Grass','Red Tulip','Blue Orchid','Brown Mushroom'];
 const masks=names.map(n=>tile(n,0xa5835f).map(p=>p?'1':'0').join(''));
 assert.equal(new Set(masks).size,names.length);
});
