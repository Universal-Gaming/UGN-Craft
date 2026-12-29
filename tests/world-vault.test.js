import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorldBackup,readWorldBackup,restoreWorldBackup,MAX_BACKUP_BYTES} from '../src/world-vault.js';
import {worldLibraryKey as library,worldStateKey,worldStateSlots} from '../src/world-state.js';
import {copyWorld} from '../src/world-copy.js';

const source={id:'abcdefgh',name:'Camp Δ',seed:42,mode:'survival',size:'256',preset:'vaults',lastPlayed:10};
const target='restored-1';
const bar={active:0,slots:['Torch',...Array(8).fill(null)]};
const stock=[['Torch',2],['Oak Planks',4]];
const fixtureState={
 'world-v5':[['0,43,8','Torch'],['1,42,8',null]],
 'atlas-v1':{seen:['0,0'],pins:[{name:'Camp',x:0,y:45,z:8}],deposits:[{name:'Iron Ore',x:4,y:-6,z:8}],target:null,found:['Plains'],sites:[],trail:{path:[],mode:'idle',index:-1}},
 bed:[0,45,8],chests:[['0,43,7',stock]],'crafting-stock':stock,'creative-bar':bar,'expedition-v1':{timber:3},
 farm:[['1,42,8',{food:'Wheat',ready:123456}]],'starfall-v1':['prism'],
 'mobs-v1':{serial:1,mobs:[{id:1,kind:'Cow',x:2,y:43,z:8,hp:10,yaw:2}],clears:[],rest:{}},
 'sightings-v1':['Cow'],'survival-bar':{...bar,layout:'A',reserve:bar},'survival-stock':stock,
 'build-v1':{index:0,turn:0,x:0,y:43,z:10},'build-record-v1':[0],
 'commissions-v1':{active:'lights',counts:[4,0],finished:{forge:1},last:'forge',track:true},
 'honors-v1':{crafts:['Torch'],repairs:1,cooked:0,metal:0},'tidecast-v1':{fish:{Cod:2},waters:{},best:1},
 'trials-v1':{'Vesper Knight':900},vitals:{health:20,hunger:18,meal:null},
 'crafting-stock:plan':[false,'Torch',4,[['Stick',1],['Coal',1]]],
 'survival-stock:plan':[false,'Torch',4,[['Stick',1],['Coal',1]]],
 'crafting-stock:armor':{},'survival-stock:armor':{head:'Iron Helmet'},
 'crafting-stock:wear':[],'survival-stock:wear':[['Iron Pickaxe',4]],'survival-stock:integrity':[['Iron Helmet',24]],
 'chests:looted':['0,43,7'],'checkpoint-v1':{position:[0,45,8],yaw:0,pitch:0,day:.23}
};
const rawState={...Object.fromEntries(Object.entries(fixtureState).map(([k,v])=>[k,JSON.stringify(v)])),
 'trail-color-v1':'solstice','perk-v1':'','objective-v1':'timber',xp:'40'};
function fixture(){
 const values=new Map([[library,JSON.stringify([source,{...source,id:'otherworld',name:'Other'}])]]);
 for(const [slot,raw] of Object.entries(rawState))values.set(worldStateKey(source,slot),raw);
 values.set('ugncraft-discord-token','PRIVATE_SECRET_TEST');
 values.set('ugncraft-world-v5:42:online:example','ONLINE_TEST');
 values.set('ugncraft-survival-stock:42:world:otherworld','OTHER_WORLD_TEST');
 return {values,getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
}
test('all named world slots are portable but unrelated data and IDs are excluded',()=>{
 const s=fixture(),before=new Map(s.values),backup=createWorldBackup(s,source.id);
 assert.equal(backup.ok,true,backup.error);
 assert.equal(backup.entries,worldStateSlots.length);
 assert.deepEqual(s.values,before);
 assert.doesNotMatch(backup.text,/PRIVATE_SECRET_TEST|ONLINE_TEST|OTHER_WORLD_TEST|abcdefgh|otherworld/);
 const result=restoreWorldBackup(s,backup.text,target,100);
 assert.equal(result.ok,true,result.error);
 assert.equal(result.world.name,'Camp Δ (restored)');
 assert.equal(result.world.preset,source.preset);
 assert.equal(result.world.id,target);
 assert.equal(result.world.lastPlayed,100);
 for(const [slot,raw] of Object.entries(rawState)){
  assert.equal(s.getItem(worldStateKey(result.world,slot)),raw);
  assert.equal(s.getItem(worldStateKey(source,slot)),raw);
 }
 assert.deepEqual(JSON.parse(s.getItem(library)).slice(1),JSON.parse(before.get(library)));
 const next=restoreWorldBackup(s,backup.text,'restored-2');assert.equal(next.world.name,'Camp Δ (restored 2)');
 s.setItem(worldStateKey(result.world,'xp'),'41');
 assert.equal(s.getItem(worldStateKey(source,'xp')),'40');
 assert.equal(copyWorld(s,source.id,'copy-0001').name,'Camp Δ (copy)');
});
test('import refuses unknown version, unknown slots, duplicate entries and malformed save data',()=>{
 const s=fixture(),original=JSON.parse(createWorldBackup(s,source.id).text);
 const mutations=[
  v=>v.version=2,v=>v.world.id='my-room-id',v=>v.world.size=999,v=>v.world.seed='42',
  v=>v.state.push(['discord-token','test']),v=>v.state.push(v.state[0]),
  v=>v.state.find(e=>e[0]==='world-v5')[1]='{"foo":1}',
  v=>v.state.find(e=>e[0]==='mobs-v1')[1]='{"serial":0,"mobs":[null],"clears":[],"rest":{}}',
  v=>v.state.find(e=>e[0]==='honors-v1')[1]='{"__proto__":{"test":1}}',
  v=>v.state.find(e=>e[0]==='checkpoint-v1')[1]='{"position":[1,9999,2]}'
 ];
 for(const mutate of mutations){
  const v=structuredClone(original);mutate(v);const text=JSON.stringify(v),before=new Map(s.values);
  assert.equal(readWorldBackup(text).ok,false);
  assert.equal(restoreWorldBackup(s,text,target).ok,false);assert.deepEqual(s.values,before);
 }
 assert.equal(readWorldBackup('x'.repeat(MAX_BACKUP_BYTES+1)).ok,false);
 assert.equal(readWorldBackup('{oops').ok,false);
 assert.equal(createWorldBackup(s,'missing').ok,false);
});
test('quota errors roll back new keys; collisions never overwrite saved or orphaned worlds',()=>{
 for(const rejectAt of [worldStateKey({...source,id:target},'atlas-v1'),library]){
  const s=fixture(),backup=createWorldBackup(s,source.id),before=new Map(s.values);
  s.setItem=(k,v)=>{if(k===rejectAt)throw Error('quota');s.values.set(k,v)};
  assert.equal(restoreWorldBackup(s,backup.text,target).ok,false);
  assert.deepEqual(s.values,before);
 }
 const s=fixture(),backup=createWorldBackup(s,source.id);
 s.values.set(worldStateKey({...source,id:target},'xp'),'100');const before=new Map(s.values);
 assert.equal(restoreWorldBackup(s,backup.text,target).ok,false);assert.deepEqual(s.values,before);
 assert.equal(restoreWorldBackup(s,backup.text,source.id).ok,false);assert.deepEqual(s.values,before);
 s.values.set(library,'broken');assert.equal(restoreWorldBackup(s,backup.text,'restored-2').ok,false);
 assert.equal(s.getItem(library),'broken');
});
test('an unplayed named world can move to an empty browser with no save entries',()=>{
 const s=fixture();
 for(const slot of worldStateSlots)s.values.delete(worldStateKey(source,slot));
 const backup=createWorldBackup(s,source.id);assert.equal(backup.ok,true);assert.equal(backup.entries,0);
 s.values.clear();
 const result=restoreWorldBackup(s,backup.text,target);
 assert.equal(result.ok,true);assert.equal(result.entries,0);
 assert.equal(JSON.parse(s.getItem(library))[0].id,target);
});

test('legacy backups without integrity remain valid and malformed armor integrity is rejected',()=>{
 const s=fixture(),backup=JSON.parse(createWorldBackup(s,source.id).text);
 backup.state=backup.state.filter(([slot])=>slot!=='survival-stock:integrity');
 assert.equal(readWorldBackup(JSON.stringify(backup)).ok,true);
 backup.state.push(['survival-stock:integrity',JSON.stringify([['Iron Helmet',81]])]);
 assert.equal(readWorldBackup(JSON.stringify(backup)).ok,false);
});

test('atlas notes round trip and malformed notes are rejected without changing the old atlas format',()=>{
 const s=fixture(),backup=createWorldBackup(s,source.id);
 assert.equal(backup.ok,true);
 const file=JSON.parse(backup.text),atlas=file.state.find(([slot])=>slot==='atlas-v1');
 const saved=JSON.parse(atlas[1]);assert.equal(saved.deposits[0].name,'Iron Ore');
 delete saved.deposits;atlas[1]=JSON.stringify(saved);
 assert.equal(readWorldBackup(JSON.stringify(file)).ok,true);
 saved.deposits=[{name:'Coal Ore',x:0,y:'below',z:2}];atlas[1]=JSON.stringify(saved);
 assert.equal(readWorldBackup(JSON.stringify(file)).ok,false);
});

test('watered crop cycle survives world backup and restore; legacy rows remain valid',()=>{
 const s=fixture(),watered=[['1,42,8',{food:'Wheat',ready:123456,watered:true}]];
 s.values.set(worldStateKey(source,'farm'),JSON.stringify(watered));
 const backup=createWorldBackup(s,source.id);assert.equal(backup.ok,true);
 assert.equal(restoreWorldBackup(s,backup.text,target).ok,true);
 assert.deepEqual(JSON.parse(s.getItem(worldStateKey({...source,id:target},'farm'))),watered);
 const file=JSON.parse(backup.text),entry=file.state.find(([slot])=>slot==='farm');
 entry[1]=JSON.stringify([['1,42,8',{food:'Wheat',ready:123456,watered:'true'}]]);
 assert.equal(readWorldBackup(JSON.stringify(file)).ok,false);
});
test('portable skiff checkpoint and inventory survive backup/restore unchanged',()=>{
 const s=fixture(),cp={position:[0,44.67,8],yaw:0,pitch:-.4,day:.23,skiff:true};
 const row=JSON.stringify(cp),items=JSON.stringify([['Reed Skiff',1],['Fishing Rod',1]]);
 s.setItem(worldStateKey(source,'checkpoint-v1'),row);
 s.setItem(worldStateKey(source,'survival-stock'),items);
 const backup=createWorldBackup(s,source.id);assert.equal(backup.ok,true,backup.error);
 const restored=restoreWorldBackup(s,backup.text,target,100);assert.equal(restored.ok,true,restored.error);
 assert.equal(s.getItem(worldStateKey(restored.world,'checkpoint-v1')),row);
 assert.equal(s.getItem(worldStateKey(restored.world,'survival-stock')),items);
});

test('expedition circuit progress survives backup and restore; old atlas saves stay valid',()=>{
 const s=fixture(),key=worldStateKey(source,'atlas-v1'),atlas=JSON.parse(s.getItem(key));
 const circuit={mode:'active',index:1,completed:2,stops:[{name:'Camp',x:0,y:45,z:8},{name:'Ridge',x:12,y:45,z:8}]};
 atlas.circuit=circuit;s.setItem(key,JSON.stringify(atlas));
 const backup=createWorldBackup(s,source.id);assert.equal(backup.ok,true,backup.error);
 const restored=restoreWorldBackup(s,backup.text,target,100);assert.equal(restored.ok,true,restored.error);
 assert.deepEqual(JSON.parse(s.getItem(worldStateKey(restored.world,'atlas-v1'))).circuit,circuit);
 const file=JSON.parse(backup.text),entry=file.state.find(([slot])=>slot==='atlas-v1');
 atlas.circuit.index=3;entry[1]=JSON.stringify(atlas);assert.equal(readWorldBackup(JSON.stringify(file)).ok,false);
 delete atlas.circuit;entry[1]=JSON.stringify(atlas);assert.equal(readWorldBackup(JSON.stringify(file)).ok,true);
});

test('mid-climb checkpoint survives portable backup and rejects conflicting skiff and climb flags',()=>{
 const s=fixture(),cp={position:[0,47,8],yaw:0,pitch:0,day:.23,climb:true};
 const row=JSON.stringify(cp);s.setItem(worldStateKey(source,'checkpoint-v1'),row);
 const backup=createWorldBackup(s,source.id);assert.equal(backup.ok,true,backup.error);
 const restored=restoreWorldBackup(s,backup.text,target,100);assert.equal(restored.ok,true,restored.error);
 assert.equal(s.getItem(worldStateKey(restored.world,'checkpoint-v1')),row);
 const file=JSON.parse(backup.text),entry=file.state.find(([slot])=>slot==='checkpoint-v1');
 entry[1]=JSON.stringify({...cp,skiff:true});assert.equal(readWorldBackup(JSON.stringify(file)).ok,false);
});
