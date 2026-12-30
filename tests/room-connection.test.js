import test from 'node:test';import assert from 'node:assert/strict';
import {roomConnection,roomActionGate} from '../src/room-connection.js';
function harness(now=Date.now){
 const sockets=[],timers=new Map(),events=[],received=[],sent=[],snapshots=[];let tick=0;
 const conn=roomConnection({
  socketFactory(){const s={readyState:0,bufferedAmount:0,send(v){sent.push(JSON.parse(v))},close(){s.readyState=3}};sockets.push(s);return s},
  join:()=>({type:'join',room:'test'}),onState:s=>events.push(s),onMessage:m=>received.push(m),onSnapshot:m=>snapshots.push(m),onLost:()=>events.push('lost'),
  now,schedule:(fn,ms)=>{const id=++tick;timers.set(id,{fn,ms});return id},cancel:id=>timers.delete(id)
 });
 const fire=()=>{const [id,t]=timers.entries().next().value;timers.delete(id);t.fn();return t.ms};
 const open=s=>{s.readyState=1;s.onopen()};
 const message=(s,m)=>s.onmessage({data:JSON.stringify(m)});
 const welcome=s=>message(s,{type:'welcome',id:'peer-id',players:[]});
 return {conn,sockets,timers,events,received,sent,snapshots,fire,open,message,welcome};
}
test('transport cannot mutate until the current room welcomes; backpressure is bounded',()=>{
 const h=harness();h.conn.start();const s=h.sockets[0];
 assert.equal(h.conn.send({type:'edit'}),false);h.open(s);
 assert.deepEqual(h.sent,[{type:'join',room:'test'}]);assert.equal(h.conn.phase,'joining');
 h.message(s,{type:'reward',items:['Torch']});assert.deepEqual(h.received,[]);
 assert.equal(h.conn.ready,false);h.welcome(s);assert.equal(h.conn.ready,true);
 assert.equal(h.conn.send({type:'edit',pos:'0,0,0',name:'Cobble'}),true);
 s.bufferedAmount=16384;assert.equal(h.conn.writable,false);assert.equal(h.conn.send({type:'edit'}),false);
 assert.equal(h.sent.length,2);
});
test('timeout, reconnect and manual retry never replay old actions or accept stale messages',()=>{
 const h=harness();h.conn.start();const a=h.sockets[0];h.open(a);const stale=a.onmessage;
 assert.equal(h.fire(),12000);assert.equal(h.conn.phase,'retry');assert.equal(a.readyState,3);
 stale({data:'{"type":"welcome","id":"stale"}'});assert.equal(h.conn.ready,false);
 assert.equal(h.fire(),1000);const b=h.sockets[1];h.open(b);h.welcome(b);
 assert.equal(h.conn.ready,true);const oldClose=b.onclose;h.conn.retry();assert.equal(b.readyState,3);
 oldClose();assert.equal(h.conn.phase,'connecting');assert.equal(h.sockets.length,3);
 const c=h.sockets[2];h.open(c);h.welcome(c);h.conn.stop();
 assert.equal(h.conn.phase,'stopped');assert.equal(h.conn.send({type:'edit'}),false);assert.equal(h.timers.size,0);
 h.conn.retry();assert.equal(h.sockets.length,4);
});
test('an error on current socket closes and retries; a thrown send fails safely',()=>{
 const h=harness();h.conn.start();const a=h.sockets[0];h.open(a);h.welcome(a);a.onerror();
 assert.equal(h.conn.ready,false);assert.equal(h.conn.phase,'retry');
 h.fire();const b=h.sockets[1];h.open(b);h.welcome(b);b.send=()=>{throw Error('closed')};
 assert.equal(h.conn.send({type:'chat',text:'hello'}),false);assert.equal(h.conn.phase,'retry');
});
test('world action gate blocks disconnected and too-rapid actions before mutations',()=>{
 const g=roomActionGate();
 assert.equal(g.take(false,0),'unavailable');assert.equal(g.take(true,0),'ok');
 assert.equal(g.take(true,79),'wait');assert.equal(g.take(true,109),'wait');assert.equal(g.take(true,110),'ok');
 g.reset();assert.equal(g.take(true,111),'ok');
});

test('negotiated snapshot gates all actions until a complete validated snapshot is applied',()=>{
 const h=harness();h.conn.start();const s=h.sockets[0];h.open(s);
 h.message(s,{type:'welcome',id:'peer-id',snapshot:1,count:2});
 assert.equal(h.conn.phase,'syncing');assert.equal(h.conn.ready,false);
 assert.equal(h.conn.send({type:'edit'}),false);
 h.message(s,{type:'snapshot-chunk',offset:0,entries:[['0,0,0','Stone'],['1,0,0',null]]});
 assert.equal(h.snapshots.length,0);assert.equal(h.conn.ready,false);
 h.message(s,{type:'snapshot-end',count:2});
 assert.deepEqual(h.snapshots,[new Map([['0,0,0','Stone'],['1,0,0',null]])]);assert.equal(h.conn.ready,true);
});
test('truncated or lost snapshots never apply anything and reconnect safely',()=>{
 const h=harness();h.conn.start();const a=h.sockets[0];h.open(a);
 h.message(a,{type:'welcome',id:'first',snapshot:1,count:1});
 h.message(a,{type:'snapshot-end',count:1});
 assert.equal(h.conn.phase,'retry');assert.equal(h.snapshots.length,0);
 h.fire();const b=h.sockets[1];h.open(b);
 h.message(b,{type:'welcome',id:'second',snapshot:1,count:1});
 h.message(b,{type:'snapshot-chunk',offset:0,entries:[['0,0,0','Stone']]});
 assert.equal(h.fire(),30000);assert.equal(h.conn.phase,'retry');assert.equal(h.snapshots.length,0);
});

test('snapshot progress refreshes the idle timeout but cannot extend the total deadline indefinitely',()=>{
 let now=0;const h=harness(()=>now);h.conn.start();const s=h.sockets[0];h.open(s);h.message(s,{type:'welcome',id:'peer',snapshot:1,count:6});
 for(let i=0;i<4;i++){now+=29000;h.message(s,{type:'snapshot-chunk',offset:i,entries:[[i+',0,0','Stone']]});}
 assert.equal(h.fire(),4000);assert.equal(h.conn.phase,'retry');assert.equal(h.snapshots.length,0);
});

test('incompatible construction room refuses before snapshot and pauses without automatic retry',()=>{
 const h=harness();h.conn.start();const s=h.sockets[0];h.open(s);
 h.message(s,{type:'room-incompatible',reason:'Update UGN Craft'});
 assert.equal(h.conn.phase,'incompatible');assert.equal(h.conn.ready,false);
 assert.equal(h.timers.size,0);assert.equal(h.conn.send({type:'edit'}),false);
 assert.equal(h.received[0].type,'room-incompatible');h.conn.retry();assert.equal(h.conn.phase,'connecting');
});

test('negotiated heartbeat detects a half-open proxy socket and cancels on stop',()=>{
 let now=0;const h=harness(()=>now);h.conn.start();const a=h.sockets[0];h.open(a);
 h.message(a,{type:'welcome',id:'peer',heartbeat:1});
 assert.equal(h.conn.ready,true);now=10000;assert.equal(h.fire(),10000);
 assert.deepEqual(h.sent.at(-1),{type:'ping',seq:1});
 h.message(a,{type:'pong',seq:1});
 for(now=20000;now<=50000;now+=10000){assert.equal(h.fire(),10000);assert.equal(h.conn.ready,true)}
 assert.equal(h.fire(),10000);assert.equal(h.conn.phase,'retry');assert.equal(a.readyState,3);
 h.fire();const b=h.sockets[1];h.open(b);h.message(b,{type:'welcome',id:'b',heartbeat:1});
 h.conn.stop();assert.equal(h.timers.size,0);
});
