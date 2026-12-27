import test from 'node:test';
import assert from 'node:assert/strict';
import {miningRule,oreHint} from '../src/mining.js';
import {wilds} from '../src/wilds.js';

test('deposit protection, warnings and yields follow actual pick tiers',()=>{
 for(const [name,minimum] of [['Iron Ore','Stone'],['Star-Iron Ore','Stone'],['Diamond Ore','Iron'],['Obsidian','Diamond'],...wilds.map(w=>[w.ore,'Wooden'])]){
  const block={name},empty=miningRule(block,null);
  assert.equal(oreHint(block,empty).locked,true);
  assert.ok(oreHint(block,empty).text.startsWith(minimum));
  assert.equal(oreHint(block,empty,true).locked,false);
  const ok=miningRule(block,{name:minimum+' Pickaxe',kind:'Pickaxe'});
  assert.ok(ok.drop);
  assert.deepEqual(oreHint(block,ok),{locked:false,text:'Drops '+ok.drop});
  assert.equal(oreHint(block,null),null);
 }
 for(const name of ['Stone','Grass','Bedrock','Vault Cache'])assert.equal(oreHint({name},miningRule({name})),null);
});
