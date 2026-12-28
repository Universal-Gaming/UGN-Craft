import test from 'node:test';
import assert from 'node:assert/strict';
import {atlasViewport,atlasGesture} from '../src/atlas-viewport.js';

test('map pan, focus, zoom and projection are independent of player position',()=>{
 const v=atlasViewport(640,336);
 const player={x:-22,z:100};v.focus(player);
 assert.deepEqual(v.project(player),[320,168]);
 v.pan(80,-40);
 assert.deepEqual(v.center,{x:-42,z:110});
 assert.deepEqual(v.project(player),[400,128]);
 assert.deepEqual(v.location(400,128),player);
 v.zoom(-1);assert.equal(v.scale,2);assert.deepEqual(v.center,{x:-42,z:110});
 assert.deepEqual(v.marker(320,168),{x:-42,z:110});
 assert.deepEqual(player,{x:-22,z:100});
 v.focus(player);assert.deepEqual(v.project(player),[320,168]);
});
test('zoom is bounded and selected markers stay within finite world boundaries',()=>{
 const v=atlasViewport(640,336,64);
 for(let i=0;i<8;i++)v.zoom(-1);
 assert.equal(v.scale,.5);assert.equal(v.canZoomOut,false);
 v.pan(-9999,9999);assert.deepEqual(v.center,{x:63,z:-64});
 assert.deepEqual(v.marker(640,0),{x:63,z:-64});
 v.focus({x:1e9,z:1});assert.deepEqual(v.center,{x:63,z:-64});
 for(let i=0;i<8;i++)v.zoom(1);
 assert.equal(v.scale,8);assert.equal(v.canZoomIn,false);
 assert.equal(v.visible({x:63,z:-64}),true);assert.equal(v.visible({x:-64,z:63}),false);
});
test('a tap sets a destination but dragging and cancellation do not',()=>{
 const g=atlasGesture();
 assert.equal(g.start(1,0,0),true);assert.equal(g.move(1,4,3),null);assert.equal(g.end(1),'tap');
 g.start(2,10,10);assert.deepEqual(g.move(2,22,9),{dx:12,dy:-1});
 assert.deepEqual(g.move(2,30,19),{dx:8,dy:10});assert.equal(g.end(2),'drag');
 g.start(3,0,0);assert.equal(g.start(4,8,3),false);assert.equal(g.end(3),null);assert.equal(g.end(4),null);
 g.start(5,0,0);g.cancel();assert.equal(g.end(5),null);
});
