import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,tile,cartographer} from '../src/cartography.js';
test('map visits persist across negative chunk boundaries and preserve pins',()=>{
 const a=chart();assert.ok(a.visit({x:-1,z:0}));assert.ok(a.seen.has('-1,0'));assert.ok(!a.visit({x:-1,z:0}));
 assert.equal(tile(-9,9),'-2,1');a.mark('Home',{x:4.1,z:-8});
 const b=chart(JSON.parse(JSON.stringify(a.snapshot())));assert.deepEqual(a.snapshot(),b.snapshot());b.remove(b.pins[0]);assert.equal(b.target,null);
});
test('map pins are bounded, reject invalid positions, and update by name',()=>{
 const a=chart(null);assert.ok(!a.mark('Bad',{x:NaN,z:0}));
 for(let i=0;i<12;i++)assert.ok(a.mark(String(i),{x:i,z:i}));
 assert.ok(!a.mark('full',{x:1,z:2}));assert.ok(a.mark('1',{x:10,z:20}));assert.equal(a.pins.length,12);
 assert.equal(cartographer(42,{wild:true})(0,10).name,'Mooncap Hollow');
});
import {discoveries} from '../src/discoveries.js';
test('discovery XP and fourth-region bonus pay once across reloads',()=>{
 const a=discoveries();assert.equal(a.enter('sun'),5);assert.equal(a.enter('sun'),0);
 a.enter('sea');a.enter('sky');const b=discoveries([...a.found]);assert.equal(b.enter('sun'),0);assert.equal(b.enter('moon'),25);assert.equal(b.enter('moon'),0);
});
