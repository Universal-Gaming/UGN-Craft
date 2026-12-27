import test from 'node:test';
import assert from 'node:assert/strict';
import {footprint} from '../src/shadow-footprint.js';
const blocks=[{name:'Grass'},{name:'Water'},{shape:'plant'}];
test('contact shadow ends at a ledge and shares continuous texture coordinates',()=>{
 const world=new Map([['-1,2,0',0],['0,2,0',1]]);
 const parts=()=>{const result=[];footprint({x:-.5,y:2.5,z:0},.4,world,blocks,(...a)=>result.push(a));return result};
 assert.equal(parts().length,1);
 world.delete('0,2,0');assert.equal(parts().length,1);
 world.set('0,1,0',0);world.set('0,2,0',2);
 const [a,b]=parts();assert.equal(a[1],b[0]);assert.equal(a[6],b[5]);
 assert.ok(b[4]<a[4]&&b[9]<a[9]);
});
test('even a large guardian covers at most nine tiles',()=>{
 const result=[];footprint({x:0,y:1.5,z:0},.9,{get:()=>0},blocks,(...a)=>result.push(a));
 assert.equal(result.length,9);
});
