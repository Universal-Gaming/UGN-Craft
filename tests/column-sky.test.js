import test from 'node:test';
import assert from 'node:assert/strict';
import {skyColumns,skyBlocking,caveSkyFactor,SKY_SIZE} from '../src/column-sky.js';
test('sky columns track opaque roofs and exact removal, cross negative chunk seams and wrap safely',()=>{
 const blocks=[{name:'Stone'},{name:'Oak Leaves'},{name:'Glass'},{name:'Water'},{name:'Oak Slab',shape:'slab'}],field=skyColumns();
 assert.equal(field.bytes.length,SKY_SIZE**2);
 const batch=new Map([[0,[[0,19,0],[0,4,0],[15,2,0]]],[1,[[0,35,0]]],[2,[[1,18,0]]],[3,[[2,18,0]]],[4,[[3,18,0]]]]);
 field.update(0,0,batch,blocks);assert.equal(field.height(0,0),19);assert.equal(field.height(15,0),2);
 for(const x of [1,2,3])assert.equal(field.height(x,0),null);
 field.update(-1,0,new Map([[0,[[-1,12,0]]]]),blocks);assert.equal(field.height(-1,0),12);
 field.update(0,0,new Map([[0,[[0,4,0]]]]),blocks);assert.equal(field.height(0,0),4);
 field.update(10,0,new Map([[0,[[160,8,0]]]]),blocks);assert.equal(field.remove(0,0),false);assert.equal(field.height(160,0),8);
 assert.equal(field.remove(10,0),true);assert.equal(field.height(160,0),null);
 assert.equal(skyBlocking({name:'Blue Ice'}),false);
});
test('approximate sky light leaves exposed top unchanged and softens covered rock without extinguishing it',()=>{
 assert.equal(caveSkyFactor(null,0),1);assert.equal(caveSkyFactor(18,18.5),1);
 assert.ok(caveSkyFactor(18,16)<1);assert.ok(caveSkyFactor(18,16)>caveSkyFactor(18,9));
 assert.equal(caveSkyFactor(18,9),.38);assert.equal(caveSkyFactor(18,25),1);
});
