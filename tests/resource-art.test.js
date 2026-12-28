import test from 'node:test';
import assert from 'node:assert/strict';
import {items} from '../src/items.js';
import {resourceArt,resourceGeometry} from '../src/resource-art.js';
test('every registered non-food supply has original bounded solid art',()=>{
 const names=items.filter(i=>i.category==='Resources'&&!['Water Bottle','River Trout','Silverfin'].includes(i.name)).map(i=>i.name);
 assert.equal(names.length,45);
 for(const name of names){const art=resourceArt(name);assert.ok(art,name);assert.equal(art,resourceArt(name));const g=art.geometry,a=g.boundingBox;
  assert.equal(g.index,null);assert.ok(g.attributes.position.count/3<=400,name);assert.equal(g.attributes.color.count,g.attributes.position.count);
  assert.ok(g.attributes.position.array.every(Number.isFinite)&&g.attributes.normal.array.every(Number.isFinite),name);
  for(const k of ['x','y','z'])assert.ok(a.min[k]>=-.5&&a.max[k]<=.5,name+' '+k);
  assert.ok(a.max.z-a.min.z>.06,name);
 }
 assert.equal(resourceArt('Bread'),null);assert.equal(resourceGeometry('Unknown'),null);
});
