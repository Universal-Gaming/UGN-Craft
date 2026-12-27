import test from 'node:test';
import assert from 'node:assert/strict';
import {trials} from '../src/guardian-trials.js';
import {vaults} from '../src/vaults.js';
const v=vaults[0],p={x:v.x,y:20,z:v.z},m={kind:v.boss,id:1,hp:v.hp,y:19};
test('only uninterrupted full-health starts qualify for personal bests',()=>{
 const t=trials({unknown:500,[v.boss]:-8});
 t.update(1,p,[{...m,hp:4}]);assert.equal(t.finish(v.boss),null);
 for(const end of [[1,p,[m],true],[1,{...p,z:v.z+7},[m]],[1,p,[]],[1,p,[{...m,id:3,hp:2}]]]){
  t.update(1,p,[m]);t.update(...end);assert.equal(t.finish(v.boss),null);
 }
 t.update(1,p,[m]);t.update(0,p,[]);t.update(.32,p,[{...m,hp:3}]);
 assert.deepEqual(t.finish(v.boss),{ms:1320,record:true});
 assert.equal(t.finish(v.boss),null);
 const restored=trials(t.snapshot());
 restored.update(2,p,[m]);assert.equal(restored.finish(v.boss).record,false);
 assert.deepEqual(restored.snapshot(),{[v.boss]:1320});
});

import {medals,targets} from '../src/guardian-trials.js';
import {collection,equipped} from '../src/trail-colors.js';
test('Pulsar requires three qualifying solo times and stays out of other presets',()=>{
 const times=Object.fromEntries(vaults.map((v,i)=>[v.boss,targets[i]]));
 const colors=()=>collection({trials:medals(trials(times))},true);
 assert.equal(equipped(colors(),'pulsar').id,'pulsar');
 times[v.boss]++;
 assert.equal(equipped(colors(),'pulsar').id,'nova');
 for(const list of [collection({},true),collection({trials:3},false)])assert.ok(!list.some(c=>c.id==='pulsar'));
});
