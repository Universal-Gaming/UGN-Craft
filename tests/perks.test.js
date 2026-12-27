import test from 'node:test';
import assert from 'node:assert/strict';
import {progression} from '../src/progression.js';
import {loadout} from '../src/perks.js';
test('XP gates one perk at a time and restores only unlocked perks',()=>{
 const xp=progression(9),p=loadout(xp,'ward');assert.equal(p.current,undefined);
 assert.ok(!p.equip('stride'));xp.gain(1);assert.ok(p.equip('stride'));assert.equal(p.scale('stride'),1.12);
 xp.gain(80);assert.ok(p.equip('ward'));assert.equal(p.scale('stride'),1);assert.equal(p.scale('ward'),.8);
 assert.equal(loadout(xp,p.current.id).current.name,'Aegis');assert.ok(p.equip(null));assert.equal(p.scale('ward'),1);
});
test('Vein Seeker preserves harvest requirements and never makes bedrock breakable',()=>{
 const p=loadout(progression(40),'delver'),pick={kind:'Pickaxe'};
 assert.equal(p.mining({hits:3,drop:'Cobble'},pick).hits,2);
 for(const hits of [3,Infinity])assert.equal(p.mining({hits,drop:null},pick).hits,hits);
});
