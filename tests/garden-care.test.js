import test from 'node:test';
import assert from 'node:assert/strict';
import {farmState,readFarmRows,CROP_DURATION,WATER_BOOST} from '../src/farming.js';
import {stageGardenAction,commitGardenAction} from '../src/garden-care.js';

const pos='1,43,7',block='Wheat Crop';
function setup(now=10000){
 const farm=farmState();farm.plant(pos,'Wheat',now);
 const stock=new Map([['Water Bucket',2],['Wooden Hoe',1],['Bucket',1],['Wheat',3]]);
 const values=new Map([['stock',JSON.stringify([...stock])],['farm',JSON.stringify(farm.snapshot())]]);
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 const act=(action,now,extra={})=>commitGardenAction({stock,farm,stockKey:'stock',farmKey:'farm',storage,action,pos,block,now,...extra});
 return {farm,stock,values,storage,act};
}
test('watering advances a crop by 20 seconds, returns an empty vessel, and persists its once-per-cycle flag',()=>{
 const {farm,stock,values,act}=setup();
 assert.equal(farm.inspect(pos,block,10000).seconds,60);
 assert.deepEqual(act('water',10000),{ok:true,item:'Bucket',advance:WATER_BOOST,food:'Wheat'});
 assert.equal(stock.get('Water Bucket'),1);assert.equal(stock.get('Bucket'),2);
 assert.equal(farm.inspect(pos,block,10000).seconds,40);
 assert.equal(farm.inspect(pos,block,10000).watered,true);
 const reloaded=farmState(JSON.parse(values.get('farm')));
 assert.equal(reloaded.inspect(pos,block,10000).seconds,40);
 assert.equal(reloaded.water(pos,block,11000).ok,false);
 assert.equal(act('water',11000).ok,false);assert.equal(stock.get('Water Bucket'),1);
 assert.equal(act('reap',49999).ok,false);
 assert.equal(act('reap',50000).ok,true);
 assert.equal(stock.get('Wheat'),5);
 assert.deepEqual(farm.snapshot(),[[pos,{food:'Wheat',ready:50000+CROP_DURATION}]]);
 assert.equal(act('water',50000).ok,true);
 assert.equal(stock.get('Water Bucket'),undefined);assert.equal(stock.get('Bucket'),3);
});
test('late watering stops at ripe, never advances beyond now or increases yield',()=>{
 const {farm,act,stock}=setup();
 const late=act('water',64000);
 assert.equal(late.advance,6000);assert.equal(farm.inspect(pos,block,64000).seconds,0);
 assert.equal(act('water',64000).ok,false);assert.equal(stock.get('Water Bucket'),1);
 assert.deepEqual(farm.harvest(pos,64000,block),{food:'Wheat',count:3});
});
test('untracked or mismatched blocks, malformed timestamps, unavailable materials and overflow cannot change state',()=>{
 const {farm,stock,act,values}=setup(),before=new Map(values);
 assert.equal(act('water',10000,{block:'Stone'}).ok,false);
 assert.equal(act('water',10000,{pos:'2,43,7'}).ok,false);
 assert.equal(act('water',NaN).ok,false);
 assert.equal(act('water',10000,{allowed:n=>n!=='Bucket'}).ok,false);
 stock.set('Bucket',Number.MAX_SAFE_INTEGER);
 assert.equal(stageGardenAction({stock,farm,action:'water',pos,block,now:10000}).ok,false);
 stock.set('Wheat',Number.MAX_SAFE_INTEGER);
 assert.equal(stageGardenAction({stock,farm,action:'reap',pos,block,now:70000}).ok,false);
 assert.deepEqual(values,before);assert.equal(farm.inspect(pos,block,10000).watered,false);
});
test('observed stale or malformed garden and stock saves are refused without mutation',()=>{
 const {stock,farm,values,act}=setup(),before=new Map(values);
 values.set('stock','[]');assert.match(act('water',10000).error,/Saved inventory changed/);
 values.set('stock',before.get('stock'));values.set('farm',JSON.stringify([[pos,{food:'Wheat',ready:60000}]]));
 assert.match(act('water',10000).error,/Saved garden changed/);
 values.set('farm',JSON.stringify([...farm.snapshot(),...farm.snapshot()]));assert.equal(act('reap',70000).ok,false);
 assert.equal(stock.get('Water Bucket'),2);assert.equal(stock.get('Wheat'),3);assert.equal(farm.inspect(pos,block,10000).watered,false);
});
test('second-key failure recovers exact prior bytes and cannot grant produce or consume water',()=>{
 const {storage,stock,farm,values,act}=setup(),before=new Map(values),write=storage.setItem;
 storage.setItem=(k,v)=>{if(k==='farm')throw Error('quota');write(k,v)};
 for(const [action,now] of [['water',10000],['reap',70000]]){
  assert.equal(act(action,now).ok,false);assert.deepEqual(values,before);
 }
 assert.equal(stock.get('Water Bucket'),2);assert.equal(stock.get('Wheat'),3);assert.equal(farm.inspect(pos,block,10000).seconds,60);
});
test('rollback failure is reported; in-memory crop is not published',()=>{
 const {storage,stock,farm,act}=setup(),write=storage.setItem;let n=0;storage.setItem=(k,v)=>{if(++n>1)throw Error('quota');write(k,v)};
 assert.equal(act('water',10000).rollbackFailed,true);assert.equal(stock.get('Water Bucket'),2);assert.equal(farm.inspect(pos,block,10000).watered,false);
});
test('portable crop rows accept legacy and watered saves, reject duplicate or malformed flags',()=>{
 const legacy=[[pos,{food:'Wheat',ready:1234}]],watered=[[pos,{food:'Wheat',ready:1234,watered:true}]];
 assert.deepEqual(readFarmRows(legacy),legacy);assert.deepEqual(readFarmRows(watered),watered);
 assert.deepEqual(readFarmRows([[pos,{food:'Wheat',ready:1234,watered:false}]]),legacy);
 for(const rows of [[...legacy,...legacy],[[pos,{food:'Wheat',ready:1234,watered:'yes'}]],[[pos,{food:'Stone',ready:0}]],[[pos,{food:'Wheat',ready:-1}]], [['invalid',{food:'Wheat',ready:0}]]])assert.equal(readFarmRows(rows),null);
});
