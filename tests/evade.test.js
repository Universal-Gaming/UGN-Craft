import {evade,floorCheck} from '../src/evade.js';
import test from 'node:test';
import assert from 'node:assert/strict';
const boss={move:'Burst',wind:1,x:0,z:0,yaw:0};
const camera={position:{x:0,z:3,y:2.12},rotation:{y:0}};
test('escape direction follows camera yaw, reacts to obstacles and clears outside range',()=>{
 assert.equal(evade(boss,camera,()=>true).arrow,'↓');
 assert.equal(evade(boss,{...camera,rotation:{y:Math.PI}},()=>true).arrow,'↑');
 assert.notEqual(evade(boss,camera,(x,z)=>z<4||Math.abs(x)>1)?.arrow,'↓');
 assert.equal(evade(boss,camera,()=>false),null);
 assert.equal(evade({...boss,wind:0},camera,()=>true),null);
 assert.equal(evade({...boss,z:-3},camera,()=>true),null);
});
test('floor check rejects ledges, head obstructions and lava',()=>{
 const world=new Map([['0,0,0',0]]),clear=floorCheck(world,[{name:'Stone'},{name:'Lava'}],camera.position);
 assert.equal(clear(0,0),true);assert.equal(clear(.4,0),false);
 world.set('0,2,0',0);assert.equal(clear(0,0),false);
 world.delete('0,2,0');world.set('0,0,0',1);assert.equal(clear(0,0),false);
});
