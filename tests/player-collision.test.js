import test from 'node:test';
import assert from 'node:assert/strict';
import {playerOverlaps,playerSupported,halfStep,settleLegacySurface} from '../src/player-collision.js';
import {safePosition} from '../src/checkpoint.js';
const blocks=[{name:'Stone'},{name:'Slab',shape:'slab'},{name:'Steps',shape:'stairs'},{name:'Carpet',shape:'carpet'}];
test('slab, stair halves and carpet support the avatar at the actual top surface',()=>{
 const w=new Map([['0,0,0',1],['1,0,0',2],['2,0,0',3]]);
 assert.ok(safePosition(w,blocks,[0,1.62,0]));
 assert.ok(safePosition(w,blocks,[1,1.62,.35]));
 assert.ok(safePosition(w,blocks,[1,2.12,-.35]));
 assert.ok(safePosition(w,blocks,[2,1.18,0]));
 assert.equal(playerOverlaps(w,blocks,{x:0,y:1.5,z:0}),true);
 assert.equal(safePosition(w,blocks,[0,2.12,0]),false);
 assert.deepEqual(settleLegacySurface(w,blocks,{x:0,y:2.12,z:0}),{x:0,y:1.62,z:0});
 assert.ok(Math.abs(settleLegacySurface(w,blocks,{x:2,y:2.12,z:0}).y-1.18)<1e-8);
});
test('half step climbs slab or stair riser when clear but never climbs a full block or penetrates ceilings',()=>{
 const w=new Map([['0,0,1',0],['0,1,0',1],['0,1,-1',2]]);
 const start={x:0,y:2.12,z:.8},next={x:0,y:2.12,z:.7};
 assert.equal(halfStep(w,blocks,start,next),2.62);
 w.set('0,1,0',0);assert.equal(halfStep(w,blocks,start,next),null);
 w.set('0,1,0',1);w.set('0,3,1',0);assert.equal(halfStep(w,blocks,start,next),null);
 w.delete('0,3,1');assert.equal(playerSupported(w,blocks,{x:0,y:2.62,z:.6}),true);
});
