import test from 'node:test';
import assert from 'node:assert/strict';
import {items} from '../src/items.js';
import {gearArt} from '../src/gear-art.js';
test('all 65 equipment objects have solid cached art without changing item names',()=>{
 const list=items.filter(i=>['Tools','Combat','Armor'].includes(i.category)&&i.name!=='Milk Bucket');
 assert.equal(list.length,65);
 for(const {name} of list){const art=gearArt(name);assert.ok(art,name);assert.equal(art,gearArt(name));
  const g=art.geometry,b=g.boundingBox;assert.equal(g.index,null,name);assert.ok(g.attributes.position.count/3<=400,name);assert.equal(g.attributes.color.count,g.attributes.position.count);
  assert.ok(g.attributes.position.array.every(Number.isFinite)&&g.attributes.normal.array.every(Number.isFinite),name);
  for(const k of ['x','y','z'])assert.ok(b.min[k]>=-.5&&b.max[k]<=.5,name+' '+k);
 }
 assert.equal(gearArt('Milk Bucket'),null);assert.equal(gearArt('String'),null);
 assert.ok(gearArt('Iron Pickaxe').toolPose);assert.equal(gearArt('Iron Helmet').toolPose,false);
});
