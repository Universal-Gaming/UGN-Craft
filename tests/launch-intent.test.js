import test from 'node:test';
import assert from 'node:assert/strict';
import {hasWorldSelection,titleUrl,selectionKeys} from '../src/launch-intent.js';
test('opening the site or Discord Activity does not select a world',()=>{
 for(const query of ['','?touch=1','?frame_id=abc&instance_id=123','?frame_id=abc&platform=mobile&guild_id=123'])assert.equal(hasWorldSelection(new URLSearchParams(query)),false,query);
});
test('every existing explicit world link continues straight to the game',()=>{
 for(const key of selectionKeys)assert.equal(hasWorldSelection(new URLSearchParams(key+'=example')),true,key);
});
test('return to title removes world selection but preserves Discord launch and accessibility parameters',()=>{
 const url=titleUrl('https://example.com/?frame_id=f&instance_id=i&touch=1&room=old&seed=42&mode=survival&play=online&world_id=x&world_preset=wilds&world_size=256&name=Guest&server=wss%3A%2F%2Fexample.com');
 assert.equal(hasWorldSelection(url.searchParams),false);assert.deepEqual([...url.searchParams],[['frame_id','f'],['instance_id','i'],['touch','1']]);
});
