import test from 'node:test';
import assert from 'node:assert/strict';
import {playerPhysics} from '../src/physics.js';
import {look} from '../src/look.js';

function walk({enabled=true,wall=false,roof=false,lava=false,edge=false,dt=1/60,sign=1}={}){
 const world=new Map(),camera={position:{x:0,y:2.12,z:0}};
 for(let i=0;i<=7;i++)world.set([i*sign,i?1:0,0].join(','),0);
 if(wall)world.set(sign+',2,0',0);
 if(roof)world.set('0,3,0',0);
 if(lava)world.set(sign+',2,0',1);
 const keys=new Set(edge?['ControlLeft']:[]);
 look.autoJump=enabled;
 const physics=playerPhysics(world,camera,keys,{},[{name:'Stone'},{name:'Flowing Lava',fluid:true}]);
 let peak=0;
 for(let i=0;i<Math.round(1/dt);i++){
  physics.step(dt,4*dt*sign,0);
  peak=Math.max(peak,camera.position.y);
 }
 return {x:camera.position.x*sign,y:camera.position.y,peak};
}
test('auto jump uses real walking physics and respects obstacles, hazards and Edge',()=>{
 globalThis.document={createElement:()=>({style:{}}),body:{append(){}}};
 globalThis.location={search:'?mode=survival'};
 globalThis.addEventListener=()=>{};
 try{
  for(const dt of [.05,1/60,1/120])for(const sign of [1,-1]){
   const r=walk({dt,sign});assert.ok(r.x>2&&r.y>=3.11&&r.y<3.21,JSON.stringify(r));
  }
  for(const opts of [{enabled:false},{wall:true},{roof:true},{lava:true},{edge:true}]){
   const r=walk(opts);assert.ok(r.peak<=2.13&&r.x<.3,JSON.stringify(opts));
  }
 }finally{delete globalThis.document;delete globalThis.location;delete globalThis.addEventListener;delete look.autoJump}
});
