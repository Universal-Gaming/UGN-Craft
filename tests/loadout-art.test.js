import test from 'node:test';
import assert from 'node:assert/strict';
import {suitArmor,drawLoadout} from '../src/loadout-art.js';
test('expedition suit palette follows each equipped armor tier and ignores unknown gear',()=>{
 assert.deepEqual(suitArmor({Helmet:'Iron Helmet'},'Helmet'),['#788b9f','#cedce5','#44556b']);
 assert.equal(suitArmor({Helmet:'Fake Helmet'},'Helmet'),null);
 assert.equal(suitArmor({},'Boots'),null);
 assert.notDeepEqual(suitArmor({Boots:'Diamond Boots'},'Boots'),suitArmor({Boots:'Leather Boots'},'Boots'));
});
test('loadout artwork paints only bounded pixels and changes when armor or color changes',()=>{
 const paint=(gear,base)=>{const a=[],ctx={fillStyle:'',clearRect(){},fillRect(...r){a.push([...r,this.fillStyle])}};drawLoadout(ctx,gear,base);return a};
 const normal=paint({},'#6250a1'),equipped=paint({Helmet:'Iron Helmet',Boots:'Diamond Boots'},'#6250a1');
 assert.ok(normal.length>20&&equipped.length>normal.length);
 assert.ok(equipped.every(([x,y,w,h])=>x>=0&&y>=0&&x+w<=64&&y+h<=80));
 assert.notDeepEqual(normal,paint({},'#156366'));
});
