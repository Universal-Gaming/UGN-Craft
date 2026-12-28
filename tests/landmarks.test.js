import test from 'node:test';
import assert from 'node:assert/strict';
import {survey,landmark} from '../src/landmarks.js';
import {blocks,generateChunk} from '../src/world.js';
test('actual seed 42 cabin survives chart reload, with one surface discovery',()=>{
 const world=generateChunk(42,1,-2,'vaults'),s=survey(42,world,blocks);
 const q=s.scan({x:0,z:10});
 assert.equal(q.name,'Kestrel Cabin');
 const p={x:q.x,y:q.h+1,z:q.z};
 assert.equal(s.enter({...p,y:-3}),undefined);
 assert.equal(s.enter(p).xp,10);
 const loaded=survey(42,world,blocks,s.snapshot());
 assert.equal(loaded.enter(p),undefined);
 assert.equal(loaded.nearby(p)[0].name,q.name);
 assert.equal(loaded.locations()[0].name,q.name);
 world.delete([q.x+2,q.h,q.z-2].join(','));
 assert.equal(survey(42,world,blocks).scan(p),undefined);
});
test('three distinct sites produce the survey milestone once',()=>{
 const w=new Map(),s=survey(10,w,[{name:'Cobble'},{name:'Chest'}]),awards=[];
 for(let i=-200;i<200&&awards.length<3;i++){
  const q=landmark(10,i,2);if(!q)continue;
  w.set([q.x,10,q.z].join(','),0);w.set([q.x+2,11,q.z-2].join(','),1);
  awards.push(s.enter({...q,y:12}).xp);
 }
 assert.deepEqual(awards,[10,10,30]);
});
