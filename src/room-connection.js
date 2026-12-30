import {snapshotReader} from './room-snapshot.js';
// Transport lifecycle, independent of rendering. A socket is not a joined room
// until welcome arrives. Stale socket events and retry timers are ignored.
export function roomConnection({socketFactory,join,onState=()=>{},onMessage=()=>{},onSnapshot=()=>{},validateWelcome=()=>true,onLost=()=>{},schedule=setTimeout,cancel=clearTimeout,joinTimeout=12000,snapshotTimeout=30000,heartbeatInterval=10000,heartbeatTimeout=45000,now=Date.now}){
 let socket=null,timer=null,epoch=0,attempt=0,phase='idle',stopped=false,reader=null,snapshotProgress=null,heartbeatTimer=null,heartbeatEnabled=false,lastPong=0,pingSeq=0;
 const OPEN=1,MAX_BUFFER=16384;
 function state(next){phase=next;onState(next)}
 function clearTimer(){if(timer!==null){cancel(timer);timer=null}}
 function clearHeartbeat(){if(heartbeatTimer!==null){cancel(heartbeatTimer);heartbeatTimer=null}heartbeatEnabled=false;}
 function armHeartbeat(){
  if(!heartbeatEnabled)return;
  lastPong=now();pingSeq=0;
  const generation=epoch;
  const tick=()=>{
   heartbeatTimer=null;
   if(generation!==epoch||!ready())return;
   if(now()-lastPong>=heartbeatTimeout){reconnect();return}
   try{if(socket.bufferedAmount<MAX_BUFFER)socket.send(JSON.stringify({type:'ping',seq:++pingSeq}))}catch{reconnect();return}
   heartbeatTimer=schedule(tick,heartbeatInterval);
  };
  heartbeatTimer=schedule(tick,heartbeatInterval);
 }
 function invalidate(){
  epoch++;clearTimer();clearHeartbeat();reader=null;snapshotProgress=null;
  const previous=socket;socket=null;
  if(previous){previous.onopen=previous.onmessage=previous.onclose=previous.onerror=null;try{previous.close()}catch{}}
 }
 function reconnect(){
  if(stopped)return;
  invalidate();onLost();state('retry');
  const delay=Math.min(15000,1000*2**Math.min(attempt++,4)),generation=epoch;
  timer=schedule(()=>{if(generation===epoch&&!stopped){timer=null;connect()}},delay);
 }
 function connect(){
  if(stopped)return;
  invalidate();const generation=epoch;state('connecting');
  let current;
  try{current=socketFactory();socket=current}catch{reconnect();return}
  const valid=()=>!stopped&&generation===epoch&&socket===current;
  timer=schedule(()=>{if(valid()&&phase!=='ready')reconnect()},joinTimeout);
  current.onopen=()=>{
   if(!valid())return;
   state('joining');
   try{current.send(JSON.stringify(join()))}catch{reconnect()}
  };
  current.onmessage=e=>{
   if(!valid())return;
   let m;try{m=JSON.parse(e.data)}catch{return}
   if(!m||typeof m!=='object'||Array.isArray(m)||typeof m.type!=='string')return;
   if(m.type==='room-incompatible'&&phase==='joining'){invalidate();onLost();onMessage(m);state('incompatible');return}
   if(m.type==='welcome'){
    if(phase!=='joining'||typeof m.id!=='string')return;
    if(!validateWelcome(m)){invalidate();onLost();onMessage({type:'room-incompatible',reason:'Host needs the matching UGN Craft content pack'});state('incompatible');return}
    heartbeatEnabled=m.heartbeat===1;
    if(m.snapshot===1){
     reader=snapshotReader(m.count);
     if(!reader){reconnect();return}
     state('syncing');clearTimer();const deadline=now()+120000;
    const arm=()=>{clearTimer();timer=schedule(()=>{if(valid()&&phase==='syncing')reconnect()},Math.max(0,Math.min(snapshotTimeout,deadline-now())))};
    snapshotProgress=arm;arm();onMessage(m);return;
    }
    clearTimer();attempt=0;state('ready');armHeartbeat();onMessage(m);
   }else if(phase==='syncing'){
    const result=reader.accept(m);
    if(result.error){reconnect();return}
    if(result.entries){
     try{onSnapshot(result.entries)}catch{reconnect();return}
     reader=null;snapshotProgress=null;clearTimer();attempt=0;state('ready');armHeartbeat();
    }else snapshotProgress();
   }else if(phase==='ready'){
    if(heartbeatEnabled&&m.type==='pong'){if(Number.isSafeInteger(m.seq)&&m.seq===pingSeq)lastPong=now();return}
    onMessage(m);
   }
  };
  current.onclose=()=>{if(valid())reconnect()};
  current.onerror=()=>{if(valid())reconnect()};
 }
 function ready(){return phase==='ready'&&socket?.readyState===OPEN}
 function writable(){return ready()&&socket.bufferedAmount<MAX_BUFFER}
 return {
  get phase(){return phase},get ready(){return ready()},get writable(){return writable()},
  start(){if(!stopped&&phase==='idle')connect()},
  retry(){stopped=false;attempt=0;invalidate();onLost();connect()},
  stop(){stopped=true;invalidate();onLost();state('stopped')},
  send(message){if(!writable())return false;try{socket.send(JSON.stringify(message));return true}catch{reconnect();return false}}
 };
}
// Legacy servers reject edits closer than 80 ms. Gate world actions before
// consuming items rather than queueing unsafe clicks for later replay.
export function roomActionGate(interval=110){
 let last=-Infinity;
 return {take(writable,now){
  if(!writable)return 'unavailable';
  if(now-last<interval)return 'wait';
  last=now;return 'ok';
 },reset(){last=-Infinity}};
}
