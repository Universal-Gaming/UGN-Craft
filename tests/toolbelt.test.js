import test from 'node:test';
import assert from 'node:assert/strict';
import {selectedToolbelt} from '../src/toolbelt.js';
test('quick bar readout is derived from existing stock and wear without mutation',()=>{
 const stock=new Map([['Iron Pickaxe',1],['Cobble',7]]),wear=new Map([['Iron Pickaxe',230]]);
 assert.deepEqual(selectedToolbelt('Iron Pickaxe',stock,wear,true),{label:'Iron Pickaxe',detail:'8% condition · 20/250 uses',critical:true});
 assert.equal(selectedToolbelt('Cobble',stock,wear,true).detail,'7 carried');
 assert.deepEqual(selectedToolbelt('Diamond',stock,wear,true),{label:'Empty hand',detail:'',critical:false});
 assert.deepEqual(selectedToolbelt(null,stock,wear,true),{label:'Empty hand',detail:'',critical:false});
 assert.equal(selectedToolbelt('Diamond',stock,wear,false).detail,'');
 assert.deepEqual([...stock],[['Iron Pickaxe',1],['Cobble',7]]);assert.deepEqual([...wear],[['Iron Pickaxe',230]]);
});

test('selected ration preview uses exact known nutrition and meal effect without consuming inventory',()=>{
 const stock=new Map([['Bread',2],['Mooncap Soup',1]]);const wear=new Map();
 assert.equal(selectedToolbelt('Bread',stock,wear,true,{name:'Bread',category:'Food'}).detail,'2 carried · +5 food');
 assert.equal(selectedToolbelt('Mooncap Soup',stock,wear,true,{name:'Mooncap Soup',category:'Food'}).detail,'1 carried · +6 food · Guard');assert.deepEqual([...stock],[['Bread',2],['Mooncap Soup',1]]);
});
