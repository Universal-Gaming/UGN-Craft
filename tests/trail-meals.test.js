import test from 'node:test';
import assert from 'node:assert/strict';
import {trailMeals,meals} from '../src/trail-meals.js';
import {wilds} from '../src/wilds.js';
test('each habitat meal has one effect with a saved, pausable play timer',()=>{
 for(const {meal} of wilds){
  const food=trailMeals(),type=meals[meal].effect;
  assert.equal(food.start(meal),true);food.advance(11.25);food.advance(0);
  const restored=trailMeals(food.snapshot());assert.equal(restored.scale(type),meals[meal].factor);
  restored.advance(108.75);assert.equal(restored.scale(type),1);assert.equal(restored.label,'');
 }
});
test('meal bonuses replace each other and ordinary food leaves them alone',()=>{
 const food=trailMeals({name:'unknown',seconds:800});assert.equal(food.active,null);
 food.start('Sun Crisp');food.start('Lily Jam');food.start('Bread');
 assert.equal(food.scale('stride'),1);assert.equal(food.scale('ember'),.65);
 food.clear();assert.equal(food.snapshot(),null);
});
