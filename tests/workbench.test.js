import test from 'node:test';
import assert from 'node:assert/strict';
import {recipes} from '../src/recipes.js';
import {workshopGroups,filterWorkshop,chooseVariant,workshopQuote,variantKey,WORKSHOP_PAGE} from '../src/workbench.js';
import {commitRecipeBatch} from '../src/recipe-transaction.js';

const oak={output:'Stick',count:4,ingredients:{'Oak Planks':2}};
const birch={output:'Stick',count:4,ingredients:{'Birch Planks':2}};
const axe={output:'Iron Axe',count:1,ingredients:{'Iron Ingot':3,Stick:2}};
const flux={output:'Redstone Torch',count:1,ingredients:{'Redstone Dust':1,Stick:1}};
const source=[oak,birch,{...axe,ingredients:{Stick:2,'Iron Ingot':3}},axe,flux];
const category=n=>n==='Iron Axe'?'Tools':'Utility';
const stock=new Map([['Oak Planks',2],['Birch Planks',8],['Iron Ingot',1]]);
const groups=()=>workshopGroups(source,()=>true,category);

test('workshop groups one visual slot per output, deduplicating identical recipe variants',()=>{
 const result=groups();
 assert.equal(result.length,3);assert.deepEqual(result.find(g=>g.name==='Stick').variants,[oak,birch]);
 assert.equal(result.find(g=>g.name==='Iron Axe').variants.length,1);
 assert.equal(variantKey(source[2]),variantKey(axe));
 assert.equal(workshopGroups(source,r=>r!==flux,category).length,2);
 assert.equal(workshopGroups([{...oak,count:0},{...oak,ingredients:{}}],()=>true,category).length,0);
});
test('catalog handles canonical and displayed names, ingredient search, categories and ready-only',()=>{
 const rows=groups();
 assert.equal(filterWorkshop(rows,stock)[0].name,'Stick');
 assert.deepEqual(filterWorkshop(rows,stock,{query:'Birch Planks',readyOnly:true}).map(g=>g.name),['Stick']);
 assert.equal(filterWorkshop(rows,stock,{query:'Flux Powder'})[0].name,'Redstone Torch');
 assert.equal(filterWorkshop(rows,stock,{query:'Redstone Dust'})[0].name,'Redstone Torch');
 assert.deepEqual(filterWorkshop(rows,stock,{category:'Tools'}).map(g=>g.name),['Iron Axe']);
 assert.equal(filterWorkshop(rows,stock,{category:'Tools',readyOnly:true}).length,0);
 assert.equal(filterWorkshop(rows,new Map([['Birch Planks',4]]),{query:'Oak Planks',readyOnly:true}).length,0);
});
test('variant preference respects the searched ingredient, explicit choice and affordable amount',()=>{
 const group=groups().find(g=>g.name==='Stick');
 assert.equal(chooseVariant(group,stock),birch);
 assert.equal(chooseVariant(group,stock,'Oak Planks'),oak);
 assert.equal(chooseVariant(group,stock,'Stick',oak),oak);
});
test('fixed batch quotes never silently spend smaller quantities; max obeys 8 batches and 64 outputs',()=>{
 assert.deepEqual(workshopQuote(oak,stock,4),{count:4,available:1,quantity:16,ingredients:[{name:'Oak Planks',owned:2,needed:8,missing:6}],ready:false});
 assert.deepEqual(workshopQuote(birch,stock,'max'),{count:4,available:4,quantity:16,ingredients:[{name:'Birch Planks',owned:8,needed:8,missing:0}],ready:true});
 const huge={output:'Bundle',count:32,ingredients:{Stick:1}},many=new Map([['Stick',999]]);
 assert.equal(workshopQuote(huge,many,'max').quantity,64);assert.equal(workshopQuote(huge,many,4),null);
 assert.equal(workshopQuote(axe,stock,'max').ready,false);assert.equal(workshopQuote(axe,stock,8),null);
 assert.equal(workshopQuote(birch,new Map([['Birch Planks',999]]),'max').count,8);
});
test('shared crafting transaction debits selected inputs and commits output exactly once',()=>{
 const s=new Map(stock);let raw=JSON.stringify([...s]),writes=0;
 const storage={getItem:()=>raw,setItem:(k,v)=>{raw=v;writes++}};
 assert.deepEqual(commitRecipeBatch(storage,'stock',s,birch,4),{ok:true});
 assert.equal(s.get('Birch Planks'),0);assert.equal(s.get('Oak Planks'),2);assert.equal(s.get('Stick'),16);
 assert.equal(writes,1);assert.deepEqual(JSON.parse(raw),[...s]);
 assert.equal(commitRecipeBatch(storage,'stock',s,birch,4).ok,false);assert.equal(writes,1);
 raw='[]';assert.equal(commitRecipeBatch(storage,'stock',s,oak,1).reason,'changed');
 assert.equal(s.get('Oak Planks'),2);assert.equal(s.get('Stick'),16);
});
test('real catalog is substantially grouped, and every output keeps at least one original variant',()=>{
 const result=workshopGroups(recipes,()=>true,category);
 assert.ok(result.length>WORKSHOP_PAGE*3);
 assert.equal(result.length,new Set(recipes.map(r=>r.output)).size);
 assert.ok(result.find(g=>g.name==='Wooden Pickaxe').variants.length>=8);
 assert.ok(result.find(g=>g.name==='Lantern').variants.length>=2);
});
