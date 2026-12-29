import test from 'node:test';
import assert from 'node:assert/strict';
import {surfaceReading,shoalCandidates,shoalClear,shoalLimits,keepShoal,swimFish} from '../src/tidewatch.js';
import {castAccess,fishingHint} from '../src/tidecast.js';
import {shoalGeometry,shoalView} from '../src/shoal-view.js';
import {Scene,PerspectiveCamera,Vector3} from 'three';
const pond=new Map();
for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++)for(let y=0;y<=2;y++)pond.set([x,y,z].join(','),'Water');
const read=(x,y,z)=>pond.get([x,y,z].join(','));
const at=p=>p.y<=2.42&&read(Math.round(p.x),Math.round(p.y),Math.round(p.z))==='Water';
test('surface reading distinguishes open surface, roof, deep column and dry terrain',()=>{
 assert.deepEqual(surfaceReading(read,{x:0,y:.7,z:0}),{kind:'surface',blocks:2});
 assert.equal(surfaceReading(read,{x:0,y:5,z:0}),null);
 assert.deepEqual(surfaceReading((x,y,z)=>y<=2?'Water':'Stone',{x:0,y:1,z:0}),{kind:'covered',blocks:null});
 assert.deepEqual(surfaceReading(()=> 'Flowing Water',{x:0,y:0,z:0}),{kind:'deep',blocks:16});
});
test('bounded candidates spawn only in water, avoid solitary cells and avoid existing schools',()=>{
 let probes=0;const count=(...args)=>{probes++;return read(...args)};
 const old=[{x:0,y:1,z:0}];
 const points=shoalCandidates(count,at,{x:0,y:1,z:0},shoalLimits[0],old);
 assert.equal(points.length,6);assert.ok(probes<700);
 assert.ok(points.every(p=>shoalClear(at,p)&&Math.hypot(p.x,p.y-1,p.z)>=1.7));
 assert.deepEqual(shoalCandidates(()=>undefined,()=>false,{x:0,y:0,z:0},14),[]);
 assert.deepEqual(shoalCandidates((x,y,z)=>x===0&&z===0&&y===0?'Water':null,()=>true,{x:0,y:0,z:0},14),[]);
});
test('fish turn within real water bounds, are culled when water disappears or player leaves',()=>{
 const fish={x:5,y:1,z:0,yaw:Math.PI/2,speed:.8,turn:1};
 for(let i=0;i<100;i++){swimFish(fish,.05,at);assert.ok(shoalClear(at,fish))}
 assert.equal(keepShoal(fish,{x:0,y:1,z:0},at),true);
 assert.equal(keepShoal(fish,{x:45,y:0,z:0},at),false);
 assert.equal(keepShoal(fish,{x:0,y:1,z:0},()=>false),false);
});
test('fishing validates surface, line of sight, distance and immersion',()=>{
 const eye={x:0,y:4,z:8},p=[0,2,4];
 assert.deepEqual(castAccess(read,()=>false,eye,p),{habitat:'Deepwater'});
 assert.equal(castAccess(read,(x,y,z)=>z===6,eye,p).reason,'Fishing line blocked');
 assert.equal(castAccess(read,()=>false,{...eye,z:20},p).reason,'Water is out of casting range');
 assert.equal(castAccess(read,()=>false,eye,p,true).reason,'Surface before casting');
 assert.match(castAccess(read,()=>false,eye,[0,1,4]).reason,/exposed water/);
 assert.match(fishingHint('Deepwater'),/Silverfin/);
});
test('original shared shoal geometry and one instanced render update remain bounded',()=>{
 const g=shoalGeometry();g.computeBoundingBox();assert.ok(g.boundingBox.min.z>-.3&&g.boundingBox.max.z<.3);assert.ok(g.attributes.color.count===g.attributes.position.count);g.dispose();
 const scene=new Scene(),world=new Map([...pond.keys()].map(k=>[k,0])),camera=new PerspectiveCamera();
 camera.position.copy(new Vector3(0,1,0));
 const view=shoalView(scene,world,[{name:'Water'}],camera,()=>.4);
 view.update(.05,0);assert.ok(view.count>0&&view.count<=6);assert.equal(scene.children.length,1);
 assert.equal(scene.children[0].count,view.count);assert.ok(scene.children[0].isInstancedMesh);
 view.update(.05,2);view.update(.8,2);assert.ok(view.count<=14);
 world.clear();view.update(.05,0);assert.equal(view.count,0);assert.equal(scene.children[0].count,0);
});
