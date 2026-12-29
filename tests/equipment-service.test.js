import test from 'node:test';
import assert from 'node:assert/strict';
import {toolServiceQuote,strictWear,readWear} from '../src/toolcare.js';
import {armorCare} from '../src/armor-integrity.js';
import {commitEquipmentService} from '../src/equipment-service.js';

function fixture(){
 const stock=new Map([['Wooden Axe',2],['Oak Planks',1],['Birch Planks',3],['Iron Helmet',1],['Iron Ingot',2]]);
 const wear=readWear([['Wooden Axe',55]]),values=new Map([['stock',JSON.stringify([...stock])],['wear',JSON.stringify([...wear])],['armor','[["Iron Helmet",80]]']]);
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 const quote=(material,mode,allowed)=>toolServiceQuote(stock,wear,'Wooden Axe',material,mode,allowed);
 const repair=(material,mode,expected)=>commitEquipmentService({storage,stock,wear,stockKey:'stock',wearKey:'wear',readWear:strictWear,quote:quote(material,mode),expected});
 return {stock,wear,values,storage,quote,repair};
}
test('full repair quotes exact materials, max never overbuys, and variant selection stays explicit',()=>{
 const {quote,stock}=fixture();
 const oak=quote('Oak Planks','full');
 assert.deepEqual([oak.count,oak.restored,oak.missing,oak.ready],[3,55,2,false]);
 assert.deepEqual([quote('Oak Planks','max').count,quote('Oak Planks','max').restored],[1,24]);
 const birch=quote('Birch Planks','full');
 assert.deepEqual([birch.count,birch.restored,birch.after,birch.ready],[3,55,100,true]);
 assert.equal(quote('Stick',1),null);
 assert.equal(quote('Birch Planks',1,n=>n!=='Birch Planks'),null);
 assert.equal(quote(null,1,n=>n!=='Oak Planks').material,'Birch Planks');
 stock.set('Bamboo Planks',4);assert.equal(quote('Bamboo Planks','full').ready,true);
 stock.delete('Wooden Axe');assert.equal(quote('Oak Planks',1),null);
});
test('partial then full persists tool condition and debits only selected material',()=>{
 const {repair,quote,stock,wear,values}=fixture();
 assert.equal(repair('Oak Planks','full').ok,false);
 assert.deepEqual(repair('Oak Planks','max'),{ok:true,restored:24,count:1});
 assert.equal(stock.has('Oak Planks'),false);
 assert.equal(wear.get('Wooden Axe'),31);
 assert.equal(quote('Birch Planks','full').count,2);
 assert.deepEqual(repair('Birch Planks','full'),{ok:true,restored:31,count:2});
 assert.equal(stock.get('Wooden Axe'),2);assert.equal(stock.get('Birch Planks'),1);
 assert.deepEqual(JSON.parse(values.get('wear')),[]);
 assert.equal(repair('Birch Planks',1).ok,false);
});
test('quote changes, malformed or changed saves, and failed writes never grant repairs',()=>{
 const {repair,quote,stock,wear,values,storage}=fixture();
 const before=new Map(values),old=quote('Birch Planks','full');
 assert.equal(repair('Birch Planks',1,old).ok,false);
 values.set('wear','[["Wooden Axe",15]]');
 assert.equal(repair('Birch Planks',1).ok,false);
 values.set('wear','[["Wooden Axe",55],["Wooden Axe",55]]');
 assert.equal(repair('Birch Planks',1).ok,false);
 values.set('wear',before.get('wear'));values.set('stock','[]');
 assert.equal(repair('Birch Planks',1).ok,false);
 values.set('stock',before.get('stock'));
 const set=storage.setItem;storage.setItem=(k,v)=>{if(k==='wear')throw Error('quota');set(k,v)};
 assert.equal(repair('Birch Planks',1).ok,false);
 assert.deepEqual(values,before);assert.equal(stock.get('Birch Planks'),3);assert.equal(wear.get('Wooden Axe'),55);
});
test('rollback failure surfaces recovery error rather than publishing an in-memory repair',()=>{
 const {repair,stock,wear,storage}=fixture();
 const set=storage.setItem;let writes=0;storage.setItem=(k,v)=>{if(++writes>1)throw Error('quota');set(k,v)};
 assert.equal(repair('Birch Planks','full').rollbackFailed,true);
 assert.equal(stock.get('Birch Planks'),3);assert.equal(wear.get('Wooden Axe'),55);
});
test('armor service uses same exact quote and preserves independent tool wear',()=>{
 const {stock,values,storage,wear}=fixture(),suit=armorCare({storage,key:'armor',stock,stockKey:'stock'});
 assert.equal(suit.quote('Iron Helmet','Iron Ingot','full').missing,1);
 assert.equal(suit.repair('Iron Helmet','Iron Ingot','full').ok,false);
 assert.deepEqual(suit.repair('Iron Helmet','Iron Ingot','max'),{ok:true,restored:64,count:2});
 assert.equal(suit.wear.get('Iron Helmet'),16);assert.equal(stock.has('Iron Ingot'),false);
 assert.equal(wear.get('Wooden Axe'),55);
 assert.equal(JSON.parse(values.get('armor'))[0][1],16);
});
test('strict tool saves allow legacy empty and zero, but reject malformed range and duplicate records',()=>{
 assert.deepEqual(strictWear([['Iron Axe',0]]),new Map());
 for(const raw of [null,{},[['Iron Axe',250]],[['Iron Axe',-1]],[['Iron Axe',1],['Iron Axe',1]],[['Iron Helmet',4]]])assert.equal(strictWear(raw),null);
});
