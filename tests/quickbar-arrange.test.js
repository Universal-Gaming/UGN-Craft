import test from 'node:test';
import assert from 'node:assert/strict';
import {moveQuickSlot,fillQuickSlots} from '../src/quickbar-arrange.js';
const blank=()=>Array(9).fill(null);
test('two-tap reorder swaps or moves slot references and follows the selected item',()=>{
 const a=[1,2,...blank().slice(2)];const moved=moveQuickSlot(a,0,0,1);
 assert.deepEqual(moved,{slots:[2,1,...blank().slice(2)],active:1});assert.equal(a[0],1);
 const empty=moveQuickSlot(moved.slots,moved.active,1,8);assert.equal(empty.slots[8],1);assert.equal(empty.slots[1],null);assert.equal(empty.active,8);
 const select=moveQuickSlot(a,1,0,1);assert.equal(select.active,0);
 assert.equal(moveQuickSlot(a,0,2,1),null);assert.equal(moveQuickSlot(a,0,-1,3),null);assert.equal(moveQuickSlot(a,0,0,0),null);
});
test('fill uses only allowed carried items, avoids duplicates and preserves occupied slots and stock',()=>{
 const entries=[{name:'Stone',category:'Building'},{name:'Pickaxe',category:'Tools'},{name:'Bread',category:'Food'},{name:'Copper',category:'Resources'},{name:'Hidden',internal:true,category:'Tools'},{name:'Excluded',category:'Tools'},{name:'Ghost',temporary:true,category:'Tools'},{name:'Bread',category:'Food'}];
 const stock=new Map([['Stone',10],['Pickaxe',1],['Bread',3],['Copper',0],['Hidden',1],['Excluded',1],['Ghost',1]]);
 const a=blank();a[4]=0;const before=[...stock];
 const result=fillQuickSlots(a,entries,stock,n=>n!=='Excluded',i=>entries[i].category);
 assert.deepEqual(result,{slots:[1,2,null,null,0,null,null,null,null],added:2});assert.deepEqual([...stock],before);assert.equal(a[0],null);
 assert.equal(fillQuickSlots(result.slots,entries,stock,()=>false,i=>entries[i].category).added,0);
});
