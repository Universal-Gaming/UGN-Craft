import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {generateChunk,blocks} from '../src/world.js';
import {underdeepFloor,underdeepColumn,underdeepCell,underdeepEntrance} from '../src/underdeep.js';
import {climateMap} from '../src/climate.js';
import {safePosition,validCheckpoint} from '../src/checkpoint.js';
import {normalizeWorld} from '../src/world-library.js';
import {readWorldBackup,createWorldBackup,restoreWorldBackup} from '../src/world-vault.js';
import {worldLibraryKey,worldStateKey} from '../src/world-state.js';
import {solveFlows} from '../src/mechanics.js';
const legacy={
 classic:'9ab8f7eb611d3e36af217af8fb5b7ba995ad6a53074fda2c5e3f134ca41374c6',
 frontier:'a2912193519793274322b29c6e79049e786c4da261a185b6857966dfd6e8aa62',
 living:'70cf3b535e4800cceb009dd16a4f74d40b3ded8171cabebdf1b3ca76de4cc27b',
 wilds:'94cd2f21a0a955ce9913648c785ca25e46b3f54c91000f6b7e0a1e4671df21ac',
 vaults:'94cd2f21a0a955ce9913648c785ca25e46b3f54c91000f6b7e0a1e4671df21ac'
};
test('all older preset samples keep exact original terrain, including iteration order',()=>{
 for(const [preset,expected] of Object.entries(legacy)){
  const h=createHash('sha256');for(const [x,z] of [[0,0],[-2,3],[5,-4]])h.update(JSON.stringify([...generateChunk(42,x,z,preset)]));
  assert.equal(h.digest('hex'),expected,preset);
 }
});
test('Underdeep generation is deterministic, exposes rare deep ore and keeps a continuous bedrock floor',()=>{
 const seed=42,hist=new Map();let passable=0,oldBedrock=0,deepAir=0;
 for(const [cx,cz] of [[0,0],[-1,0],[1,0],[0,-1],[0,1],[-2,3]]){
  const world=generateChunk(seed,cx,cz,'underdeep');
  assert.deepEqual(world,generateChunk(seed,cx,cz,'underdeep'));
  for(let x=cx*16;x<cx*16+16;x++)for(let z=cz*16;z<cz*16+16;z++){
   assert.equal(blocks[world.get([x,underdeepFloor,z].join(','))].name,'Bedrock');
   if(blocks[world.get([x,-10,z].join(','))]?.name==='Bedrock')oldBedrock++;
   for(let y=-16;y<-10;y++){
    const name=blocks[world.get([x,y,z].join(','))]?.name;
    if(!name)deepAir++;else hist.set(name,(hist.get(name)||0)+1);
    if(safePosition(world,blocks,[x,y+.12,z]))passable++;
   }
  }
  for(const [pos,id] of world){const [x,y,z]=pos.split(',').map(Number);assert.ok(x>=cx*16&&x<cx*16+16&&z>=cz*16&&z<cz*16+16);assert.ok(y>=underdeepFloor&&blocks[id]);}
 }
 assert.equal(oldBedrock,0);assert.ok(deepAir>200);assert.ok(passable>25);
 assert.ok(hist.get('Diamond Ore')>0);assert.ok(hist.get('Iron Ore')>hist.get('Diamond Ore')*4);
 assert.ok(validCheckpoint({position:[0,-14,0],yaw:0,pitch:0,day:.25}));
});
test('global cave field agrees at chunk edges and entrances descend in one-block steps',()=>{
 const seed=42,sample=climateMap(seed);let entrances=0;
 for(const [x,z] of [[-17,0],[-16,0],[-1,15],[0,16],[15,0],[16,0]]){
  const world=generateChunk(seed,Math.floor(x/16),Math.floor(z/16),'underdeep'),h=sample(x,z).h,col=underdeepColumn(seed,x,z,h,sample);
  for(let y=underdeepFloor;y<h-2;y++){
   const expected=underdeepCell(seed,x,y,z,col),actual=blocks[world.get([x,y,z].join(','))]?.name??null;
   assert.equal(actual,expected);
  }
 }
 for(let x=-96;x<96;x++)for(let z=-96;z<96;z++){
  const e=underdeepEntrance(seed,x,z,sample);if(!e)continue;entrances++;
  const next=underdeepEntrance(seed,x+1,z,sample);if(next&&next.step===e.step+1)assert.ok(e.floor-next.floor>=0&&e.floor-next.floor<=1);
 }
 assert.ok(entrances>0);
});
test('Underdeep named worlds and deep checkpoints roundtrip through backup without altering another world',()=>{
 const record=normalizeWorld({id:'underdeep-test',name:'Beneath',seed:42,mode:'survival',preset:'underdeep',size:'256'});
 assert.equal(record.preset,'underdeep');
 const values=new Map([[worldLibraryKey,JSON.stringify([record])]]);
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 const checkpoint=JSON.stringify({position:[0,-14,0],yaw:0,pitch:0,day:.25});
 values.set(worldStateKey(record,'checkpoint-v1'),checkpoint);
 const backup=createWorldBackup(storage,record.id);assert.equal(backup.ok,true);
 assert.equal(readWorldBackup(backup.text).world.preset,'underdeep');
 const copy=restoreWorldBackup(storage,backup.text,'restored-underdeep');assert.equal(copy.ok,true);
 assert.equal(copy.world.preset,'underdeep');assert.equal(values.get(worldStateKey(copy.world,'checkpoint-v1')),checkpoint);
 assert.equal(values.get(worldStateKey(record,'checkpoint-v1')),checkpoint);
});
test('deep fluids respect opt-in floor while existing presets keep their old flow limit',()=>{
 const read=k=>k==='0,-10,0'?'Water':null;
 assert.equal(solveFlows(['0,-10,0'],read,()=>true,()=>18).size,0);
 const deep=solveFlows(['0,-10,0'],read,k=>+k.split(',')[1]>=-17,()=>18,-17);
 assert.equal(deep.get('0,-17,0'),'Flowing Water');assert.equal(deep.has('0,-18,0'),false);
});
