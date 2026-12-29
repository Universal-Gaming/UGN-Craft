import test from 'node:test';
import assert from 'node:assert/strict';
import {skiffEnvironment,afloatCheckpoint,savedSkiffOwned,rowSkiff,skiffEye,skiffSpeed,skiffName} from '../src/skiff.js';
import {validCheckpoint} from '../src/checkpoint.js';
import {items} from '../src/items.js';
import {recipes} from '../src/recipes.js';
const blocks=[{name:'Stone'},{name:'Water',fluid:true},{name:'Lava',fluid:true}];
function pond(){
 const w=new Map();
 for(let x=-4;x<=4;x++)for(let z=-5;z<=5;z++){
  w.set([x,0,z].join(','),0);w.set([x,1,z].join(','),1);
 }
 for(let x=-4;x<=4;x++)w.set([x,1,6].join(','),0);
 return w;
}
test('skiff retains its original registry index and all matching plank recipes require six boards, two sticks and string',()=>{
 assert.equal(items[142].name,skiffName); // Preview 16-era ID; newer items append after it.
 const rs=recipes.filter(r=>r.output===skiffName);assert.equal(rs.length,9);
 assert.ok(rs.every(r=>r.count===1&&r.ingredients.Stick===2&&r.ingredients.String===1&&Object.values(r.ingredients).includes(6)));
});
test('clear water hull check rejects narrow water, obstruction, lava, missing terrain and world border',()=>{
 const w=pond(),env=skiffEnvironment(w,blocks);
 assert.ok(env.floats(0,1,0));assert.equal(env.floats(0,1,5),false);
 w.set('1,2,0',0);assert.equal(env.floats(0,1,0),false);
 w.delete('1,2,0');w.set('0,1,-1',2);assert.equal(env.floats(0,1,0),false);
 assert.equal(skiffEnvironment(pond(),blocks,(x,z)=>x<.6).floats(0,1,0),false);
});
test('launch checks bounded distance, headroom, water and swept clear rider route',()=>{
 const w=pond(),env=skiffEnvironment(w,blocks);
 const eye={x:0,y:3.12,z:6};
 assert.deepEqual(env.board(eye,[0,1,3]).pose,{x:0,y:1,z:3});
 assert.match(env.board(eye,[0,1,0]).reason,/closer/);
 assert.match(env.board(eye,[0,1,5]).reason,/clear, level water/);
 w.set('0,3,5',0);assert.match(env.board(eye,[0,1,3]).reason,/blocked/);
});
test('rowing accelerates and stops on the water boundary; never exceeds speed or tunnels',()=>{
 const env=skiffEnvironment(pond(),blocks),p={x:0,y:1,z:0,yaw:0,vx:0,vz:0};
 for(let i=0;i<100;i++){rowSkiff(p,.05,0,1,env.floats);assert.ok(env.floats(p.x,p.y,p.z));assert.ok(Math.hypot(p.vx,p.vz)<=skiffSpeed+.001)}
 assert.ok(p.z>3&&p.z<5);assert.equal(p.vz,0);
 rowSkiff(p,.05,0,-1,env.floats);assert.ok(p.vz<0);
 const x=p.x,z=p.z;rowSkiff(p,0,1,0,env.floats);assert.equal(p.x,x);assert.equal(p.z,z);
});
test('packing can land on reachable dry shore, never over a blocked path',()=>{
 const w=pond(),env=skiffEnvironment(w,blocks),eye={x:0,y:1+skiffEye,z:4.2};
 assert.equal(env.landing(eye,1).z,6);
 assert.equal(env.landing({x:0,y:1+skiffEye,z:0},1),null);
 for(let x=-4;x<=4;x++)w.set([x,3,5].join(','),0);
 assert.equal(env.landing(eye,1),null);
});
test('optional afloat checkpoint preserves legacy format and requires owning skiff and actual clear water',()=>{
 const old={position:[0,3.12,6],yaw:0,pitch:0,day:.2};
 assert.deepEqual(validCheckpoint(old),old);
 const cp={...old,position:[0,1+skiffEye,0],skiff:true};
 assert.deepEqual(validCheckpoint(cp),cp);assert.equal(validCheckpoint({...cp,skiff:'true'}),null);
 const env=skiffEnvironment(pond(),blocks);assert.equal(afloatCheckpoint(cp,true,env),true);
 assert.equal(afloatCheckpoint(cp,false,env),false);assert.equal(afloatCheckpoint({...cp,position:[0,1+skiffEye,10]},true,env),false);
 assert.equal(savedSkiffOwned({getItem:()=>JSON.stringify([[skiffName,1]])},'key'),true);
 assert.equal(savedSkiffOwned({getItem:()=>JSON.stringify([[skiffName,0]])},'key'),false);
});
test('original skiff model uses shared hull geometry and finite animated paddle poses',async()=>{
 const {skiffModel}=await import('../src/skiff-view.js');
 const view=skiffModel();let meshes=0;
 view.pose({x:7,y:12,z:3,yaw:1,vx:4,vz:2},1.4);
 view.group.updateMatrixWorld(true);view.group.traverse(o=>{assert.ok(o.matrixWorld.elements.every(Number.isFinite));if(o.isMesh)meshes++});
 assert.equal(meshes,5);assert.equal(view.group.position.y,12.42);
});
test('touch labels distinguish launch and pack without repeating either action',async()=>{
 const {useLabel,repeatGuard}=await import('../src/touch-use.js');
 const item={name:skiffName,category:'Tools',kind:'skiff'},inv={selectedItem:item,selected:null};
 assert.equal(useLabel(item,true,false,{block:'Water'}),'Launch');
 assert.equal(useLabel(item,true,false,{skiff:true,block:'Stone'}),'Pack');
 assert.equal(repeatGuard(inv,true,'Launch'),null);assert.equal(repeatGuard(inv,true,'Pack'),null);
 assert.equal(repeatGuard(inv,true),null);
});
