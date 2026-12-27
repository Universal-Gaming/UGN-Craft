import test from 'node:test';
import assert from 'node:assert/strict';
import {vaults,floorAt,forge} from '../src/vaults.js';
import {population} from '../src/population.js';
import {blocks,generateChunk} from '../src/world.js';
import {Scene} from 'three';
import {hostiles} from '../src/hostiles.js';
import {rig,animate} from '../src/animation.js';
import {craftRecipe} from '../src/recipes.js';
import {bearing} from '../src/vault-hud.js';
import {saveProfile} from '../src/save-profile.js';
test('vaults reserve their own hosted progress and world edits',()=>{
 const profiles=['vaults','wilds','classic'].map(p=>saveProfile(new URLSearchParams('server=ws://localhost&room=test&world_preset='+p),'localhost',42));
 for(const f of [p=>p.worldKey,p=>p.key('items')])assert.equal(new Set(profiles.map(f)).size,3);
 assert.equal(bearing({position:{x:0,z:0},rotation:{y:-Math.PI/2}},{x:10,z:0}),'↑ 10 m');
});
test('vault stairs have headroom and two caches on several world seeds',()=>{
 for(const seed of [42,-3,920])for(const v of vaults){
  const h=floorAt(seed,v),cx=Math.floor(v.x/16),cz=Math.floor(v.z/16);
  const a=generateChunk(seed,cx,cz,'vaults'),b=generateChunk(seed,cx,cz+1,'vaults');
  assert.equal(blocks[a.get([v.x,h,v.z].join(','))].name,'Star-Iron Inlay');
  assert.equal([...b.values()].filter(id=>blocks[id].name==='Vault Cache').length,2);
  for(let t=0;t<16;t++){
   const y=h-Math.min(t,5,15-t),z=v.z+8+t;
   assert.ok(b.has([v.x,y,z].join(',')));
   for(let i=1;i<4;i++)assert.ok(!b.has([v.x,y+i,z].join(',')));
  }
 }
});
test('three-guardian campaign respects locks, saves victories and yields one saber',()=>{
 const stock=new Map(),create=state=>population({state,ground:()=>0,seed:42,vault:true,wild:true});
 let sim=create(),p={x:8,y:1.62,z:-54,survival:true};
 const tick=()=>sim.step(.1,[p],1,()=>{});
 tick();assert.equal(sim.mobs.length,0);
 for(const v of vaults){
  p={x:v.x,y:1.62,z:v.z+2,survival:true};tick();
  const boss=sim.mobs.find(m=>m.kind===v.boss);assert.ok(boss);assert.ok(boss.wind);
  const view=hostiles(new Scene())(boss);rig(view,boss);animate(view,boss,.1);
  assert.ok(view.warning.visible);view.dispose();
  const hit={id:boss.id,action:'hit',tool:'Diamond Sword'};
  assert.equal(sim.act({...p,survival:false},hit),undefined);
  let reward;
  for(let i=0;i<15&&!reward?.boss;i++){
   reward=sim.act(p,hit);for(let j=0;j<4;j++)tick();
  }
  assert.equal(reward.boss,v.boss);assert.equal(reward.xp,v.xp);stock.set(v.loot,1);
  sim=create(JSON.parse(JSON.stringify(sim.snapshot())));tick();
  assert.ok(sim.clears.has(v.boss));assert.ok(!sim.mobs.some(m=>m.kind===v.boss));
 }
 assert.ok(craftRecipe(forge,stock));assert.equal(stock.get('Eclipse Saber'),1);assert.ok(!craftRecipe(forge,stock));
});
test('atlas and guardian bearings survive repeated turns in either direction',async()=>{
 const {bearing}=await import('../src/vault-hud.js');
 for(const turns of [-25,-2,0,3,30]){
  const camera={position:{x:0,z:0},rotation:{y:turns*2*Math.PI}};
  assert.equal(bearing(camera,{x:0,z:-8}),'↑ 8 m');
  assert.equal(bearing(camera,{x:8,z:0}),'→ 8 m');
 }
});
