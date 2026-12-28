import test from 'node:test';
import assert from 'node:assert/strict';
import {placementDestination} from '../src/placement.js';
const blocks=[{name:'Stone'},{name:'Flower',shape:'plant'}],normal=(x,y,z)=>({x,y,z}),open=()=>true;
test('all six face destinations are exact voxel integers; plant faces always place above',()=>{
 const w=new Map([['0,0,0',0]]);
 for(const axis of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
  const r=placementDestination(w,blocks,[0,0,0],normal(...axis),open,null);assert.deepEqual(r.target,axis);assert.equal(r.key,axis.join(','));assert.ok(r.ok);
 }
 assert.equal(placementDestination(w,blocks,[0,0,0],normal(.00000001,-.99999999,0),open,null).key,'0,-1,0');
 w.set('0,0,0',1);assert.equal(placementDestination(w,blocks,[0,0,0],normal(.7,0,.7),open,null).key,'0,1,0');
});
test('resolver rejects occupied, boundary and player-overlap without spending or changing terrain',()=>{
 const w=new Map([['0,0,0',0],['1,0,0',0],['0,1,0',8]]),p=[0,0,0],right=normal(1,0,0),up=normal(0,1,0),snapshot=[...w];
 assert.equal(placementDestination(w,blocks,p,right,open,null).reason,'Space occupied');
 assert.equal(placementDestination(w,blocks,p,right,open,1).reason,'World boundary');
 assert.equal(placementDestination(w,blocks,p,up,()=>false,null).reason,'Too close to you');
 assert.equal(placementDestination(w,blocks,p,up,open,null).ok,true); // source water replace remains supported
 assert.equal(placementDestination(w,blocks,p,normal(.7,0,.7),open,null),null);
 assert.equal(placementDestination(w,blocks,[4,0,0],up,open,null),null);
 assert.deepEqual([...w],snapshot);
});
