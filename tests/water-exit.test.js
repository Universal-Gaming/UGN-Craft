import test from 'node:test';
import assert from 'node:assert/strict';
import {playerPhysics,waterExitStep,swimmingAt} from '../src/physics.js';
import {playerOverlaps,EYE} from '../src/player-collision.js';
const blocks=[{name:'Stone'},{name:'Water',fluid:true},{name:'Lava',fluid:true}];
function pool(bank=1){
 const w=new Map();
 for(let x=-3;x<=0;x++)for(let z=-2;z<=2;z++){w.set([x,-1,z].join(','),0);w.set([x,0,z].join(','),1)}
 for(let x=1;x<=3;x++)for(let z=-2;z<=2;z++)for(let y=-1;y<=bank;y++)w.set([x,y,z].join(','),0);
 return w;
}
test('real survival physics swims and jumps out of water onto a full-block bank, with collision intact',()=>{
 globalThis.document={createElement:()=>({style:{}}),body:{append(){}}};
 globalThis.location={search:'?mode=survival'};globalThis.addEventListener=()=>{};
 try{
  const w=pool(),camera={position:{x:-.15,y:1.75,z:0}},keys=new Set(['Space']),physics=playerPhysics(w,camera,keys,{},blocks);
  assert.ok(swimmingAt(w,blocks,camera.position));
  for(let i=0;i<90;i++){
   physics.step(1/60, camera.position.x<1.8?.07:0,0);
   assert.equal(playerOverlaps(w,blocks,camera.position),false);
   if(camera.position.x>1.5){keys.clear();break}
  }
  assert.ok(camera.position.x>1.5,'player escaped water');
  for(let i=0;i<60;i++)physics.step(1/60,0,0);
  assert.ok(Math.abs(camera.position.y-(1.5+EYE))<.1,'landed on dry bank');
  assert.equal(swimmingAt(w,blocks,camera.position),false);
 }finally{delete globalThis.document;delete globalThis.location;delete globalThis.addEventListener}
});
test('shoreline mantle rejects tall cliffs and head-blocked landings',()=>{
 const w=pool(),from={x:.19,y:2.12,z:0},next={x:.26,y:2.12,z:0};
 assert.ok(waterExitStep(w,blocks,from,next)>from.y);
 w.set('0,3,0',0);
 assert.equal(waterExitStep(w,blocks,from,next),null);
 assert.equal(waterExitStep(pool(3),blocks,from,next),null);
});
