import {hotbarLayouts} from '../src/hotbar-layouts.js';
import test from 'node:test';
import assert from 'node:assert/strict';
const entries=['Grass','Iron Axe','Wild bloom'].map(name=>({name}));
const read=s=>hotbarLayouts(s,entries,n=>n!=='Wild bloom');
test('legacy hotbar loads as A and both slot selections survive reload',()=>{
 const saved={active:1,slots:['Grass','Iron Axe',...Array(7).fill(null)]};
 const model=read(saved),a=model.initial;
 assert.deepEqual(a.slots.slice(0,2),[0,1]);
 const b=model.swap(a);
 assert.ok(b.slots.every(n=>n===null));
 b.slots[6]=1;b.active=6;
 const snapshot=model.snapshot(b);
 assert.deepEqual(snapshot.reserve,saved);
 const restored=read(JSON.parse(JSON.stringify(snapshot)));
 assert.equal(restored.current,'B');
 assert.equal(restored.initial.active,6);
 assert.equal(restored.initial.slots[6],1);
 assert.deepEqual(restored.swap(restored.initial),a);
 assert.equal(restored.current,'A');
});
test('restricted, unknown and malformed saved entries cannot create items',()=>{
 const model=read({layout:'X',slots:['Wild bloom','Unknown','Grass',...Array(6)],active:2.5,reserve:{slots:[0]}});
 assert.equal(model.current,'A');
 assert.deepEqual(model.initial.slots.slice(0,3),[null,null,0]);
 assert.equal(model.initial.active,0);
 assert.ok(model.swap(model.initial).slots.every(x=>x===null));
 assert.equal(read(null).initial,null);
});
