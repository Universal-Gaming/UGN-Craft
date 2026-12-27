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
