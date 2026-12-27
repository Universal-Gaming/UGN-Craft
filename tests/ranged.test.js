import test from 'node:test';
import assert from 'node:assert/strict';
import {combatCooldown} from '../src/combat.js';
import {shoot} from '../src/ranged.js';
for(const [weapon,ms] of [['Bow',650],['Crossbow',1100]]){
 test(weapon+' consumes once per shot, empty quiver never locks melee',()=>{
  const attacks=combatCooldown();
  let saves=0;
  const inv={stock:new Map(),refresh(){saves++}};
  assert.equal(shoot(weapon,true,inv,attacks,0),'empty');
  inv.stock.set('Arrow',2);
  assert.equal(shoot(weapon,true,inv,attacks,0),'fired');
  assert.equal(shoot(weapon,true,inv,attacks,ms-1),'cooldown');
  assert.equal(inv.stock.get('Arrow'),1);
  assert.equal(shoot(weapon,true,inv,attacks,ms),'fired');
  assert.equal(inv.stock.get('Arrow'),0);
  assert.equal(shoot(weapon,true,inv,attacks,ms*2),'empty');
  assert.ok(attacks.use(ms*2,360));
  assert.equal(shoot(weapon,false,inv,attacks,ms*2+360),'fired');
  assert.equal(saves,2);
 });
}
