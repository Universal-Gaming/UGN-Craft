import {validChestMove,validChestReceipt,sameChestMove} from './shared-chest-protocol.js';
import {copyStacks} from './storage.js';
import {LOCKER_VERSION,validLockerClient,validLockerMove,validLockerReceipt,sameLockerMove} from './locker-protocol.js';

// Existing backpack bytes are still the legacy name/count array. The journal
// records a before/after intent BEFORE every local mutation. A reload after
// either write can finish the same mutation, not apply the delta twice.
function normalized(entries){
 if(!Array.isArray(entries)||entries.length>4096||!entries.every(e=>Array.isArray(e)&&e.length===2&&typeof e[0]==='string'&&e[0].length>0&&e[0].length<=128&&Number.isSafeInteger(e[1])&&e[1]>=0)||new Map(entries).size!==entries.length)return null;
 return entries.filter(e=>e[1]>0).map(e=>[...e]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
}
const equal=(a,b)=>!!a&&!!b&&JSON.stringify(a)===JSON.stringify(b);
function changed(before,item,delta){
 const map=new Map(before),next=(map.get(item)??0)+delta;
 if(!Number.isSafeInteger(next)||next<0)return null;
 if(next)map.set(item,next);else map.delete(item);
 return normalized([...map]);
}
function settlementDelta(move,receipt){
 return move.direction==='store'&&!receipt.accepted?move.amount:move.direction==='take'&&receipt.accepted?move.amount:0;
}
function validState(s,validMove,validReceipt,sameMove){
 if(!s||s.version!==LOCKER_VERSION||!validLockerClient(s.client)||!Number.isSafeInteger(s.seq)||s.seq<0||s.seq>=Number.MAX_SAFE_INTEGER)return false;
 const p=s.pending;if(p===null)return true;
 if(!validMove(p)||p.seq!==s.seq+1)return false;
 if(p.phase==='await')return true;
 if(!['reserve','settle'].includes(p.phase))return false;
 const before=normalized(p.before),after=normalized(p.after);
 if(!before||!after||!equal(before,p.before)||!equal(after,p.after))return false;
 if(p.phase==='reserve')return p.direction==='store'&&equal(after,changed(before,p.item,-p.amount));
 return validReceipt(p.receipt)&&sameMove(p,p.receipt)&&typeof p.advance==='boolean'&&
  (p.advance||!p.receipt.accepted)&&equal(after,changed(before,p.item,settlementDelta(p,p.receipt)));
}
export function lockerJournal({storage,key,stockKey,stock,newClient,onStock=()=>{},channel='locker'}){
 const chest=channel==='chest',validMove=chest?validChestMove:validLockerMove,validReceipt=chest?validChestReceipt:validLockerReceipt,sameMove=chest?sameChestMove:sameLockerMove;
 const location=p=>chest?{pos:p.pos}:{};
 let state=null,disabled=false,notice='';
 try{
  const raw=storage.getItem(key);
  state=raw===null?{version:LOCKER_VERSION,client:newClient(),seq:0,pending:null}:JSON.parse(raw);
  if(!validState(state,validMove,validReceipt,sameMove))throw Error('Invalid journal');
 }catch{disabled=true;notice='Room locker recovery data is unreadable · no supplies were changed'}
 const fail=error=>({ok:false,error});
 const setNotice=message=>{notice=message;return fail(message)};
 function save(next){
  try{storage.setItem(key,JSON.stringify(next));state=next;return true}
  catch{notice='Could not save transfer recovery data · retry when storage is available';return false}
 }
 function diskStock(){
  try{return normalized(JSON.parse(storage.getItem(stockKey)??'[]'))}catch{return null}
 }
 function current(){
  const disk=diskStock(),live=normalized([...stock]);
  return equal(disk,live)?live:null;
 }
 function doneMessage(p){
  return p.receipt.accepted?(p.direction==='store'?'Stored ':'Received ')+p.amount+' '+p.item:
   p.receipt.error+(p.direction==='store'?' · reserved supplies returned':' · nothing removed from your backpack');
 }
 function reconcile(){
  if(disabled)return fail(notice);
  const p=state.pending;if(!p||p.phase==='await')return {ok:true};
  const disk=diskStock(),live=normalized([...stock]);
  if((!equal(disk,p.before)&&!equal(disk,p.after))||(!equal(live,p.before)&&!equal(live,p.after)))return setNotice('Backpack changed during recovery · keep one game tab open and retry; no data was overwritten');
  if(!equal(disk,p.after)){
   try{storage.setItem(stockKey,JSON.stringify(p.after))}
   catch{return setNotice('Could not save backpack · retry to finish this transfer')}
  }
  const next=p.phase==='reserve'?{...state,pending:{...location(p),seq:p.seq,direction:p.direction,item:p.item,amount:p.amount,phase:'await'}}:
   {...state,seq:p.advance?p.seq:state.seq,pending:null};
  // If this write fails, the on-disk stock is already exactly p.after;
  // keep the intent locked and reconcile again without a duplicate delta.
  if(!save(next))return fail(notice);
  copyStacks(stock,new Map(p.after));
  try{onStock()}catch{} // durable inventory is already correct
  notice=p.phase==='reserve'?'Supplies reserved · waiting for room receipt':doneMessage(p);
  return {ok:true};
 }
 function begin(direction,item,amount,pos){
  if(disabled)return fail(notice);
  if(state.pending)return setNotice('Finish the pending transfer first');
  const op={...location({pos}),seq:state.seq+1,direction,item,amount};
  if(!validMove(op))return setNotice('Choose a supported supply and transfer amount');
  const before=current();
  if(!before)return setNotice('Backpack could not be verified against its saved copy');
  const after=changed(before,item,direction==='store'?-amount:amount);
  if(!after)return setNotice(direction==='store'?'Not enough supplies in your backpack':'Backpack stack limit reached');
  const pending=direction==='store'?{...op,phase:'reserve',before,after}:{...op,phase:'await'};
  if(!save({...state,pending}))return fail(notice);
  if(direction==='store')return reconcile();
  notice='Withdrawal requested · waiting for room receipt';return {ok:true};
 }
 function receive(receipt,advance=true){
  if(disabled||!validReceipt(receipt)||typeof advance!=='boolean'||(!advance&&receipt.accepted))return fail('Invalid room receipt');
  const p=state.pending;
  if(!p||p.phase!=='await'||!sameMove(p,receipt))return fail('No matching pending transfer');
  const delta=settlementDelta(p,receipt);
  if(!delta){
   if(!save({...state,seq:advance?p.seq:state.seq,pending:null}))return fail(notice);
   notice=doneMessage({...p,receipt});return {ok:true};
  }
  const before=current();
  if(!before)return setNotice('Room result saved · backpack could not be verified; retry recovery');
  const after=changed(before,p.item,delta);
  if(!after)return setNotice('Room result saved · backpack stack limit reached; make space before retrying');
  if(!save({...state,pending:{...p,phase:'settle',before,after,receipt:{...location(receipt),seq:receipt.seq,direction:receipt.direction,item:receipt.item,amount:receipt.amount,accepted:receipt.accepted,error:receipt.error},advance}}))return fail(notice);
  return reconcile();
 }
 return {
  begin,receive,reconcile,
  message(){const p=state?.pending;return !disabled&&p?.phase==='await'?{type:channel+'-op',...location(p),client:state.client,seq:p.seq,direction:p.direction,item:p.item,amount:p.amount}:null},
  refuse(m){
   const p=state?.pending;if(!p||p.phase!=='await'||m.seq!==p.seq||chest&&m.pos!==p.pos)return false;
   if(m.uncommitted===true&&m.retry===false&&typeof m.error==='string'&&m.error.length<=160){
    return receive({...location(p),seq:p.seq,direction:p.direction,item:p.item,amount:p.amount,accepted:false,error:m.error},false).ok;
   }
   notice=typeof m.error==='string'?m.error.slice(0,160):'Room locker unavailable';return false;
  },
  get pending(){const p=state?.pending;return p?{...location(p),seq:p.seq,direction:p.direction,item:p.item,amount:p.amount,phase:p.phase}:null},
  get locked(){return !disabled&&!!state?.pending&&state.pending.phase!=='await'},
  get disabled(){return disabled},
  get notice(){return notice}
 };
}
