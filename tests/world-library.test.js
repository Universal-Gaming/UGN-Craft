import test from 'node:test';
import assert from 'node:assert/strict';
import {worldSeed,normalizeWorld,readWorldLibrary,writeWorld,worldLimit,insideArea,clampArea} from '../src/world-library.js';
import {saveProfile} from '../src/save-profile.js';
import {createExpedition} from '../src/expedition.js';
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}};
test('named worlds can reuse a seed without sharing saves, checkpoints or inventories',()=>{
  const a=saveProfile(new URLSearchParams('world_id=abcdefgh&seed=42&mode=survival'),'example.com',42);
  const b=saveProfile(new URLSearchParams('world_id=ijklmnop&seed=42&mode=survival'),'example.com',42);
  const legacy=saveProfile(new URLSearchParams('seed=42&mode=survival'),'example.com',42);
  for(const key of ['worldKey','checkpointKey'])assert.equal(new Set([a[key],b[key],legacy[key]]).size,3);
  assert.equal(new Set([a,b,legacy].map(p=>p.key('ugncraft-survival-stock'))).size,3);
  assert.equal(legacy.worldKey,'ugncraft-world-v5:42');
});
test('named local worlds remain separate from hosted rooms',()=>{
  const a=saveProfile(new URLSearchParams('world_id=abcdefgh&server=wss://example.com&room=shared'),'example.com',42);
  assert.equal(a.worldId,null);
  assert.equal(a.room,'shared');
});
test('world catalog persists metadata and deterministic seeds',()=>{
  assert.equal(worldSeed('42'),42);assert.equal(worldSeed('aurora'),worldSeed('aurora'));assert.equal(worldSeed(''),null);
  const store=memory();
  assert.ok(writeWorld(store,{id:'abcdefgh',name:'Aurora',seed:42,mode:'survival',size:'256',lastPlayed:1}));
  assert.ok(writeWorld(store,{id:'ijklmnop',name:'Eclipse',seed:42,mode:'creative',size:'infinite',lastPlayed:2}));
  assert.equal(readWorldLibrary(store).length,2);
  assert.equal(readWorldLibrary(store)[0].name,'Eclipse');
  assert.equal(readWorldLibrary(store)[1].size,'256');
  assert.equal(normalizeWorld({id:'bad',seed:42}),null);
});
test('finite local playable areas clamp movement and reject edits outside',()=>{
  const limit=worldLimit('256');assert.equal(limit,128);
  assert.equal(insideArea(127,0,limit),true);assert.equal(insideArea(128,0,limit),false);
  const p={x:150,y:10,z:-150};assert.equal(clampArea(p,limit),true);assert.ok(insideArea(p.x,p.z,limit));
  assert.equal(clampArea(p,limit),false);assert.equal(worldLimit('infinite'),null);
  assert.equal(insideArea(60000,-60000,null),true);
});
test('expedition milestones persist and do not regress after item consumption',()=>{
  const journey=createExpedition();
  assert.equal(journey.next.id,'timber');
  journey.record('collect','Oak Log',3);assert.equal(journey.next.id,'planks');
  journey.record('craft','Oak Planks',8);journey.record('craft','Wooden Pickaxe');
  journey.record('collect','Cobble',8);journey.record('craft','Torch',4);journey.record('place','Oak Planks',12);
  assert.equal(journey.complete,true);
  assert.equal(createExpedition(journey.snapshot()).complete,true);
  assert.equal(journey.record('craft','Torch',1),false);
  assert.equal(createExpedition({timber:500}).snapshot().timber,3);
});

test('Discord can launch named solo worlds without joining the activity room',()=>{
  const p=saveProfile(new URLSearchParams('frame_id=1&instance_id=alpha&play=local&world_id=abcdefgh'), '1586280252575981580.discordsays.com',42);
  assert.equal(p.discord,true);assert.equal(p.online,false);assert.equal(p.worldId,'abcdefgh');
  const online=saveProfile(new URLSearchParams('frame_id=1&instance_id=alpha&play=online'), '1586280252575981580.discordsays.com',42);
  assert.equal(online.online,true);assert.equal(online.worldId,null);
});
