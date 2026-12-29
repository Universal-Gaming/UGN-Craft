import test from 'node:test';
import assert from 'node:assert/strict';
import {repeatGuard,useLabel} from '../src/touch-use.js';

test('one press uses one consumable or toggles armor once, even when a crop doubles as food',()=>{
 for(const [name,category,label] of [
  ['Bread','Food','Eat'],['Reed Cake','Food','Eat'],['Carrot','Food','Eat'],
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
test('touch context follows in-range creatures and the real station/tool action',async()=>{
 const {primaryLabel}=await import('../src/touch-use.js');
 assert.equal(primaryLabel({creature:{kind:'Strider'}}),'Strike');
 assert.equal(primaryLabel({block:'Grass'}),'Mine');
 assert.equal(useLabel(null,true,false,{block:'Chest'}),'Open');
 assert.equal(useLabel(null,true,false,{block:'Oak Fence Gate'}),'Open');
 assert.equal(useLabel(null,true,false,{block:'Oak Fence Gate (Open)'}),'Close');
 assert.equal(useLabel(null,true,false,{block:'Oak Door (Open)'}),'Close');
 assert.equal(useLabel(null,true,false,{block:'Chest',building:true}),'Place');
 assert.equal(useLabel(null,false,false,{block:'Switch'}),'Toggle');
 assert.equal(useLabel({name:'Wheat',category:'Resources'},true,false,{creature:{kind:'Cow'}}),'Feed');
 assert.equal(useLabel({name:'Shears'},true,false,{creature:{kind:'Sheep'}}),'Gather');
 assert.equal(useLabel({name:'Shield'},true,false,{creature:{kind:'Strider'}}),'Block');
 assert.equal(useLabel({name:'Iron Hoe',kind:'Hoe'},true,false,{block:'Grass',canTill:true}),'Till');
 assert.equal(useLabel({name:'Iron Hoe',kind:'Hoe'},true,false,{crop:{},solo:true,block:'Wheat Crop'}),'Harvest');
 assert.equal(useLabel({name:'Wheat',category:'Resources'},true,false,{block:'Farmland',canPlant:true}),'Plant');
 assert.equal(useLabel({name:'Water Bucket'},true,false,{block:'Oak Sapling'}),'Water');
});
test('context-specific secondary actions cannot auto-repeat or retarget',()=>{
 for(const label of ['Toggle','Open','Close','Use','Read','Feed','Gather','Plant','Fill','Harvest','Rest'])assert.equal(repeatGuard({selectedItem:null,selected:null},true,label),null,label);
 assert.ok(repeatGuard({selectedItem:null,selected:1},true,'Place')());
 assert.ok(repeatGuard({selectedItem:{name:'Bow'},selected:null},true,'Shoot')());
});

test('edible crops distinguish eating from planting and prevent repeat eating',()=>{const carrot={name:'Carrot',category:'Food'};assert.equal(useLabel(carrot,true,false,{block:'Grass'}),'Eat');assert.equal(useLabel(carrot,true,false,{block:'Farmland',canPlant:true}),'Plant');assert.equal(useLabel(carrot,true,false,{block:'Farmland',canPlant:false}),'Plant');assert.equal(useLabel(carrot,true,false,{creature:{kind:'Pig'}}),'Feed');assert.equal(repeatGuard({selectedItem:carrot},true,'Eat'),null);});
test('repeated placement cannot turn into a station, creature, water or switch interaction',async()=>{
 const {placementRepeatAllowed}=await import('../src/touch-use.js');
 const inv={selected:0,selectedItem:null};
 for(const block of ['Chest','Crafting Table','Furnace','Red Bed','Switch','Stone Button','Oak Door','Water']){
  assert.equal(placementRepeatAllowed(inv,true,{block}),false,block);
  assert.equal(placementRepeatAllowed(inv,true,{block,building:true}),true,block);
 }
 assert.equal(placementRepeatAllowed(inv,true,{block:'Stone',creature:{kind:'Cow'}}),false);
 assert.equal(placementRepeatAllowed(inv,true,{block:'Stone'}),true);
 assert.equal(placementRepeatAllowed(inv,true,{}),false);
 assert.equal(placementRepeatAllowed({...inv,selected:null},true,{block:'Stone'}),false);
 assert.equal(placementRepeatAllowed({selected:null,selectedItem:{name:'Bow'}},true,{block:'Stone'}),false);
});

test('planted solo crops expose a single water action without changing bucket pouring, drinking or hosted behavior',()=>{
 const bucket={name:'Water Bucket',kind:'bucket'},crop={block:'Wheat Crop',crop:{seconds:30,watered:false},solo:true};
 assert.equal(useLabel(bucket,true,false,crop),'Water');
 assert.equal(useLabel(bucket,true,false,{...crop,crop:{seconds:0,watered:true}}),'Water');
 assert.equal(useLabel(bucket,true,false,{...crop,solo:false}),'Pour');
 assert.equal(useLabel(bucket,true,false,{block:'Farmland'}),'Pour');
 assert.equal(useLabel({name:'Water Bottle',category:'Food'},true,false,crop),'Drink');
 assert.equal(repeatGuard({selectedItem:bucket,selected:null},true,'Water'),null);
});
