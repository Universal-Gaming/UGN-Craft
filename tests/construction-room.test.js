import test from 'node:test';
import assert from 'node:assert/strict';
import {blocks} from '../src/world.js';
import {CONSTRUCTION_VERSION,constructionRoomMode,constructionTransition,supportsConstruction} from '../src/construction-protocol.js';
import {checkConstruction,constructionReceipts} from '../server/construction.js';
import {constructionClient} from '../src/construction-client.js';
const b=n=>blocks.find(x=>x.name===n),token='12345678-1234-1234-1234-123456789abc';
test('room construction capability is pinned; saved variants require compatible new client',()=>{
 assert.ok(supportsConstruction({protocol:108,snapshot:1,construction:CONSTRUCTION_VERSION}));
 assert.equal(supportsConstruction({protocol:108,construction:1}),false);
 assert.equal(constructionRoomMode(undefined,false,true),true);
 assert.equal(constructionRoomMode(false,false,true),false);
 assert.equal(constructionRoomMode(undefined,false,false),false);
 assert.equal(constructionRoomMode(true,false,false),null);
 assert.equal(constructionRoomMode(undefined,true,false),null);
 assert.equal(constructionRoomMode(undefined,true,true,false),null);
 assert.equal(constructionRoomMode(undefined,false,true,false),false);
 assert.equal(constructionRoomMode(undefined,true,true),true);
});
test('server only allows actual matching construction transitions',()=>{
 assert.ok(constructionTransition('place',undefined,b('Oak Slab [Upper]')));
 assert.ok(constructionTransition('place',b('Water'),b('Oak Stairs [W]')));
 assert.equal(constructionTransition('place',undefined,b('Oak Slab [Joined]')),false);
 assert.equal(constructionTransition('place',undefined,b('Oak Door [S] (Open)')),false);
 assert.equal(constructionTransition('place',b('Stone'),b('Oak Stairs [W]')),false);
 assert.ok(constructionTransition('join',b('Oak Slab'),b('Oak Slab [Joined]')));
 assert.ok(constructionTransition('join',b('Oak Slab [Upper]'),b('Oak Slab [Joined]')));
 assert.equal(constructionTransition('join',b('Birch Slab'),b('Oak Slab [Joined]')),false);
 assert.ok(constructionTransition('toggle',b('Oak Door [E]'),b('Oak Door [E] (Open)')));
 assert.equal(constructionTransition('toggle',b('Oak Door [W]'),b('Oak Door [E] (Open)')),false);
 assert.ok(constructionTransition('mine',b('Oak Slab [Joined]'),undefined));
 assert.equal(constructionTransition('mine',b('Stone'),undefined),false);
});
test('compare-and-set refuses stale construction before touching terrain',()=>{
 const req={type:'build-edit',id:token,pos:'0,44,5',op:'join',expected:'Oak Slab',name:'Oak Slab [Joined]'};
 assert.equal(checkConstruction(req,()=> 'Oak Slab'),null);
 assert.match(checkConstruction(req,()=> 'Oak Slab [Joined]'),/Block changed/);
 assert.match(checkConstruction({...req,name:'Birch Slab [Joined]'},()=> 'Oak Slab'),/Invalid construction transition/);
 assert.match(checkConstruction({...req,pos:'00,44,5'},()=> 'Oak Slab'),/Invalid construction request/);
 assert.match(checkConstruction({...req,expected:'Invented'},()=> 'Oak Slab'),/Invalid construction request/);
});
test('receipts are bounded and room scoped; no receipt from another room',()=>{
 const ledger=constructionReceipts(1),a={status:'accepted'};
 ledger.record('a',token,a);assert.equal(ledger.get('a',token),a);assert.equal(ledger.get('b',token),undefined);
 ledger.record('b',token,a);assert.equal(ledger.get('a',token),undefined);
});
test('client waits for exact receipt, recovers after timeout without replay, settles once',()=>{
 const sent=[],results=[];let t=0,retries=0;
 const c=constructionClient({send:m=>{sent.push(m);return true},newId:()=>token,retry:()=>retries++,now:()=>t});
 assert.ok(c.start({op:'join',pos:'0,44,5',expected:'Oak Slab',name:'Oak Slab [Joined]'},m=>results.push(m)));
 assert.equal(c.start({},()=>{}),false);assert.equal(c.pending,true);
 c.receive({id:'wrong',status:'accepted'});assert.deepEqual(results,[]);
 t=5001;c.tick(true);assert.equal(retries,1);
 c.ready(true);assert.deepEqual(sent.map(m=>m.type),['build-edit','build-status']);
 const receipt={type:'build-receipt',id:token,status:'accepted'};c.receive(receipt);c.receive(receipt);
 assert.deepEqual(results,[receipt]);assert.equal(c.pending,false);
});
test('failed send clears pending, capability loss produces explicit unknown without replay',()=>{
 let send=false;const results=[];
 const c=constructionClient({send:()=>send,newId:()=>token,retry(){}});
 assert.equal(c.start({},m=>results.push(m)),false);assert.equal(c.pending,false);
 send=true;assert.ok(c.start({},m=>results.push(m)));c.ready(false);
 assert.equal(results[0].status,'unknown');assert.equal(c.pending,false);
});

import {checkBasicEdit} from '../server/construction.js';
test('ordinary terrain compare-and-set protects against simultaneous mining and placement',()=>{
 const mine={type:'build-edit',id:token,pos:'1,20,2',op:'mine-basic',expected:'Stone',name:null};
 assert.equal(checkBasicEdit(mine,()=> 'Stone',true),null);
 assert.match(checkBasicEdit(mine,()=>null,true),/Block changed/);
 assert.match(checkBasicEdit({...mine,expected:'Bedrock'},()=> 'Bedrock',true),/Invalid mining/);
 assert.match(checkBasicEdit({...mine,expected:'Chest'},()=> 'Chest',true),/Invalid mining/);
 const place={...mine,op:'place-basic',expected:null,name:'Dirt'};
 assert.equal(checkBasicEdit(place,()=>undefined,true),null);
 assert.match(checkBasicEdit(place,()=> 'Stone',true),/Block changed/);
 assert.match(checkBasicEdit({...place,expected:'Stone'},()=> 'Stone',true),/Invalid placement/);
 assert.match(checkBasicEdit({...place,name:'Oak Slab [Upper]'},()=>null,true),/Invalid terrain/);
});
