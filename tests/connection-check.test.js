import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {WebSocket,WebSocketServer} from 'ws';
import {checkSnapshotConnection,snapshotEndpoint} from '../public/connection-check.js';
async function fixture(response,run){
 const server=new WebSocketServer({host:'127.0.0.1',port:0});await once(server,'listening');
 let request;
 server.on('connection',ws=>ws.on('message',message=>{request=JSON.parse(message);for(const m of response)ws.send(JSON.stringify(m));}));
 try{await run('ws://127.0.0.1:'+server.address().port,()=>request);}
 finally{for(const ws of server.clients)ws.terminate();await new Promise(resolve=>server.close(resolve));}
}
test('connection check uses the correct standalone and Discord proxy endpoints',()=>{
 assert.equal(snapshotEndpoint('craft.sdk.universalgaming.us'),'wss://craft.universalgaming.us');
 assert.equal(snapshotEndpoint('1586280252575981580.discordsays.com'),'wss://1586280252575981580.discordsays.com/.proxy/multiplayer');
 assert.equal(snapshotEndpoint('1586280252575981580.discordsays.com.example.org'),'wss://craft.universalgaming.us');
});
test('read-only check negotiates a complete empty snapshot, never sends simulation or edits',async()=>{
 await fixture([{type:'welcome',protocol:108,snapshot:1,count:0},{type:'snapshot-end',count:0}],async(endpoint,request)=>{
  const result=await checkSnapshotConnection({endpoint,WebSocketClass:WebSocket,id:'test',timeoutMs:2000});
  assert.deepEqual(result,{protocol:108,snapshot:1,count:0});
  assert.deepEqual(request(),{type:'join',room:'check-test',preset:'classic',seed:42,name:'Connection check',snapshot:1});
 });
});
test('connection check rejects legacy, mismatched and interrupted snapshots',async()=>{
 for(const response of [[{type:'welcome',protocol:108}],[{type:'welcome',protocol:108,snapshot:1,count:1}],[{type:'welcome',protocol:108,snapshot:1,count:0},{type:'snapshot-end',count:1}]]){
  await fixture(response,async(endpoint)=>assert.rejects(checkSnapshotConnection({endpoint,WebSocketClass:WebSocket,id:'test',timeoutMs:1500}),/unexpected|Unexpected/));
 }
 await fixture([{type:'welcome',protocol:108,snapshot:1,count:0}],async(endpoint)=>assert.rejects(checkSnapshotConnection({endpoint,WebSocketClass:WebSocket,id:'test',timeoutMs:80}),/timed out/));
});
