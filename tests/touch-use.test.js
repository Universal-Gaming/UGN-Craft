import test from 'node:test';
import assert from 'node:assert/strict';
import {repeatGuard,useLabel} from '../src/touch-use.js';

test('one press uses one consumable or toggles armor once, even when a crop doubles as food',()=>{
 for(const [name,category,label] of [
  ['Bread','Food','Eat'],['Reed Cake','Food','Eat'],['Carrot','Food','Place'],
  ['Milk Bucket','Resources','Drink'],['Water Bottle','Resources','Drink'],['Iron Helmet','Armor','Equip']
 ]){
  const selectedItem={name,category};
  assert.equal(useLabel(selectedItem,true),label);
  assert.equal(repeatGuard({selectedItem},true),null);
  assert.equal(repeatGuard({selectedItem},false)(),true);
  assert.equal(useLabel(selectedItem,false),'Place');
 }
});
test('hold shield, ranged attacks, building and mining continue only for their initial selection',()=>{
 for(const [name,label] of [['Shield','Block'],['Bow','Shoot'],['Crossbow','Shoot'],['Iron Pickaxe','Place']]){
  const inv={selectedItem:{name},selected:null};
  assert.equal(useLabel(inv.selectedItem,true),label);
  const check=repeatGuard(inv,true);assert.ok(check());
  inv.selectedItem=null;assert.equal(check(),false);
 }
 for(const secondary of [true,false]){
  const inv={selectedItem:null,selected:0};
  const check=repeatGuard(inv,secondary);assert.ok(check());
  inv.selected=1;assert.equal(check(),false);
 }
});
test('a held fishing rod never automatically reels or casts again',()=>{
 const inv={selectedItem:{name:'Fishing Rod'},selected:null};
 assert.equal(useLabel(inv.selectedItem,true),'Cast');
 assert.equal(useLabel(inv.selectedItem,true,true),'Reel');
 assert.equal(useLabel(inv.selectedItem,false,true),'Reel');
 assert.equal(repeatGuard(inv,true),null);
});
