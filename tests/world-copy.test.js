import {copyWorld} from '../src/world-copy.js';
import test from 'node:test';
import assert from 'node:assert/strict';
const source='abcdefgh',target='abcd1234',library='ugncraft-world-library-v1';
function fixture(){
 const values=new Map([[library,JSON.stringify([{id:source,seed:42,name:'Home',mode:'survival',preset:'vaults',size:'256'}])]]);
 for(const key of ['world-v5:42','survival-stock:42','chests:42','checkpoint-v1:42:survival','trail-color-v1:42','tidecast-v1:42','honors-v1:42','build-record-v1:42']){
  values.set('ugncraft-'+key+':world:'+source,key);
 }
 values.set('ugncraft-chests:42:world:'+source+':looted','claimed');
 values.set('other:42:world:'+source,'private');
 return {values,getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
}
test('copy saves and looted flags without unrelated keys or shared writes',()=>{
 const s=fixture(),before=new Map(s.values);
 const copy=copyWorld(s,source,target);
 assert.equal(copy.name,'Home (copy)');assert.equal(copy.preset,'vaults');
 for(const [key,value] of before){
  if(key===library)continue;
  assert.equal(s.getItem(key),value);
  assert.equal(s.getItem(key.replace(source,target)),key.startsWith('other')?null:value);
 }
 assert.equal(copyWorld(s,source,'efgh1234').name,'Home (copy 2)');
 assert.equal(copyWorld(s,source,target),null);
});
test('quota failure even on final library write rolls back only new keys',()=>{
 const s=fixture(),before=new Map(s.values);
 s.setItem=(k,v)=>{if(k===library)throw Error('quota');s.values.set(k,v)};
 assert.equal(copyWorld(s,source,target),null);assert.deepEqual(s.values,before);
});
