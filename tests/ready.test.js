import test from 'node:test';
import assert from 'node:assert/strict';
import {awaitDiscord} from '../src/ready.js';
test('late Discord ready continues the same authorization path once',async()=>{
 let resolve,calls=0;
 const statuses=[];
 const pending=awaitDiscord({ready(){calls++;return new Promise(r=>resolve=r)}},s=>statuses.push(s),1);
 await new Promise(r=>setTimeout(r,15));
 assert.match(statuses[0],/Guest mode/);resolve();await pending;assert.equal(calls,1);
});
import {parentOrigin} from '../src/ready.js';
test('world navigation retains a trusted Discord origin and ignores arbitrary referrers',()=>{
 let value;const store={setItem(k,v){value=v},getItem(){return value}};
 assert.equal(parentOrigin('https://ptb.discord.com/channels/1',null,store),'https://ptb.discord.com');
 assert.equal(parentOrigin('https://123.discordsays.com/?seed=42',null,store),'https://ptb.discord.com');
 assert.equal(parentOrigin('https://discord.com.example.org','https://example.org',null),'https://discord.com');
 assert.equal(parentOrigin('','https://canary.discord.com',null),'https://canary.discord.com');
});
test('missed handshake recovers once and cancels later retries',async()=>{
 let count=0,ready;
 const sdk={ready:()=>new Promise(r=>ready=r),handshake(){count++;ready()}};
 await awaitDiscord(sdk,()=>assert.fail('late notification'),10,[1,4]);
 await new Promise(r=>setTimeout(r,15));
 assert.equal(count,1);
});
