import test from 'node:test';
import assert from 'node:assert/strict';
import {items} from '../src/items.js';
import {provisionArt,provisionGeometry} from '../src/provision-art.js';
test('all registered foods, drinks and caught fish have original shared bounded solid art',()=>{
 const list=items.filter(i=>i.category==='Food'||['Milk Bucket','Water Bottle','River Trout','Silverfin'].includes(i.name));
 assert.equal(list.length,32);
 for(const {name} of list){
  const art=provisionArt(name);assert.ok(art,name);assert.equal(art,provisionArt(name));
  const g=art.geometry,a=g.boundingBox;assert.equal(g.index,null,name);
  assert.ok(g.attributes.position.count/3<=400,name);
  assert.equal(g.attributes.color.count,g.attributes.position.count);assert.ok([...g.attributes.normal.array].every(Number.isFinite),name);
  for(const k of ['x','y','z'])assert.ok(a.min[k]>=-.5&&a.max[k]<=.5,name+' '+k);
  assert.ok(a.max.z-a.min.z>.06,name);
 }
 assert.equal(provisionArt('String'),null);assert.equal(provisionGeometry('Unknown'),null);
});
