import test from 'node:test';
import assert from 'node:assert/strict';
import {snapshotFrames,snapshotReader,SNAPSHOT_LIMIT,SNAPSHOT_BATCH} from '../src/room-snapshot.js';

test('full-size snapshot is bounded, ordered and reconstructs every edit including air',()=>{
 const edits=new Map(Array.from({length:SNAPSHOT_LIMIT},(_,i)=>[i+',0,0',i%2?'Cobble':null]));
 const frames=snapshotFrames(edits);assert.equal(frames.length,Math.ceil(SNAPSHOT_LIMIT/SNAPSHOT_BATCH)+1);
 const reader=snapshotReader(edits.size);for(const f of frames.slice(0,-1))assert.deepEqual(reader.accept(f),{pending:true});
 assert.deepEqual(reader.accept(frames.at(-1)).entries,edits);
});
test('empty rooms complete; partial, duplicate, out-of-order and oversized frames fail',()=>{
 assert.deepEqual(snapshotReader(0).accept({type:'snapshot-end',count:0}).entries,new Map());
 assert.equal(snapshotReader(SNAPSHOT_LIMIT+1),null);
 const chunk={type:'snapshot-chunk',offset:0,entries:[['0,0,0','Stone']]};
 assert.equal(snapshotReader(2).accept({type:'snapshot-end',count:2}).error,true);
 assert.equal(snapshotReader(2).accept({...chunk,offset:1}).error,true);
 assert.equal(snapshotReader(2).accept({...chunk,entries:[...chunk.entries,...chunk.entries]}).error,true);
 assert.equal(snapshotReader(1).accept({...chunk,entries:[['nan,0,0','Stone']]}).error,true);
 assert.equal(snapshotFrames(new Map([['bad','Stone']])),null);
});

import {terrainReconciliation} from '../src/room-snapshot.js';
test('complete snapshot removes stale cache edits, restores base terrain, and reconciles optimistic edits without altering inputs',()=>{
 const previous=new Map([['0,0,0','Stone'],['0,1,0',null],['1,2,3','Stone'],['3,0,0','Stone']]);
 const incoming=new Map([['0,0,0',null],['1,2,3','Stone'],['8,9,0','Cobble'],['3,0,0','Unknown legacy block']]);
 const pending=new Set(['1,2,3','9,0,0']);
 const {next,changes}=terrainReconciliation(previous,incoming,pending,n=>['Stone','Cobble'].includes(n));
 assert.deepEqual(next,new Map([['0,0,0',null],['1,2,3','Stone'],['8,9,0','Cobble']]));
 assert.deepEqual(changes,new Map([['0,0,0',null],['0,1,0',undefined],['1,2,3','Stone'],['3,0,0',undefined],['8,9,0','Cobble'],['9,0,0',undefined]]));
 assert.equal(previous.size,4);assert.equal(incoming.size,4);assert.equal(pending.size,2);
});
