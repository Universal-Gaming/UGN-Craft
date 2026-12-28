import test from 'node:test';
import assert from 'node:assert/strict';
import {atlasViewport,atlasMultiGesture} from '../src/atlas-viewport.js';
test('cursor-centered zoom preserves the world position and respects borders',()=>{
 const v=atlasViewport(640,336);
 v.focus({x:18,z:-5});const anchor=v.location(510,70);
 assert.equal(v.zoomAt(1,510,70),true);assert.deepEqual(v.location(510,70),anchor);
 assert.equal(v.zoomAt(1,510,70),false);
 assert.equal(v.zoomAt(-1,510,70),true);assert.deepEqual(v.location(510,70),anchor);
 const bounded=atlasViewport(640,336,64);bounded.focus({x:63,z:63});bounded.zoomAt(-1,0,0);
 assert.ok(bounded.center.x<=63&&bounded.center.z<=63);
});
test('two finger pinch and midpoint translation never place a waypoint on release',()=>{
 const g=atlasMultiGesture();assert.ok(g.start(1,10,10));assert.ok(g.start(2,30,10));
 const a=g.move(2,50,10);assert.equal(a.zoom,1);assert.deepEqual([a.dx,a.dy,a.cx,a.cy],[10,0,30,10]);
 assert.equal(g.move(2,28,10).zoom,-1);
 assert.equal(g.end(2),null);assert.equal(g.move(1,40,40),null);assert.equal(g.end(1),'drag');
 g.start(3,3,3);assert.equal(g.end(3),'tap');
});
test('third contact and cancellation cannot generate a waypoint',()=>{
 const g=atlasMultiGesture();g.start(1,0,0);g.start(2,10,0);g.start(3,5,5);
 assert.equal(g.move(2,40,0),null);g.end(2);g.cancel();assert.equal(g.end(1),null);
 g.start(4,5,5);assert.equal(g.end(4),'tap');
});
