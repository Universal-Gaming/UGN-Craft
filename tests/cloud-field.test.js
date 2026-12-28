import test from 'node:test';
import assert from 'node:assert/strict';
import {cloudField,cloudPlacements,cloudCapacity} from '../src/cloud-field.js';
test('seeded cloud banks are varied, deterministic and bounded',()=>{
 const field=cloudField(42);assert.deepEqual(field,cloudField(42));assert.notDeepEqual(field,cloudField(43));assert.equal(field.length,24);
 assert.ok(field.every(b=>b.puffs.length>=5&&b.puffs.length<=7&&b.puffs.every(p=>p.w>0&&p.h>0&&p.d>0)));
 assert.ok(cloudPlacements(field,0,{x:0,z:0},200).length<=cloudCapacity);
});
test('whole banks preserve silhouette and wrap correctly along both axes at remote positions',()=>{
 const [bank]=cloudField(42),a=cloudPlacements([bank],0,{x:bank.x,z:bank.z},30),b=cloudPlacements([bank],0,{x:bank.x+192*50,z:bank.z-192*40},30);
 assert.equal(a.length,bank.puffs.length);assert.equal(b.length,a.length);
 a.forEach((p,i)=>{assert.ok(Math.abs(b[i].x-p.x-192*50)<1e-9);assert.ok(Math.abs(b[i].z-p.z+192*40)<1e-9);assert.equal(p.y,b[i].y);assert.equal(p.w,b[i].w)});
 assert.deepEqual(cloudPlacements([bank],192,{x:bank.x,z:bank.z},30),a);
 assert.deepEqual(cloudPlacements([bank],0,{x:bank.x+95,z:bank.z+95},20),[]);
});
