import test from 'node:test';import assert from 'node:assert/strict';
import {commissions,commissionBook} from '../src/commissions.js';
import {recipes,smelting} from '../src/recipes.js';
import {fishNames} from '../src/tidecast.js';
test('every commission has original named goals tied to obtainable recipe outputs or real fish',()=>{
 const outputs=new Set([...recipes,...smelting].map(r=>r.output));
 assert.equal(new Set(commissions.map(c=>c.id)).size,commissions.length);
 for(const c of commissions)for(const t of c.tasks){
  assert.ok(t.target>0&&t.names.length>0);
  assert.ok(t.names.every(n=>(t.event==='catch'?fishNames.includes(n):outputs.has(n))),t.label);
 }
});
test('events only after accepting one commission, capped progress and no duplicate completion',()=>{
 const book=commissionBook();
 assert.equal(book.record('craft','Torch',100),null);
 assert.equal(book.accept('invalid'),false);assert.equal(book.accept('lights'),true);assert.equal(book.accept('forge'),false);
 assert.equal(book.record('collect','Torch',100),null);
 assert.equal(book.record('craft','Torch',-1),null);
 assert.deepEqual(book.record('craft','Torch',100),{complete:false});
 assert.deepEqual(book.counts,[8,0]);
 assert.equal(book.record('craft','Lantern',1).complete,false);
 assert.deepEqual(book.record('craft','Lantern',1),{complete:true,id:'lights',name:'Lanternwright'});
 assert.equal(book.active,null);assert.equal(book.total,1);
 assert.equal(book.record('craft','Lantern',100),null);assert.equal(book.total,1);
 assert.equal(book.accept('lights'),true);assert.deepEqual(book.counts,[0,0]);
 assert.equal(book.total,1);
});
test('incomplete progress, tracking and repeatable stamp history round trip',()=>{
 let book=commissionBook();book.accept('waters');book.record('catch','River Trout',2);book.setTrack(false);
 book=commissionBook(JSON.parse(JSON.stringify(book.snapshot())));
 assert.deepEqual(book.counts,[2,0]);assert.equal(book.track,false);
 assert.equal(book.record('collect','Silverfin',1),null);
 book.record('catch','Silverfin');book.record('craft','Cooked Cod',2);
 assert.equal(book.total,1);assert.equal(book.distinct,1);
 book.accept('forge');book.record('craft','Iron Ingot',4);book.record('craft','Copper Ingot',4);
 assert.equal(book.total,2);assert.equal(book.distinct,2);assert.equal(book.last,'forge');
 book.accept('rations');book.record('craft','Bread',2);book.abandon();
 assert.equal(book.active,null);assert.equal(book.total,2);
 assert.equal(book.accept('rations'),true);assert.deepEqual(book.counts,[0,0]);
});
test('malformed saved values are clamped and never grant an implicit completion',()=>{
 const book=commissionBook({active:'lights',counts:[999,-3],finished:{lights:-1,forge:Infinity,rations:'8',waters:1},track:'true',last:'forge'});
 assert.deepEqual(book.counts,[8,0]);assert.equal(book.total,1);
 assert.equal(book.track,false);assert.equal(book.last,null);
 const complete=commissionBook({active:'lights',counts:[8,2],finished:{}});
 assert.equal(complete.active,null);assert.equal(complete.total,0);
});
import {collection,equipped} from '../src/trail-colors.js';
test('commission cosmetics reflect local stamps and distinct completed types only',()=>{
 const none=collection({},false);assert.ok(!none.some(c=>c.id==='dispatch'||c.id==='starlancer'));
 const incomplete=collection({commissionStamps:9,commissionTypes:2},false);
 assert.equal(equipped(incomplete,'dispatch').id,'nova');assert.equal(equipped(incomplete,'starlancer').id,'nova');
 const done=collection({commissionStamps:10,commissionTypes:3},false);
 assert.equal(equipped(done,'dispatch').id,'dispatch');assert.equal(equipped(done,'starlancer').id,'starlancer');
});
