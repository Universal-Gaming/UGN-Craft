import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,PerspectiveCamera} from 'three';
import {lighting} from '../src/lighting.js';

const blocks=[{name:'Torch'},{name:'Stone'},{name:'Stellar Lantern',light:0x83f4e9}];
function rig(world=new Map()){
 const scene=new Scene(),camera=new PerspectiveCamera();
 const lamps=lighting(scene,world,blocks,camera);
 return {lamps,camera,lights:scene.children};
}
test('carried light follows each frame, changes hue and disappears on deselect',()=>{
 const {lamps,camera,lights}=rig();
 assert.equal(lights.length,6);assert.ok(lights.every(l=>l.isPointLight));
 const hand=lights.at(-1);
 lamps.update(.01,0);assert.equal(hand.color.getHex(),0xffbd70);assert.ok(hand.intensity>0);
 camera.position.set(22,7,-9);lamps.update(.01,0);
 assert.deepEqual(hand.position.toArray(),[22,6.75,-9]);
 lamps.update(.01,2);assert.equal(hand.color.getHex(),0x83f4e9);
 lamps.update(.01,null);assert.equal(hand.intensity,0);
});
test('nearest placed lamps keep priority and regain the sixth light after switching away',()=>{
 const {lamps,lights}=rig(new Map([9,7,5,4,3,2,1].map(x=>[x+',1,0',0])));
 lamps.update(0,2);
 assert.deepEqual(lights.slice(0,5).map(l=>l.position.x),[1,2,3,4,5]);
 lamps.update(0,1);assert.equal(lights[5].position.x,7);
 lamps.changed('1,1,0',null);lamps.update(0,1);
 assert.equal(lights[5].position.x,9);
 assert.equal(lights.length,6);
});
import {recipes,craftRecipe} from '../src/recipes.js';
test('a copper lantern costs exactly one torch, two copper and one glass',()=>{
 const recipe=recipes.find(r=>r.output==='Lantern'&&r.ingredients['Copper Ingot']);
 const stock=new Map([['Torch',1],['Copper Ingot',2]]);
 assert.equal(craftRecipe(recipe,stock),false);
 assert.equal(stock.get('Torch'),1);
 stock.set('Glass',1);
 assert.equal(craftRecipe(recipe,stock),true);
 assert.deepEqual([...stock.values()],[0,0,0,1]);
});
