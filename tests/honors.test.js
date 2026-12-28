import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldHonors} from '../src/honors.js';
import {collection,equipped} from '../src/trail-colors.js';
test('existing atlas, sightings and Tidecast stats count; honors have independent requirements',()=>{
 const ledger=fieldHonors();
 const ctx={regions:2,sites:2,species:4,fish:{'River Trout':5,Silverfin:1}};
 assert.deepEqual(ledger.stats(ctx),{honorTrail:3,honorTide:2,honorForge:0});
 assert.equal(ledger.record('collect','Cooked Salmon',3),false);
 assert.equal(ledger.record('craft','Cooked Salmon',3),true);
 assert.equal(ledger.stats(ctx).honorTide,3);
 assert.equal(ledger.record('craft','Cooked Salmon',1),false);
 assert.equal(ledger.stats({...ctx,fish:{'River Trout':6}}).honorTide,2);
});
test('artificer tracks distinct actual outputs and successful repairs only, bounded across reload',()=>{
 const ledger=fieldHonors();
 assert.equal(ledger.record('craft','Made up output',10),false);
 assert.equal(ledger.record('repair','Iron Helmet'),false);
 assert.equal(ledger.record('repair','Iron Pickaxe',3),false);
 for(const name of ['Oak Planks','Stick','Torch','Bread','Chest','Iron Pickaxe','Furnace','Iron Ingot'])assert.equal(ledger.record('craft',name,name==='Iron Ingot'?6:1),true);
 for(let i=0;i<3;i++)assert.equal(ledger.record('repair','Iron Pickaxe'),true);
 assert.equal(ledger.record('repair','Iron Pickaxe'),false);
 assert.equal(ledger.stats({}).honorForge,3);
 assert.deepEqual(fieldHonors(ledger.snapshot()).snapshot(),ledger.snapshot());
});
test('malformed history and context cannot unlock honors, saved values are capped',()=>{
 const book=fieldHonors({crafts:['fake','Bread','Bread'],repairs:-4,cooked:999,metal:Infinity});
 assert.deepEqual(book.snapshot(),{crafts:['Bread'],repairs:0,cooked:3,metal:0});
 assert.deepEqual(book.stats({sites:-10,species:Infinity,regions:'2',fish:{'River Trout':'6',Silverfin:-10}}),{honorTrail:0,honorTide:1,honorForge:0});
});
test('all three original colors are locked separately and retain classic world compatibility',()=>{
 const stats={honorTrail:3,honorTide:2,honorForge:0};
 const list=collection(stats,false);
 assert.equal(equipped(list,'solstice').id,'solstice');
 assert.equal(equipped(list,'abyssal').id,'nova');assert.equal(equipped(list,'foundry').id,'nova');
 const complete=collection({honorTrail:3,honorTide:3,honorForge:3},false);
 assert.equal(equipped(complete,'abyssal').id,'abyssal');assert.equal(equipped(complete,'foundry').id,'foundry');
 assert.ok(!collection({},false).some(c=>c.id==='foundry'));
});
