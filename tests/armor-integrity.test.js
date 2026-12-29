import test from 'node:test';
import assert from 'node:assert/strict';
import {armorCondition,armorRepairQuote,armorCare,readIntegrity,effectiveProtection,stageArmorImpact} from '../src/armor-integrity.js';
import {armorProtection} from '../src/armor.js';
const equipment={Helmet:'Iron Helmet',Boots:'Iron Boots'};
const stockFixture=()=>new Map([['Iron Helmet',2],['Iron Boots',1],['Iron Ingot',2]]);
function setup(wear=[]){
 const stock=stockFixture(),values=new Map([['stock',JSON.stringify([...stock])],['condition',JSON.stringify(wear)]]);
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 return {storage,stock,values,care:armorCare({storage,key:'condition',stock,stockKey:'stock'})};
}
test('fresh armor keeps old protection; battered pieces retain half with no item destruction',()=>{
 const empty=new Map(),worn=new Map([['Iron Helmet',80],['Iron Boots',80]]);
 assert.equal(effectiveProtection(equipment,empty),armorProtection(equipment));
 assert.equal(effectiveProtection(equipment,worn),armorProtection(equipment)/2);
 assert.equal(armorCondition(worn,'Iron Helmet').percent,0);
 assert.equal(armorCondition(worn,'Iron Helmet extra'),null);
});
test('combat stress only affects equipped, owned armor and clamps to the original rating',()=>{
 const stock=stockFixture(),wear=new Map([['Iron Helmet',70],['Diamond Chestplate',30]]);
 const first=stageArmorImpact(stock,wear,{...equipment,Chestplate:'Diamond Chestplate'},4.2);
 assert.deepEqual(first.warnings,[{name:'Iron Helmet',percent:6}]);
 assert.deepEqual([...first.next],[['Iron Helmet',75],['Diamond Chestplate',30],['Iron Boots',5]]);
 const next=stageArmorImpact(stock,first.next,equipment,500);
 assert.equal(next.next.get('Iron Helmet'),80);
 assert.equal(next.next.get('Iron Boots'),25);assert.deepEqual(next.warnings,[{name:'Iron Helmet',percent:0}]);
 assert.equal(wear.get('Iron Helmet'),70);assert.equal(stock.get('Iron Helmet'),2);
 for(const amount of [0,-1,NaN,Infinity])assert.equal(stageArmorImpact(stock,wear,equipment,amount),null);
});
test('strict condition saves preserve legacy absent defaults and reject damaged or duplicate rows',()=>{
 assert.deepEqual(readIntegrity([]),new Map());
 assert.deepEqual([...readIntegrity([['Iron Helmet',80],['Iron Boots',0]])],[['Iron Helmet',80]]);
 for(const bad of [null,{},[['Iron Axe',1]],[['Iron Helmet',81]],[['Iron Helmet',1.1]],[['Iron Helmet',-1]],[['Iron Helmet',1],['Iron Helmet',0]]])assert.equal(readIntegrity(bad),null);
});
test('servicing an owned equipped or unequipped piece persists one resource and restores up to 40%',()=>{
 const {stock,care,storage}=setup([['Iron Helmet',60]]);
 assert.equal(armorRepairQuote(stock,care.wear,'Iron Helmet').restore,32);
 assert.deepEqual(care.repair('Iron Helmet','Leather'),{ok:false,error:'Repair unavailable · check materials'});
 assert.equal(care.repair('Iron Helmet','Iron Ingot').ok,true);
 assert.equal(stock.get('Iron Helmet'),2);assert.equal(stock.get('Iron Ingot'),1);
 assert.equal(care.wear.get('Iron Helmet'),28);
 const loaded=armorCare({storage,key:'condition',stock,stockKey:'stock'});
 assert.equal(loaded.wear.get('Iron Helmet'),28);
 assert.equal(loaded.repair('Iron Helmet','Iron Ingot').restored,28);
 assert.equal(loaded.wear.has('Iron Helmet'),false);assert.equal(stock.has('Iron Ingot'),false);
 assert.equal(loaded.repair('Iron Helmet','Iron Ingot').ok,false);
});
test('damage persists condition while preserving stock, corruption/stale data cannot be overwritten',()=>{
 const {stock,care,values}=setup();
 assert.equal(care.impact(equipment,5).changed,true);
 assert.deepEqual(JSON.parse(values.get('condition')),[['Iron Helmet',5],['Iron Boots',5]]);
 assert.deepEqual([...stock],[...stockFixture()]);
 values.set('condition','[["Iron Helmet",1]]');
 assert.equal(care.impact(equipment,5).ok,false);
 assert.equal(care.repair('Iron Helmet','Iron Ingot').ok,false);
 assert.equal(values.get('condition'),'[["Iron Helmet",1]]');
});
test('stale stock and failed second write leave inventory and integrity unchanged',()=>{
 const {stock,values,storage,care}=setup([['Iron Helmet',60]]);
 const before=new Map(values);values.set('stock','[]');
 assert.equal(care.repair('Iron Helmet','Iron Ingot').ok,false);
 values.set('stock',before.get('stock'));
 const original=storage.setItem;storage.setItem=(key,val)=>{if(key==='condition')throw Error('quota');original(key,val)};
 assert.equal(care.repair('Iron Helmet','Iron Ingot').ok,false);
 assert.deepEqual(values,before);assert.equal(care.wear.get('Iron Helmet'),60);assert.equal(stock.get('Iron Ingot'),2);
 assert.equal(care.impact(equipment,5).ok,false);assert.equal(care.wear.get('Iron Helmet'),60);
});
test('missing or forbidden armor/material cannot be serviced or affected',()=>{
 const stock=stockFixture(),wear=new Map([['Iron Helmet',20]]);
 assert.equal(armorRepairQuote(stock,wear,'Iron Helmet',n=>n!=='Iron Ingot').ready,false);
 stock.delete('Iron Helmet');assert.equal(armorRepairQuote(stock,wear,'Iron Helmet'),null);
 assert.deepEqual([...stageArmorImpact(stock,wear,equipment,3,n=>n!=='Iron Boots').next],[...wear]);
});
