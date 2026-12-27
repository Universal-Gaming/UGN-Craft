import test from 'node:test';
import assert from 'node:assert/strict';
import {awaitDiscord} from '../src/ready.js';
test('late Discord ready continues the same authorization path once',async()=>{
 let resolve,calls=0;
 const statuses=[];
 const pending=awaitDiscord({ready(){calls++;return new Promise(r=>resolve=r)}},s=>statuses.push(s),1);
 await new Promise(r=>setTimeout(r,15));
 assert.match(statuses[0],/pending/);resolve();await pending;assert.equal(calls,1);
});
