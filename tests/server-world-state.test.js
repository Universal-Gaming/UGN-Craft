import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {worldState} from '../server/world-state.js';
function fixture(t){const dir=mkdtempSync(join(tmpdir(),'ugn-snapshot-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));return dir}
test('room edits are persisted before success and reloaded after restart',t=>{
 const dir=fixture(t),w=worldState(dir);assert.equal(w.edit('vaults.42.trail-42',{pos:'0,0,0',name:'Stone'}),true);
 assert.equal(w.edit('vaults.42.trail-42',{pos:'1,0,0',name:null}),true);
 assert.deepEqual(worldState(dir).get('vaults.42.trail-42'),new Map([['0,0,0','Stone'],['1,0,0',null]]));
});
test('failed save rolls back both overwrite and addition without replacing the on-disk world',t=>{
 const dir=fixture(t),w=worldState(dir);w.edit('room',{pos:'0,0,0',name:'Stone'});
 const original=readFileSync(join(dir,'room.json'),'utf8');mkdirSync(join(dir,'room.json.tmp'));
 assert.throws(()=>w.edit('room',{pos:'0,0,0',name:null}));
 assert.throws(()=>w.edit('room',{pos:'1,0,0',name:'Glass'}));
 assert.deepEqual(w.get('room'),new Map([['0,0,0','Stone']]));
 assert.equal(readFileSync(join(dir,'room.json'),'utf8'),original);
});
test('corrupt or duplicate saves fail closed and never become empty overwrite targets',t=>{
 const dir=fixture(t);const file=join(dir,'room.json');const w=worldState(dir);
 for(const data of ['not JSON','{}','[["0,0,0","Stone"],["0,0,0",null]]']){
  writeFileSync(file,data);assert.throws(()=>w.get('room'));assert.throws(()=>w.edit('room',{pos:'0,0,0',name:'Glass'}));
  assert.equal(readFileSync(file,'utf8'),data);
 }
 assert.throws(()=>w.get('../outside'));
});

test('new edits reject noncanonical coordinates and unknown blocks without rewriting legacy data',t=>{
 const dir=fixture(t);writeFileSync(join(dir,'room.json'),JSON.stringify([['0,0,0','Legacy Placeholder']]));
 const w=worldState(dir);assert.equal(w.edit('room',{pos:'00,0,0',name:'Stone'}),false);
 assert.equal(w.edit('room',{pos:'1,0,0',name:'Unknown Block'}),false);
 assert.equal(w.get('room').get('0,0,0'),'Legacy Placeholder');
 assert.equal(w.edit('room',{pos:'1,0,0',name:'Stone'}),true);
 assert.equal(worldState(dir).get('room').get('0,0,0'),'Legacy Placeholder');
});
