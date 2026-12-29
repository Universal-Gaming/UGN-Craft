import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {BoxGeometry,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {blocks,generateChunk} from '../src/world.js';
import {facingTurn,nextFacing,variantName,canonicalName,baseItemName,directedGeometry,placementBlockId,placementFacing} from '../src/build-direction.js';
import {collisionBoxes,playerOverlaps,playerSupported} from '../src/player-collision.js';
import {connectionMask} from '../src/connected-builds.js';
import {signals,mechanics} from '../src/mechanics.js';
import {miningRule} from '../src/mining.js';
import {displayName} from '../src/content-names.js';
import {validEdit} from '../server/world-state.js';
import {createWorldBackup,restoreWorldBackup} from '../src/world-vault.js';
import {worldStateKey,worldLibraryKey} from '../src/world-state.js';
const id=n=>blocks.findIndex(b=>b.name===n),block=n=>blocks[id(n)];
test('every legacy block retains its numeric registry entry and the 360 variants are hidden and uniquely named',()=>{
 const prior=blocks.slice(0,533);
 assert.equal(createHash('sha256').update(JSON.stringify(prior)).digest('hex'),'f2e73e8a49c9c4ee2f1a32b30e3e53652c8391c22c792b2a485790cf22221acb');
 assert.equal(blocks.slice(0,893).length,893);assert.equal(new Set(blocks.map(b=>b.name)).size,blocks.length);
 for(const b of blocks.slice(533,893)){assert.ok(b.directional&&b.internal&&id(b.baseName)<533);assert.equal(canonicalName(b.name),b.baseName);}
 for(const p of ['classic','frontier','living','wilds','vaults','underdeep'])assert.ok([...generateChunk(42,-2,3,p).values()].every(n=>n<533));
});
test('cardinal direction follows the camera, manual cycle is bounded and online uses only legacy blocks',()=>{
 const chosen=id('Oak Stairs');
 const expected=['North','West','South','East'];
 for(let i=0;i<4;i++){
  const turn=facingTurn(i*Math.PI/2),placed=placementBlockId(blocks,chosen,i*Math.PI/2,null);
  assert.equal(turn,i);assert.equal(blocks[placed].turn,i);assert.match(displayName(blocks[placed].name),new RegExp(expected[i]));
  assert.equal(placementBlockId(blocks,chosen,i*Math.PI/2,null,true),chosen);
 }
 assert.equal(facingTurn(-Math.PI/2),3);assert.equal(facingTurn(2*Math.PI),0);
 assert.equal(placementFacing(blocks[chosen],0,3),3);assert.equal(placementFacing(block('Stone'),0,3),null);
 let lock=null;const cycle=[];for(let i=0;i<5;i++){lock=nextFacing(lock);cycle.push(lock)}assert.deepEqual(cycle,[0,1,2,3,null]);
});
test('rotated stair geometry and collision agree in each direction, including half-block standing surfaces',()=>{
 const slab=new BoxGeometry(1,.5,1).translate(0,-.25,0),top=new BoxGeometry(1,.5,.5).translate(0,.25,-.25);
 const shape=mergeGeometries([slab,top]);const geometry=directedGeometry({stairs:shape});
 for(let i=0;i<4;i++){
  const b=block(variantName('Oak Stairs',i)),n=id(b.name),w=new Map([['0,0,0',n]]);
  const high=[[0,-.35],[-.35,0],[0,.35],[.35,0]][i],low=high.map(v=>-v);
  assert.ok(playerSupported(w,blocks,{x:high[0],y:2.12,z:high[1]}));
  assert.ok(playerSupported(w,blocks,{x:low[0],y:1.62,z:low[1]}));
  assert.equal(playerOverlaps(w,blocks,{x:high[0],y:1.62,z:high[1]}),true);
  const mesh=new Mesh(geometry(b),new MeshBasicMaterial());
  for(const [x,z,expect] of [[...high,.5],[...low,0]]){
   const ray=new Raycaster(new Vector3(x,2,z),new Vector3(0,-1,0));assert.ok(Math.abs(ray.intersectObject(mesh)[0].point.y-expect)<1e-6);
  }
  assert.equal(geometry(b),geometry(b));
 }
});
test('closed door and trapdoor collision matches rotated panels; open and legacy states preserve behavior',()=>{
 const east=block('Oak Door [E]'),eastId=id(east.name);
 assert.deepEqual(collisionBoxes(eastId,east),[[.35,-.5,-.5,.5,.5,.5]]);
 const w=new Map([['0,0,0',eastId]]);
 assert.equal(playerOverlaps(w,blocks,{x:.2,y:1.1,z:0}),true);
 assert.equal(playerOverlaps(w,blocks,{x:-.2,y:1.1,z:0}),false);
 assert.deepEqual(collisionBoxes(id('Oak Door [E] (Open)'),block('Oak Door [E] (Open)')),[]);
 assert.deepEqual(collisionBoxes(id('Oak Door'),block('Oak Door')),[[-.5,-.5,-.5,.5,.5,.5]]);
 assert.ok(playerSupported(new Map([['0,0,0',id('Oak Trapdoor [W]')]]),blocks,{x:0,y:1.27,z:0}));
});
test('gate rail connectivity rotates and circuit pulses open and restore the same directional state',()=>{
 const w=new Map([['0,0,0',id('Oak Fence Gate [W]')]]),f='fence';
 assert.equal(connectionMask(w,blocks,f,[1,0,0]),0);
 assert.equal(connectionMask(w,blocks,f,[0,0,1]),8);
 w.set('0,0,0',id('Oak Fence Gate [N] (Open)'));
 assert.equal(connectionMask(w,blocks,f,[1,0,0]),2);
 w.set('0,0,0',id('Oak Door [E]'));w.set('1,0,0',id('Oak Button'));
 const pos='0,0,0',key='1,0,0';
 assert.equal(signals([key],k=>blocks[w.get(k)]?.name,[],new Set([key])).outputs.get(pos),true);
 const m=mechanics({world:w,blocks,loaded:new Set(['0,0']),save:{edits:new Map([[key,'Oak Button'],[pos,'Oak Door [E]']])},lamps:{changed(){}},markChunk(){},inside:()=>true,network:{},camera:{position:{x:5,y:5,z:5}},creatures:{positions:()=>[]},profile:{}});
 m.use(key,'Oak Button');m.update(.25);assert.equal(blocks[w.get(pos)].name,'Oak Door [E] (Open)');
 m.update(3);assert.equal(blocks[w.get(pos)].name,'Oak Door [E]');
});
test('mined directional states drop only normal blocks and mixed-version rooms reject local variant names',()=>{
 for(const b of blocks.filter(b=>b.directional)){
  assert.equal(baseItemName(miningRule(b,{name:'Iron Pickaxe',kind:'Pickaxe'}).drop),baseItemName(b.name));
  assert.equal(validEdit({pos:'0,1,0',name:b.name}),false);
 }
 assert.ok(validEdit({pos:'0,1,0',name:'Oak Stairs'}));
 assert.equal(baseItemName('Oak Door [E] (Open)'),'Oak Door');
});
test('named world backup preserves exact orientation while restoring an independent world',()=>{
 const w={id:'direction-fixture',name:'Build',seed:42,mode:'survival',size:'256',preset:'classic'};
 const entries=new Map([[worldLibraryKey,JSON.stringify([w])],[worldStateKey(w,'world-v5'),JSON.stringify([['1,2,3','Oak Stairs [W]'],['2,2,3','Oak Door [E] (Open)']])]]);
 const storage={getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,v),removeItem:k=>entries.delete(k)};
 const backup=createWorldBackup(storage,w.id);assert.ok(backup.ok);
 const restored=restoreWorldBackup(storage,backup.text,'direction-copy');assert.ok(restored.ok);
 assert.equal(storage.getItem(worldStateKey(restored.world,'world-v5')),storage.getItem(worldStateKey(w,'world-v5')));
});
