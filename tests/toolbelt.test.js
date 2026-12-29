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

test('food details appear in the survival toolbelt without changing creative catalog',()=>{const stock=new Map([['Bread',3]]);assert.equal(selectedToolbelt('Bread',stock,new Map(),true).detail,'3 carried · +5 food · +2 reserve');assert.equal(selectedToolbelt('Bread',stock,new Map(),false).detail,'');});

test('armor integrity appears in the quick bar while tool wear remains separate',()=>{
 const stock=new Map([['Iron Helmet',1]]),wear=new Map([['Iron Helmet',2]]),integrity=new Map([['Iron Helmet',76]]);
 assert.deepEqual(selectedToolbelt('Iron Helmet',stock,wear,true,integrity),{label:'Iron Helmet',detail:'5% integrity · 4/80',critical:true});
 assert.deepEqual(selectedToolbelt('Iron Helmet',stock,wear,false,integrity),{label:'Iron Helmet',detail:'',critical:false});
 assert.equal(integrity.get('Iron Helmet'),76);
});
