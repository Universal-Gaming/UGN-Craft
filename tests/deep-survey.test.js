import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deepLandmark,deepSurvey} from '../src/deep-survey.js';
import {generateChunk,blocks} from '../src/world.js';
import {safePosition} from '../src/checkpoint.js';
import {roofExposure} from '../src/cave-light.js';

const seed=42;
const spots=[[-1,0],[0,0],[1,1]];
function fixture(){
 const world=new Map();
 for(const [cx,cz] of spots)for(const [pos,id] of generateChunk(seed,cx,cz,'underdeep'))world.set(pos,id);
 return {seed,world,blocks,limit:null};
}
test('survey locations are stable, naturally standing under rock and across negative chunks',()=>{
 const {world}=fixture();
 for(const [cx,cz] of spots){
  const q=deepLandmark(seed,cx,cz);
  assert.ok(q);assert.equal(q.deep,true);assert.deepEqual(q,deepLandmark(seed,cx,cz));
  assert.equal(Math.floor(q.x/16),cx);assert.equal(Math.floor(q.z/16),cz);
  assert.ok(safePosition(world,blocks,[q.x,q.y,q.z]));
  assert.ok(roofExposure(world,blocks,q).rock>=.6);
 }
});
test('visiting distinct chambers earns depth XP and third-site bonus once, even after reload',()=>{
 const opts=fixture(),s=deepSurvey(opts);
 const points=spots.map(([x,z])=>deepLandmark(seed,x,z));
 assert.deepEqual(s.hint(points[0]),points[0]);
 assert.equal(s.enter(points[0]).xp,25);
 assert.equal(s.hint(points[0]),null);
 assert.equal(s.enter(points[0]),null);
 assert.equal(s.enter(points[1]).xp,25);
 assert.equal(s.enter(points[2]).xp,45);
 const restored=deepSurvey({...opts,saved:JSON.parse(JSON.stringify(s.snapshot()))});
 assert.deepEqual(restored.locations(),s.locations());assert.equal(restored.count,3);
 for(const p of points)assert.equal(restored.enter(p),null);
 assert.equal(restored.nearby(points[1])[0].name,points[1].name);
});
test('surface visitors, unavailable terrain, obstructed sites, disabled mode and bounds do not earn XP',()=>{
 const opts=fixture(),q=deepLandmark(seed,-1,0),s=deepSurvey(opts);
 assert.equal(s.hint({...q,y:22}),null);
 assert.equal(s.enter({...q,y:22}),null);
 assert.equal(deepSurvey({...opts,world:new Map()}).enter(q),null);
 assert.equal(deepSurvey({...opts,enabled:false}).enter(q),null);
 assert.equal(deepSurvey({...opts,limit:4}).enter(q),null);
 opts.world.set([q.x,Math.round(q.y),q.z].join(','),blocks.findIndex(b=>b.name==='Stone'));
 assert.equal(s.enter(q),null);assert.equal(s.count,0);
});
test('survey restores bounded valid data, ignores malformed sites and never crosses world boundaries',()=>{
 const opts=fixture(),q=deepLandmark(seed,-1,0);
 const s=deepSurvey({...opts,saved:[null,{x:'-7',z:6,y:-13.88},{x:0,z:0,y:99},q,q]});
 assert.equal(s.count,1);
 const isolated=deepSurvey({...opts,saved:[]});assert.equal(isolated.count,0);
 assert.equal(deepSurvey({...opts,limit:4,saved:[q]}).count,0);
});
