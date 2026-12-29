import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {backpacks} from '../server/backpacks.js';
import {backpackMirror} from '../src/backpack-sync.js';
import {backpackSnapshot,emptyBackpack} from '../src/backpack-protocol.js';
const snap=stock=>backpackSnapshot({...emptyBackpack(),stock});
test('private backpack revision, isolated token/scope, durable idempotence and stale write rejection',()=>{
 const dir=mkdtempSync('/tmp/ugn-backpack-');try{
 const scope='classic.42.test',token='a'.repeat(64),id=randomUUID(),snapshot=snap([['Wheat',3],['Iron Sword',1]]);
 let packs=backpacks(dir);
 assert.equal(packs.read(scope,token).revision,0);
 assert.equal(packs.write(scope,token,{id,revision:0,snapshot}).ok,true);
 packs=backpacks(dir);assert.deepEqual(packs.read(scope,token),{revision:1,lastOp:id,snapshot});
 assert.equal(packs.write(scope,token,{id,revision:0,snapshot}).state.revision,1);
 assert.equal(packs.write(scope,token,{id:randomUUID(),revision:0,snapshot:emptyBackpack()}).ok,false);
 assert.equal(packs.read(scope,'b'.repeat(64)).revision,0);
 assert.equal(packs.read('classic.43.test',token).revision,0);
 assert.equal(backpackSnapshot({...emptyBackpack(),stock:[['fake item',1]]}),null);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
test('mirror preserves local changes across a lost acknowledgement and refuses conflict',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 let time=10000,local=snap([['Stone',4]]),messages=[],status='';
 const args={storage,key:'cursor',send:m=>(messages.push(m),true),readLocal:()=>local,ready:()=>true,owned:()=>true,newToken:()=> 'a'.repeat(64),newId:randomUUID,now:()=>time,status:s=>status=s};
 let mirror=backpackMirror(args);mirror.tick();assert.equal(messages.at(-1).type,'backpack-read');
 mirror.receive({revision:0,lastOp:null,snapshot:emptyBackpack()});time+=1300;mirror.tick();const op=messages.at(-1);assert.equal(op.type,'backpack-write');
 // More local gameplay occurs while a persisted remote write lost its reply.
 local=snap([['Stone',5]]);mirror=backpackMirror(args);time+=1300;mirror.tick();assert.equal(messages.at(-1).type,'backpack-read');
 mirror.receive({revision:1,lastOp:op.id,snapshot:op.snapshot});time+=1300;mirror.tick();assert.deepEqual(messages.at(-1).snapshot,local);
 const second=messages.at(-1);mirror.receive({revision:2,lastOp:second.id,snapshot:second.snapshot});assert.equal(status,'Backpack synced');
 mirror.receive({revision:3,lastOp:randomUUID(),snapshot:snap([['Dirt',1]])});assert.match(status,/paused/);assert.deepEqual(local,snap([['Stone',5]]));
});
