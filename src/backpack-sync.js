import {backpackSnapshot,backpackToken,sameBackpack} from './backpack-protocol.js';
import {constructionToken} from './construction-protocol.js';
// The local inventory remains the gameplay source of truth. Never silently
// roll back a local chest transfer or replace a conflicting local backpack.
export function backpackMirror({storage,key,send,readLocal,ready,owned,newToken,newId,now=Date.now,status=()=>{}}){
 let cursor,remote=null,stopped=false,last=0;
 const save=next=>{try{storage.setItem(key,JSON.stringify(next));cursor=next;return true}catch{stopped=true;status('Backpack sync: local save unavailable');return false}};
 try{
  const raw=storage.getItem(key);
  if(raw){cursor=JSON.parse(raw);if(!backpackToken(cursor.token)||!Number.isSafeInteger(cursor.revision)||cursor.revision<0||cursor.pending!==null&&!constructionToken(cursor.pending))throw Error('invalid')}
  else if(!save({token:newToken(),revision:0,pending:null}))stopped=true;
 }catch{stopped=true;status('Backpack sync: local key unavailable')}
 function lost(){remote=null;last=0;if(!stopped)status('Backpack sync: reconnecting')}
 function conflict(){stopped=true;status('Backpack sync paused · local inventory preserved')}
 function receive(m){
  if(stopped)return;
  if(m.type==='backpack-error'){remote=null;status('Backpack sync: retrying');return}
  const s=backpackSnapshot(m.snapshot);
  if(!s||!Number.isSafeInteger(m.revision)||m.revision<0||!(m.lastOp===null||constructionToken(m.lastOp)))return;
  const pending=cursor.pending;
  if(pending&&m.lastOp===pending&&m.revision===cursor.revision+1){
   if(!save({...cursor,revision:m.revision,pending:null}))return;
  }else if(m.revision===cursor.revision){
   if(pending&&!save({...cursor,pending:null}))return;
  }else if(sameBackpack(s,readLocal())){
   if(!save({...cursor,revision:m.revision,pending:null}))return;
  }else{return conflict()}
  remote=s;status(sameBackpack(s,readLocal())?'Backpack synced':'Backpack sync: saving');
 }
 function tick(){
  if(stopped||!ready()||!owned()||now()-last<1200)return;
  last=now();
  if(!remote||cursor.pending){send({type:'backpack-read',token:cursor.token});return}
  const local=readLocal();
  if(!local){status('Backpack sync: local save needs attention');return}
  if(sameBackpack(local,remote)){status('Backpack synced');return}
  const id=newId();
  if(!save({...cursor,pending:id}))return;
  if(!send({type:'backpack-write',revision:cursor.revision,id,snapshot:local})){save({...cursor,pending:null});remote=null;return}
  status('Backpack sync: saving');
 }
 return {tick,receive,lost};
}
export function installBackpackMirror({network,profile,inv,locker}){
 if(!locker)return;
 const label=document.createElement('div');label.id='ugn-backpack-sync';label.setAttribute('role','status');document.querySelector('#hud').append(label);
 let storage;try{storage=localStorage}catch{return}
 const parse=(key,fallback)=>JSON.parse(storage.getItem(key)??fallback);
 const readLocal=()=>{try{return backpackSnapshot({stock:[...inv.stock],armor:parse(inv.stockKey+':armor','{}'),wear:parse(inv.stockKey+':wear','[]'),integrity:parse(inv.stockKey+':integrity','[]')})}catch{return null}};
 const model=backpackMirror({storage,key:inv.stockKey+':backpack-sync-v1',send:m=>network.send(m),readLocal,ready:()=>network.backpack,owned:()=>locker.canSyncBackpack&&!network.buildPending,newToken:()=>[...crypto.getRandomValues(new Uint8Array(32))].map(v=>v.toString(16).padStart(2,'0')).join(''),newId:()=>crypto.randomUUID(),status:s=>{if(label.textContent!==s)label.textContent=s}});
 profile.onBackpackMessage=model.receive;profile.onBackpackLost=model.lost;
 const timer=setInterval(model.tick,600);addEventListener('pagehide',()=>clearInterval(timer),{once:true});
}
