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
