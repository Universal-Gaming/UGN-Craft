import test from 'node:test';
import assert from 'node:assert/strict';
import {hearth,hearthDuration,commitHearthBatch,HEARTH_LIMIT} from '../src/hearth.js';
const recipe={output:'Cooked Salmon',count:1,ingredients:{'River Trout':1,Coal:1}};
const iron={output:'Iron Ingot',count:1,ingredients:{'Raw Iron':1,Coal:1}};
function setup(extra={}){
 const stock=new Map([['River Trout',5],['Coal',5],['Raw Iron',5]]),sites=new Set(['a','b']);
 return {stock,sites,oven:hearth({stock,valid:p=>sites.has(p),...extra})};
}
test('FIFO jobs across stations allocate shared fuel, then finish once each',()=>{
 const {stock,oven}=setup();
 assert.equal(oven.start('a',recipe,4,0),true);
 assert.equal(oven.start('b',iron,2,0),false);
 assert.equal(oven.start('b',iron,1,10),true);
 assert.equal(oven.available(recipe),0);assert.equal(stock.get('Coal'),5);
 assert.equal(oven.snapshot(1000)[1].active,false);
 assert.deepEqual(oven.advance(2999),[]);
 const end=hearthDuration(4);
 assert.equal(oven.advance(end)[0].type,'done');assert.equal(stock.get('Coal'),1);
 assert.equal(stock.get('Cooked Salmon'),4);assert.equal(oven.snapshot(end)[0].fraction,0);
 assert.deepEqual(oven.advance(end+2999),[]);
 assert.equal(oven.advance(end+3000)[0].type,'done');assert.equal(stock.get('Coal'),0);
 assert.equal(stock.get('Iron Ingot'),1);assert.deepEqual(oven.advance(999999),[]);
});
test('four-job cap, cancellation by ID and soft allocations',()=>{
 const {stock,oven}=setup();
 for(let n=0;n<HEARTH_LIMIT;n++)assert.equal(oven.start('a',recipe,1,n),true);
 assert.equal(oven.start('a',recipe,1,5),false);assert.equal(oven.available(recipe),0);
 const rows=oven.snapshot(10);assert.equal(oven.cancel(rows[2].id,10).type,'cancelled');
 assert.equal(oven.available(recipe),2);assert.equal(stock.get('Coal'),5);
 assert.equal(oven.snapshot(10)[0].id,rows[0].id);
 assert.equal(oven.cancel(rows[0].id,100).type,'cancelled');
 assert.equal(oven.snapshot(100)[0].remaining,3000);
 assert.equal(oven.cancel(rows[0].id,100),null);
});
test('missing furnace removes only affected jobs and leaves supplies untouched',()=>{
 const {stock,sites,oven}=setup();
 oven.start('a',recipe,2,0);oven.start('b',iron,2,0);oven.start('a',iron,1,0);
 sites.delete('a');assert.deepEqual(oven.advance(500).map(e=>e.type),['missing','missing']);
 assert.equal(oven.snapshot(500)[0].remaining,hearthDuration(2));assert.equal(stock.get('Coal'),5);
 assert.equal(oven.advance(500+hearthDuration(2))[0].type,'done');assert.equal(stock.get('Coal'),3);
});
test('late wake processes at most one job; no speculative output funds the queue',()=>{
 const {stock,oven}=setup();
 oven.start('a',recipe,1,0);oven.start('a',recipe,1,0);
 const downstream={output:'Meal',count:1,ingredients:{'Cooked Salmon':1}};
 assert.equal(oven.start('a',downstream,1,0),false);
 assert.equal(oven.advance(100000).length,1);assert.equal(oven.snapshot(100000)[0].remaining,3000);
 assert.equal(stock.get('Cooked Salmon'),1);
});
test('spent ingredients, blocked recipes and rejected commits do not produce rewards',()=>{
 const {stock,oven}=setup();
 oven.start('a',recipe,4,0);stock.set('Coal',3);
 assert.equal(oven.advance(10000)[0].type,'shortage');assert.equal(stock.get('River Trout'),5);
 assert.equal(stock.get('Cooked Salmon'),undefined);
 const denied=setup({canRecipe:()=>false});assert.equal(denied.oven.start('a',recipe,1,0),false);
 const rejected=setup({complete:()=>({ok:false,reason:'changed'})});
 rejected.oven.start('a',recipe,1,0);assert.equal(rejected.oven.advance(3000)[0].type,'changed');
 assert.equal(rejected.stock.get('Coal'),5);
});
test('invalid counts, missing furnaces, bad recipes and timestamps are rejected',()=>{
 const {oven}=setup();
 for(const n of [0,1.5,6,Infinity,-1])assert.equal(oven.start('a',recipe,n,0),false);
 assert.equal(oven.start('c',recipe,1,0),false);assert.equal(oven.start('a',recipe,1,NaN),false);
 assert.equal(oven.start('a',{...recipe,ingredients:{Coal:0}},1,0),false);
 assert.equal(oven.busy,false);
});
function persistence(stock){
 let value=JSON.stringify([...stock]),writes=0;
 return {getItem(){return value},setItem(key,next){value=next;writes++},get writes(){return writes},set value(next){value=next},get value(){return value}};
}
test('completion persists debits and output in one stock write',()=>{
 const {stock}=setup(),storage=persistence(stock);
 assert.deepEqual(commitHearthBatch(storage,'key',stock,recipe,4),{ok:true});
 assert.equal(storage.writes,1);assert.equal(stock.get('Coal'),1);assert.equal(stock.get('Cooked Salmon'),4);
 assert.deepEqual(JSON.parse(storage.value),[...stock]);
});
test('save refusal and observed stale, malformed or duplicate persisted stock never grant output',()=>{
 const {stock}=setup(),before=[...stock],storage=persistence(stock);
 assert.deepEqual(commitHearthBatch({getItem:storage.getItem,setItem(){throw Error('quota')}},'key',stock,recipe,4),{ok:false,reason:'save'});
 for(const bad of ['[]','[["Coal",6]]','[["Coal",5],["Coal",5]]','null']){
  storage.value=bad;assert.deepEqual(commitHearthBatch(storage,'key',stock,recipe,4),{ok:false,reason:'changed'});
 }
 assert.deepEqual([...stock],before);assert.equal(storage.writes,0);
});
test('zero count normalization handles reloaded stock and fresh session has no queued grants',()=>{
 const {stock,oven}=setup(),storage=persistence(stock);
 oven.start('a',recipe,5,0);assert.equal(stock.get('Coal'),5);
 const reloaded=hearth({stock,valid:()=>true});assert.equal(reloaded.size,0);
 assert.equal(commitHearthBatch(storage,'key',stock,recipe,5).ok,true);
 stock.delete('Coal');stock.delete('River Trout');
 assert.equal(commitHearthBatch(storage,'key',stock,recipe,1).ok,false);
});
