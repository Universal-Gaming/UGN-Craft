// A unique classic guest room avoids touching any existing player's world.
// Deliberately omit the simulation protocol on join: this read-only probe
// negotiates terrain snapshots but never creates/persists wildlife state.
export function snapshotEndpoint(hostname){
 return /^\d+\.discordsays\.com$/i.test(hostname)?'wss://'+hostname+'/.proxy/multiplayer':'wss://craft.universalgaming.us';
}
export function checkSnapshotConnection({endpoint,WebSocketClass=WebSocket,id=crypto.randomUUID(),timeoutMs=12000,onStatus=()=>{}}){
 const room='check-'+id.replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40);
 if(room.length<=6)return Promise.reject(new Error('Cannot create a check room'));
 return new Promise((resolve,reject)=>{
  let ws,done=false,welcome=false;
  const timer=setTimeout(()=>finish(new Error('Connection timed out')),timeoutMs);
  function finish(error){
   if(done)return;done=true;clearTimeout(timer);
   if(ws&&ws.readyState<2)ws.close();
   if(error)reject(error);else resolve({protocol:108,snapshot:1,count:0});
  }
  try{ws=new WebSocketClass(endpoint)}catch{finish(new Error('Connection could not start'));return}
  ws.addEventListener('open',()=>{
   onStatus('Connected. Checking terrain negotiation…');
   try{ws.send(JSON.stringify({type:'join',room,preset:'classic',seed:42,name:'Connection check',snapshot:1}));}
   catch{finish(new Error('Could not request a snapshot'));}
  });
  ws.addEventListener('message',event=>{
   if(done)return;
   let m;try{m=JSON.parse(String(event.data))}catch{finish(new Error('Invalid server response'));return;}
   if(!welcome){
    if(m?.type!=='welcome'||m.protocol!==108||m.snapshot!==1||m.count!==0){finish(new Error('Snapshot capability is unavailable or the response was unexpected'));return;}
    welcome=true;onStatus('Snapshot capability confirmed. Checking completion…');return;
   }
   if(m?.type==='snapshot-end'&&m.count===0)finish();
   else finish(new Error('Unexpected data in the empty check room'));
  });
  ws.addEventListener('error',()=>finish(new Error('Multiplayer connection failed')));
  ws.addEventListener('close',()=>finish(new Error('Connection closed before the check completed')));
 });
}
