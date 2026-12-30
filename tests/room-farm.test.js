import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {roomFarm} from '../server/room-farm.js';

test('room crop clocks, watering, harvest and replant persist across room service restarts',t=>{
 const dir=mkdtempSync(join(tmpdir(),'ugn-farm-unit-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const pos='0,2,0',terrain=new Map([['0,1,0','Farmland']]),read=(x,y,z)=>terrain.get([x,y,z].join(','));
 let farm=roomFarm(dir);
 const plant=(...args)=>farm.plant('field',pos,'Wheat',read,name=>{terrain.set(pos,name);return true},...args);
 assert.deepEqual(plant(1000),{food:'Wheat'});assert.ok(plant(1100).error);
 assert.equal(farm.snapshot('field',read,2000).rows[0][1].ready,61000);
 assert.equal(farm.tend('field',pos,'farm-water',read,2000).advance,20000);
 assert.ok(farm.tend('field',pos,'farm-water',read,2001).error);
 farm=roomFarm(dir);
 assert.equal(farm.snapshot('field',read,3000).rows[0][1].ready,41000);
 assert.ok(farm.tend('field',pos,'farm-reap',read,40000).error);
 assert.deepEqual(farm.tend('field',pos,'farm-reap',read,41000),{food:'Wheat',count:2});
 assert.ok(farm.tend('field',pos,'farm-reap',read,41001).error);
 assert.deepEqual(farm.harvest('field',pos,read,101000),{food:'Wheat',count:3});
 terrain.delete(pos);assert.equal(farm.snapshot('field',read).rows.length,0);
 assert.equal(farm.clear('field',pos),true);assert.equal(farm.clear('field',pos),false);
});
test('failed terrain persistence rolls back crop metadata and malformed saved records fail closed',t=>{
 const dir=mkdtempSync(join(tmpdir(),'ugn-farm-unit-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const farm=roomFarm(dir),read=(_x,y)=>y===1?'Farmland':null;
 assert.ok(farm.plant('field','0,2,0','Wheat',read,()=>false,1000).error);
 assert.equal(farm.snapshot('field',read).rows.length,0);
 writeFileSync(join(dir,'.farms','field.json'),'bad');
 assert.throws(()=>roomFarm(dir).snapshot('field',read));
});
