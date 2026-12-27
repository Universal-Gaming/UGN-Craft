import test from 'node:test';
import assert from 'node:assert/strict';
import {hearth,hearthDuration} from '../src/hearth.js';
const recipe={output:'Cooked Salmon',count:1,ingredients:{'River Trout':1,Coal:1}};
function setup(){
 const stock=new Map([['River Trout',5],['Coal',5]]),sites=new Set(['a','b']);
 return {stock,sites,oven:hearth({stock,valid:p=>sites.has(p)})};
}
test('one batch runs across station menus, then completes exactly once',()=>{
 const {stock,oven}=setup();assert.equal(oven.start('a',recipe,4,0),true);
 assert.equal(oven.start('b',recipe,1,0),false);
 assert.equal(oven.advance(2999),null);assert.equal(stock.get('Coal'),5);
 assert.ok(oven.progress(2999).fraction>0);
 assert.equal(oven.advance(hearthDuration(4)).type,'done');
 assert.equal(stock.get('Coal'),1);assert.equal(stock.get('River Trout'),1);
 assert.equal(stock.get('Cooked Salmon'),4);assert.equal(oven.advance(999999),null);
});
test('cancel, missing furnace, or changed ingredients give no free output and spend nothing',()=>{
 const {stock,sites,oven}=setup();
 oven.start('a',recipe,4,0);assert.equal(oven.cancel().type,'cancelled');
 assert.equal(stock.get('Coal'),5);
 oven.start('a',recipe,4,0);sites.delete('a');assert.equal(oven.advance(10000).type,'missing');
 oven.start('b',recipe,4,0);stock.set('Coal',3);
 assert.equal(oven.advance(10000).type,'shortage');
 assert.equal(stock.get('River Trout'),5);assert.equal(stock.get('Coal'),3);
 assert.equal(stock.get('Cooked Salmon'),undefined);
});
test('invalid counts, missing furnaces, and unaffordable batches cannot start',()=>{
 const {oven}=setup();
 for(const n of [0,1.5,6,Infinity,-1])assert.equal(oven.start('a',recipe,n,0),false);
 assert.equal(oven.start('c',recipe,1,0),false);
 assert.equal(oven.start('a',recipe,1,NaN),false);
 assert.equal(oven.busy,false);
});
