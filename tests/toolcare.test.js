import test from 'node:test';
import assert from 'node:assert/strict';
import {maxWear,readWear,condition,repairPlan,repairOne,wearOnce} from '../src/toolcare.js';
import {ownedArmor,changeArmor,armorProtection} from '../src/armor.js';

test('tool wear uses legacy limits, not armor or relic tools, and sanitizes corrupt saves',()=>{
 assert.equal(maxWear('Iron Pickaxe'),250);
 for(const n of ['Iron Helmet','Eclipse Saber','Iron Ingot','Wooden Pickaxe extra'])assert.equal(maxWear(n),0);
 const wear=readWear([['Iron Pickaxe',999],['Wooden Axe',-2],['Stone Axe',12.5],['Iron Helmet',11],['Diamond Sword',80]]);
 assert.deepEqual([...wear],[['Iron Pickaxe',249],['Diamond Sword',80]]);
 assert.deepEqual(wearOnce(wear,'Iron Pickaxe'),{broken:true,percent:0});
 assert.equal(wear.has('Iron Pickaxe'),false);
});
test('one matching material repairs up to forty percent of one existing tool',()=>{
 const stock=new Map([['Iron Pickaxe',2],['Iron Ingot',2]]);
 const wear=readWear([['Iron Pickaxe',170]]);
 assert.equal(repairPlan(stock,wear,'Iron Pickaxe').restore,100);
 assert.equal(repairOne(stock,wear,'Iron Pickaxe','Iron Ingot'),true);
 assert.equal(stock.get('Iron Pickaxe'),2);
 assert.equal(stock.get('Iron Ingot'),1);
 assert.equal(condition(wear,'Iron Pickaxe').left,180);
 assert.equal(repairOne(stock,wear,'Iron Pickaxe','Iron Ingot'),true);
 assert.equal(condition(wear,'Iron Pickaxe').left,250);
 assert.equal(repairOne(stock,wear,'Iron Pickaxe','Iron Ingot'),false);
});
test('repair does not spend wrong or missing material and respects allowed registry items',()=>{
 const stock=new Map([['Wooden Sword',1],['Pale Oak Planks',2],['Birch Planks',1]]);
 const wear=readWear([['Wooden Sword',20]]);
 const p=repairPlan(stock,wear,'Wooden Sword',n=>n!=='Birch Planks');
 assert.equal(p.material,'Pale Oak Planks');
 assert.equal(repairOne(stock,wear,'Wooden Sword','Birch Planks',n=>n!=='Birch Planks'),false);
 assert.equal(wear.get('Wooden Sword'),20);
 assert.equal(repairOne(stock,wear,'Wooden Sword','Pale Oak Planks',n=>n!=='Birch Planks'),true);
 assert.equal(wear.get('Wooden Sword'),undefined);
 assert.equal(stock.get('Pale Oak Planks'),1);
 stock.delete('Wooden Sword');wear.set('Wooden Sword',5);
 assert.equal(repairPlan(stock,wear,'Wooden Sword'),null);
});
test('wear warns once crossing a critical threshold and never damages another tool',()=>{
 const wear=readWear([['Iron Axe',185]]);
 assert.equal(wearOnce(wear,'Iron Axe').warning,true);
 assert.equal(wearOnce(wear,'Iron Axe').warning,false);
 assert.equal(wearOnce(wear,'Iron Helmet'),null);
 assert.equal(wear.has('Iron Helmet'),false);
});
test('armor loadout equips only matching owned slots, unequips and prunes missing pieces',()=>{
 const stock=new Map([['Iron Helmet',1],['Diamond Helmet',1],['Iron Boots',1]]);
 let armor=ownedArmor({Helmet:'Iron Helmet',Boots:'Diamond Helmet',Chestplate:'Iron Chestplate'},stock);
 assert.deepEqual(armor,{Helmet:'Iron Helmet'});
 assert.equal(changeArmor(armor,stock,'Helmet','Iron Boots'),null);
 armor=changeArmor(armor,stock,'Helmet','Diamond Helmet');
 armor=changeArmor(armor,stock,'Boots','Iron Boots');
 assert.equal(armorProtection(armor),.16);
 stock.delete('Iron Boots');assert.deepEqual(ownedArmor(armor,stock),{Helmet:'Diamond Helmet'});
 assert.deepEqual(changeArmor(armor,stock,'Helmet',null),{});
});
