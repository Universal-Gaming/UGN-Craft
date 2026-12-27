import test from 'node:test';
import assert from 'node:assert/strict';
import {saveProfile} from '../src/save-profile.js';
import {readCheckpoint,writeCheckpoint,safePosition,validCheckpoint} from '../src/checkpoint.js';
const profile=(query,host='craft.sdk.universalgaming.us',seed=42,fallback)=>saveProfile(new URLSearchParams(query),host,seed,fallback);
test('existing single-player world and survival keys remain unchanged',()=>{
  const p=profile('seed=42&mode=survival');
  assert.equal(p.worldKey,'ugncraft-world-v5:42');
  assert.equal(p.key('ugncraft-survival-stock'),'ugncraft-survival-stock:42');
  assert.equal(p.key('ugncraft-bed'),'ugncraft-bed:42');
  assert.notEqual(p.checkpointKey,profile('seed=42').checkpointKey);
});
test('different hosted rooms, endpoints and local progress do not share profiles',()=>{
  const q='server=wss://example.com&room=alpha';
  const a=profile(q),b=profile(q.replace('alpha','beta')),c=profile(q.replace('example.com','other.com'));
  assert.equal(a.worldKey,'ugncraft-world-v5:42:online:wss%3A%2F%2Fexample.com:alpha');
  assert.equal(new Set([a,b,c,profile('')].map(p=>p.key('ugncraft-survival-stock'))).size,4);
  assert.equal(profile('room=alpha','craft.sdk.universalgaming.us',42,'wss://example.com').online,true);
});
test('Discord instance caches are isolated from other instances and local worlds',()=>{
  const host='1586280252575981580.discordsays.com',a=profile('frame_id=1&instance_id=alpha',host),b=profile('frame_id=2&instance_id=beta',host);
  assert.equal(a.room,'alpha');assert.equal(a.online,true);
  assert.notEqual(a.worldKey,b.worldKey);
  assert.notEqual(a.worldKey,profile('').worldKey);
  assert.equal(a.worldKey,profile('frame_id=3&instance_id=alpha',host).worldKey);
  assert.notEqual(a.key('ugncraft-vitals'),b.key('ugncraft-vitals'));
});
const record={position:[-45,12,77],yaw:9,pitch:.5,day:.75};
test('checkpoints round-trip with validated positions and normalized rotation',()=>{
  const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
  assert.equal(writeCheckpoint(storage,'a',record),true);
  assert.deepEqual(readCheckpoint(storage,'a').position,record.position);
  assert.ok(Math.abs(readCheckpoint(storage,'a').yaw)<=Math.PI);
  assert.equal(readCheckpoint(storage,'b'),null);
  assert.equal(writeCheckpoint(storage,'a',{...record,position:[Infinity,0,0]}),false);
  assert.equal(writeCheckpoint({setItem(){throw Error('quota')}},'a',record),false);
  assert.equal(readCheckpoint({getItem(){return '{bad'}},'a'),null);
  assert.equal(validCheckpoint({...record,day:1}),null);
  assert.equal(validCheckpoint({...record,position:[1e8,0,0]}),null);
});
test('survival checkpoints reject voids, solid collisions and underwater positions',()=>{
  const blocks=[{name:'Stone'},{name:'Plant',shape:'plant'},...Array(6).fill({}),{name:'Water'}];
  const world=new Map([['0,0,0',0]]);
  assert.equal(safePosition(world,blocks,[0,2.12,0]),true);
  assert.equal(safePosition(world,blocks,[0,40,0]),false);
  assert.equal(safePosition(world,blocks,[0,40,0],false),true);
  world.set('0,1,0',0);
  assert.equal(safePosition(world,blocks,[0,2.12,0]),false);
  world.set('0,1,0',8);
  assert.equal(safePosition(world,blocks,[0,2.12,0]),false);
  world.set('0,1,0',1);
  assert.equal(safePosition(world,blocks,[0,2.12,0]),true);
  assert.equal(safePosition(world,blocks,[NaN,0,0]),false);
});
