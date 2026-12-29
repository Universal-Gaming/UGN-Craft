import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {worldState} from '../server/world-state.js';
import {roomFarm} from '../server/room-farm.js';
test('shared farm clock, irrigation, harvest serialization and durable replay',()=>{
 const dir=mkdtempSync('/tmp/ugn-farm-');try{
 const worlds=worldState(dir),key='room';let now=100000;
 const read=(x,y,z)=>worlds.get(key).get([x,y,z].join(','))??null;
 let farm=roomFarm(dir,worlds,()=>now);
 const op=(op,pos,expected,name,id=randomUUID())=>farm.act(key,{op,pos,expected,name,id},read);
 worlds.edit(key,{pos:'0,0,0',name:'Dirt'});worlds.edit(key,{pos:'1,0,0',name:'Water'});
 assert.equal(op('farm-till','0,0,0','Dirt','Farmland').status,'accepted');
 assert.equal(op('farm-plant','0,1,0',null,'Wheat Crop').status,'accepted');
 assert.equal(farm.snapshot(key,read).rows[0][1].ready,now+45000);
 assert.equal(farm.protectedEdit(key,{pos:'0,0,0',name:null}),true);
 assert.equal(op('farm-reap','0,1,0','Wheat Crop','Wheat Crop').status,'rejected');
 assert.equal(op('farm-water','0,1,0','Wheat Crop','Wheat Crop').advance,20000);
 assert.equal(op('farm-water','0,1,0','Wheat Crop','Wheat Crop').status,'rejected');
 now+=25000;const id=randomUUID();
 const reap=op('farm-reap','0,1,0','Wheat Crop','Wheat Crop',id);assert.equal(reap.count,2);
 assert.equal(op('farm-reap','0,1,0','Wheat Crop','Wheat Crop').status,'rejected');
 farm=roomFarm(dir,worlds,()=>now);assert.deepEqual(farm.receipt(key,id),reap);
 assert.equal(op('farm-break','0,1,0','Wheat Crop',null).count,1);
 assert.equal(op('farm-break','0,1,0','Wheat Crop',null).status,'rejected');
 assert.deepEqual(farm.snapshot(key,read).rows,[]);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
test('farm journal recovers a committed terrain mutation after a lost response',()=>{
 const dir=mkdtempSync('/tmp/ugn-farm-');try{
 const w=worldState(dir),key='room',pos='0,1,0',id=randomUUID();
 w.edit(key,{pos:'0,0,0',name:'Farmland'});
 const read=(x,y,z)=>w.get(key).get([x,y,z].join(','))??null;
 const broken={get:w.get,edit(...args){w.edit(...args);throw Error('simulated crash')}};
 assert.throws(()=>roomFarm(dir,broken,()=>1000).act(key,{id,op:'farm-plant',pos,expected:null,name:'Carrot Crop'},read));
 const farm=roomFarm(dir,worldState(dir),()=>1000);
 assert.equal(farm.receipt(key,id).status,'accepted');
 assert.equal(farm.snapshot(key,read).rows[0][1].food,'Carrot');
 }finally{rmSync(dir,{recursive:true,force:true})}
});
