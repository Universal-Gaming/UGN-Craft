import test from 'node:test';
import assert from 'node:assert/strict';
import {blocks,generateChunk} from '../src/world.js';
import {structureLayout} from '../src/structures.js';
import {homesteadKinds,homesteadParts,buildHomesteadSite} from '../src/homestead-sites.js';
import {landmark,survey} from '../src/landmarks.js';
import {cacheLoot} from '../src/cache-loot.js';
import {items} from '../src/items.js';
import {validPreset} from '../src/frontier.js';
import {normalizeWorld} from '../src/world-library.js';
test('each homestead outpost has a complete unique footprint and real registered materials',()=>{
 const ids=new Set(blocks.map(b=>b.name));
 for(const kind of homesteadKinds){
  const parts=homesteadParts(kind);
  assert.ok(parts.length>49);
  assert.equal(new Set(parts.map(p=>p.slice(0,3).join(','))).size,parts.length);
  assert.ok(parts.every(([x,y,z,n])=>Math.abs(x)<=3&&Math.abs(z)<=3&&y>=0&&y<=5&&ids.has(n)));
  assert.ok(parts.some(p=>p.join(',')==='2,1,-2,Chest'));
  assert.ok(parts.some(p=>p.join(',')==='0,0,0,Cobble'));
 }
 const area=new Map();const idsMap=new Map(blocks.map((b,i)=>[b.name,i]));
 for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)area.set([x,4,z].join(','),0);
 const untouched=new Map(area);
 assert.equal(buildHomesteadSite(area,{x:0,z:0,kind:'Reed Lodge'},blocks,idsMap,()=>({h:3})),false);
 assert.deepEqual(area,untouched);
 assert.ok(buildHomesteadSite(area,{x:0,z:0,kind:'Reed Lodge'},blocks,idsMap,()=>({h:4})));
 assert.equal(blocks[area.get('2,5,-2')].name,'Chest');
});
test('new preset has deterministic discoverable outposts and persistent one-time caches',()=>{
 const found=new Set(),names=new Set([...blocks,...items].map(v=>v.name));
 for(let cx=-15;cx<=15&&found.size<3;cx++)for(let cz=-15;cz<=15&&found.size<3;cz++){
  const site=structureLayout(42,cx,cz,'homestead');if(!site||found.has(site.kind))continue;
  const area=generateChunk(42,cx,cz,'homestead');
  const chest=[...area].find(([pos,id])=>blocks[id].name==='Chest');if(!chest)continue;
  const [pos]=chest;
  assert.deepEqual(area,generateChunk(42,cx,cz,'homestead'));
  const q=survey(42,area,blocks,[],'homestead').scan(site);
  assert.equal(q.kind,site.kind);assert.equal(q.name,landmark(42,cx,cz,'homestead').name);
  const chart=survey(42,area,blocks,[],'homestead');assert.ok(chart.enter({...q,y:q.h+1}));
  assert.equal(survey(42,area,blocks,chart.snapshot(),'homestead').enter({...q,y:q.h+1}),undefined);
  const loot=cacheLoot(42,pos,'homestead',new Set());
  assert.ok(loot?.length===6&&loot.every(([name,n])=>names.has(name)&&n>0));
  assert.deepEqual(loot,cacheLoot(42,pos,'homestead',new Set()));
  assert.equal(cacheLoot(42,pos,'homestead',new Set([pos])),null);
  assert.ok(['Cabin','Ruin'].includes(structureLayout(42,cx,cz).kind));
  found.add(site.kind);
 }
 assert.equal(found.size,3);
 assert.equal(validPreset('homestead'),'homestead');
 assert.equal(normalizeWorld({id:'abcdefgh',seed:42,preset:'homestead'}).preset,'homestead');
});
