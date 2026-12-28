import test from 'node:test';
import assert from 'node:assert/strict';
import {objective} from '../src/objective.js';
import {createExpedition,goals,frontierGoals} from '../src/expedition.js';
test('a later pinned goal tracks partial progress and automatically releases on completion',()=>{
 const e=createExpedition();
 e.record('craft','Torch',2);
 const restored=createExpedition(e.snapshot());
 const selected=objective(restored.entries,'light');
 assert.equal(selected.goal.count,2);
 assert.equal(selected.pin,'light');
 restored.record('craft','Torch',2);
 const next=objective(restored.entries,selected.pin);
 assert.equal(next.pin,null);assert.equal(next.goal.id,'timber');
});
test('world-specific goals never override other journals or completed expeditions',()=>{
 const frontier=createExpedition({},[...goals,...frontierGoals]);
 assert.equal(objective(frontier.entries,'stellar').goal.id,'stellar');
 assert.equal(objective(createExpedition().entries,'stellar').pin,null);
 const done=goals.map(g=>({...g,done:true}));
 assert.deepEqual(objective(done,'timber'),{goal:undefined,pin:null});
});

test('objective recipe scope uses the real progression matcher and only the current world goals',async()=>{
 const {recipeGoal}=await import('../src/expedition.js');
 const {recipes}=await import('../src/recipes.js');
 const {availableBatches}=await import('../src/batches.js');
 assert.equal(recipeGoal('stone'),null);assert.equal(recipeGoal('beacon'),null);assert.equal(recipeGoal('unknown',true),null);
 assert.equal(recipeGoal('beacon',true).matches('Stellar Lantern'),true);
 const stock=new Map([['Birch Log',3]]),planks=recipeGoal('planks');
 const ready=recipes.filter(r=>planks.matches(r.output)&&availableBatches(r,stock)>0);
 assert.deepEqual(ready.map(r=>r.output),['Birch Planks']);
 const e=createExpedition({timber:3});assert.equal(e.next.id,'planks');
 for(const r of ready)assert.ok(e.record('craft',r.output,r.count));
 assert.equal(e.next.id,'tool');
 assert.ok(recipeGoal('tool').matches('Wooden Pickaxe'));assert.ok(!recipeGoal('tool').matches('Wooden Sword'));
});
