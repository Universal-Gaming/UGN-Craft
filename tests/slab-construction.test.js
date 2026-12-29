import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {blocks,generateChunk} from '../src/world.js';
import {constructionDestination} from '../src/placement.js';
import {slabHalf,slabPieces,slabBaseName,isLocalBuildState} from '../src/slab-state.js';
import {baseItemName} from '../src/build-direction.js';
import {collisionBoxes,blockOverlapsPlayer,playerSupported} from '../src/player-collision.js';
import {miningRule} from '../src/mining.js';
import {displayName} from '../src/content-names.js';
import {validEdit} from '../server/world-state.js';
import {createWorldBackup,restoreWorldBackup} from '../src/world-vault.js';
import {worldStateKey,worldLibraryKey} from '../src/world-state.js';

const id=n=>blocks.findIndex(b=>b.name===n),block=n=>blocks[id(n)];
const normal=(x,y,z)=>({x,y,z}),right=normal(1,0,0),up=normal(0,1,0),down=normal(0,-1,0);
const ok=()=>true,compute=(w,p,n,y,selected='Oak Slab',o={})=>constructionDestination(w,blocks,p,n,y,id(selected),o.canPlace??ok,o.canPlaceShape??ok,o.limit??null,o.online??false);
const origin=[0,0,0],world=n=>new Map([['0,0,0',id(n)]]);
test('all 893 Preview 19.7 entries remain byte-for-byte unchanged; 36 unique hidden states append',()=>{
 assert.equal(blocks.length,929);
 assert.equal(createHash('sha256').update(JSON.stringify(blocks.slice(0,893))).digest('hex'),'8ac78197c0c7cdc6010c0d46212bc760bbb65eb30f1046e81f64b3d8684d2117');
 assert.equal(new Set(blocks.map(b=>b.name)).size,929);
 const variants=blocks.slice(893);
 for(const b of variants){assert.ok(b.internal&&isLocalBuildState(b));assert.equal(slabBaseName(b.name),b.baseName);assert.equal(baseItemName(b.name),b.baseName);assert.ok(id(b.baseName)<533);assert.equal(validEdit({pos:'0,1,0',name:b.name}),false);}
 assert.equal(variants.filter(b=>b.slabState==='upper').length,18);assert.equal(variants.filter(b=>b.slabState==='joined').length,18);
 for(const p of ['classic','frontier','living','wilds','vaults','underdeep'])assert.ok([...generateChunk(42,-2,3,p).values()].every(n=>n<533));
});
test('side hit height and horizontal normal choose the correct half, including the midpoint',()=>{
 const w=world('Stone'),cases=[[right,.2,'Oak Slab [Upper]',[1,0,0]],[right,-.2,'Oak Slab',[1,0,0]],[right,0,'Oak Slab',[1,0,0]],[up,.5,'Oak Slab',[0,1,0]],[down,-.5,'Oak Slab [Upper]',[0,-1,0]]];
 for(const [n,y,name,p] of cases){const d=compute(w,origin,n,y);assert.ok(d.ok);assert.deepEqual(d.target,p);assert.equal(d.placing,id(name));assert.equal(d.previewId,d.placing);assert.equal(d.merge,false);}
 assert.equal(compute(w,origin,right,NaN),null);
});
test('aiming at the exposed middle face fills the vacant half of either slab',()=>{
 for(const [name,n,ghost] of [['Oak Slab',up,'Oak Slab [Upper]'],['Oak Slab [Upper]',down,'Oak Slab']]){
  const w=world(name),d=compute(w,origin,n,0);
  assert.ok(d.ok&&d.merge);assert.equal(d.key,'0,0,0');assert.equal(d.placing,id('Oak Slab [Joined]'));assert.equal(d.previewId,id(ghost));assert.deepEqual([...w],[['0,0,0',id(name)]]);
 }
 assert.equal(compute(world('Oak Slab'),origin,down,-.5).key,'0,-1,0');
 assert.equal(compute(world('Oak Slab [Upper]'),origin,up,.5).key,'0,1,0');
});
test('adjacent half joins only its own material and missing half; no overwrite, no duplicate join',()=>{
 const w=world('Stone');
 for(const [existing,y,ok,merge] of [['Oak Slab',.2,true,true],['Oak Slab [Upper]',-.2,true,true],['Oak Slab',-.2,false,false],['Oak Slab [Upper]',.2,false,false],['Birch Slab',.2,false,false],['Oak Slab [Joined]',.2,false,false],['Stone',.2,false,false]]){
  w.set('1,0,0',id(existing));const before=[...w],d=compute(w,origin,right,y);
  assert.equal(d.ok,ok);assert.equal(d.merge,merge);
  if(merge)assert.equal(d.placing,id('Oak Slab [Joined]'));else assert.equal(d.reason,'Space occupied');
  assert.deepEqual([...w],before);
 }
 w.set('1,0,0',8);assert.ok(compute(w,origin,right,.2).ok);
});
test('boundary and accurate collision guard apply to every result including joins',()=>{
 const w=world('Oak Slab');
 const body={x:0,y:1.9,z:0}; // feet at .28, above lower slab but within joined block
 const guard=(x,y,z,b)=>!blockOverlapsPlayer(b,blocks[b],x,y,z,body);
 assert.equal(guard(0,0,0,id('Oak Slab')),true);
 assert.equal(guard(0,0,0,id('Oak Slab [Joined]')),false);
 assert.equal(compute(w,origin,up,0,'Oak Slab',{canPlaceShape:guard}).reason,'Too close to you');
 assert.equal(compute(w,origin,right,.2,'Oak Slab',{limit:1}).reason,'World boundary');
 assert.equal(compute(w,origin,normal(.7,0,.7),.2),null);
 assert.equal(compute(new Map(),origin,up,0),null);
});
test('hosted placement remains legacy regardless of aim; other blocks use the legacy placement guard',()=>{
 const w=world('Oak Slab');
 const online=compute(w,origin,up,0,'Oak Slab',{online:true,canPlaceShape:()=>false});assert.equal(online.key,'0,1,0');assert.equal(online.placing,id('Oak Slab'));assert.equal(online.merge,false);
 assert.ok(validEdit({pos:'0,1,0',name:'Oak Slab'}));
 const other=compute(w,origin,right,.2,'Oak Stairs [W]',{canPlace:()=>false});assert.equal(other.reason,'Too close to you');assert.equal(other.placing,id('Oak Stairs [W]'));
});
test('slab geometry bounds, full-height support and mining recovery match the canonical stack',()=>{
 const upper=block('Oak Slab [Upper]'),joined=block('Oak Slab [Joined]');
 assert.equal(slabHalf(upper),'upper');assert.equal(slabHalf(joined),null);
 assert.deepEqual(collisionBoxes(id(upper.name),upper),[[-.5,0,-.5,.5,.5,.5]]);
 assert.deepEqual(collisionBoxes(id(joined.name),joined),[[-.5,-.5,-.5,.5,.5,.5]]);
 assert.ok(playerSupported(world(upper.name),blocks,{x:0,y:2.12,z:0}));
 assert.equal(blockOverlapsPlayer(id(upper.name),upper,0,0,0,{x:0,y:-.19,z:0}),false);
 assert.equal(slabPieces(upper),1);assert.equal(slabPieces(joined),2);
 assert.equal(miningRule(upper,null).drop,'Oak Slab');
 assert.deepEqual(miningRule(joined,null),{...miningRule(block('Oak Slab'),null),count:2});
 assert.equal(miningRule(block('Stone Slab [Joined]'),null).drop,null);
 assert.equal(miningRule(block('Stone Slab [Joined]'),{name:'Iron Pickaxe',kind:'Pickaxe'}).count,2);
 assert.equal(displayName(upper.name),'Oak Slab · Upper half');assert.equal(displayName(joined.name),'Oak Slab · Joined');
});
test('named world backup retains upper and joined edits exactly',()=>{
 const w={id:'slab-fixture',name:'Build',seed:42,mode:'survival',size:'256',preset:'classic'};
 const entries=new Map([[worldLibraryKey,JSON.stringify([w])],[worldStateKey(w,'world-v5'),JSON.stringify([['1,2,3','Oak Slab [Upper]'],['2,2,3','Oak Slab [Joined]']])]]);
 const storage={getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,v),removeItem:k=>entries.delete(k)};
 const backup=createWorldBackup(storage,w.id);assert.ok(backup.ok);
 const restored=restoreWorldBackup(storage,backup.text,'slab-copy');assert.ok(restored.ok);
 assert.equal(storage.getItem(worldStateKey(restored.world,'world-v5')),storage.getItem(worldStateKey(w,'world-v5')));
});
