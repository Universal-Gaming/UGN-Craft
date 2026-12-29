import {chestItem,validSharedStacks,validChestReceipt,chestPosition} from './shared-chest-protocol.js';
import {lockerJournal} from './locker-journal.js';
import {lockerItem,LOCKER_BATCH,validLockerStacks,validLockerReceipt} from './locker-protocol.js';
import {displayName} from './content-names.js';
import {makeStorageTrays,transferLabel} from './storage-trays.js';

const el=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node};
const makeToken=()=>[...crypto.getRandomValues(new Uint8Array(32))].map(v=>v.toString(16).padStart(2,'0')).join('');
export function installRoomLocker({network,profile,inv,keys,survival,notice=()=>{}}){
 if(!profile.online||!survival)return null;
 const storageKey=inv.stockKey+':room-locker-v1';
 let storage;try{storage=localStorage}catch{}
 let journal=null,lockerModel=null,chestModel=null,activePos=null,lockStatus=navigator.locks?'checking':'unavailable',release=null,disposed=false;
 let stacks=null,revision=-1,lastSent=0,heldError=false,serverNotice='',amount=8,trays=null,dialog=null,button=null,hint=null;
 const incomingRewards=[];
 const previousReceive=profile.receive;

 // One modern Survival tab owns this backpack profile. Older clients did not
 // participate in this lock; do not run old and new previews for one profile.
 const capable=()=>activePos?network.chest:network.locker;
 function blockedGameplay(){return lockStatus==='checking'||lockStatus==='contended'||!!lockerModel?.locked||!!chestModel?.locked}
 function flushRewards(){
  if(blockedGameplay())return;
  while(incomingRewards.length)previousReceive?.(incomingRewards.shift());
 }
 profile.receive=m=>{
  if(m.type==='reward'&&blockedGameplay()){incomingRewards.push(m);return}
  previousReceive?.(m);
 };
 function localStatus(){
  if(lockStatus==='checking')return 'Checking exclusive access to this backpack…';
  if(lockStatus==='contended')return 'This backpack is open in another tab. Close the other game session, then reload here.';
  if(lockStatus==='unavailable')return 'Room locker requires browser support for exclusive save access.';
  if(journal?.disabled)return journal.notice;
  if(!capable())return (journal?.pending?'Pending transfer preserved · ':'')+(network.ready?'This host has not enabled this shared storage. Personal chests still work.':'Room connection pending.');
  return journal?.pending?'Transfer recovery pending.':activePos?'Physical shared chest · teammates nearby can store or withdraw supplies.':'Shared supplies · any Survival player in this room can withdraw them.';
 }
 function enabled(){return lockStatus==='owned'&&!!journal&&!journal.disabled&&!network.buildPending&&capable()&&stacks!==null&&!lockerModel?.pending&&!chestModel?.pending}
 function ensureDialog(){
  if(dialog)return dialog;
  const d=document.createElement('dialog');d.id='ugn-room-locker';d.className='ugn-menu ugn-storage ugn-locker ugn-dual-storage';
  d.setAttribute('aria-labelledby','ugn-room-locker-title');
  d.innerHTML='<header class="ugn-storage-header"><div><h2 id="ugn-room-locker-title" data-title>Quartermaster locker</h2><small data-location>Shared room supplies</small></div><button type="button" data-close>Close</button></header><div class="ugn-locker-pending" data-recovery hidden><p data-pending></p><button type="button" data-retry>Retry transfer</button></div><div class="ugn-storage-trays" id="ugn-locker-trays"></div><div class="ugn-storage-footer"><div class="ugn-amount" aria-label="Transfer amount"><span>Move</span></div><p data-storage-status role="status"></p></div><details class="ugn-storage-options"><summary>Storage options</summary><p class="ugn-locker-note">Shared storage is public to teammates. Your personal chest and equipment are separate. Shared chests accept counted supplies and building materials; tools and armor remain personal.</p><div class="ugn-storage-tools"><label>Search supplies<input type="search" placeholder="Find supplies" autocomplete="off"></label><label>Sort<select><option value="name">Name A–Z</option><option value="quantity">Largest stack</option></select></label></div><div class="ugn-storage-header-actions"><button type="button" data-layout aria-pressed="false">List view</button><span>Shift-click or drag to transfer up to 64 supplies.</span></div></details>';
  document.body.append(d);
  const find=q=>d.querySelector(q);
  trays=makeStorageTrays({root:find('.ugn-storage-trays'),inv,groups:[
   {id:'locker',label:'Shared storage',verb:'Take'},{id:'backpack',label:'Backpack',verb:'Store'}],limit:LOCKER_BATCH,
   onMove:(side,name,n)=>{
    if(!enabled())return;
    serverNotice='';heldError=false;journal.begin(side==='locker'?'take':'store',name,n,activePos);
    tick(true);render({side,name});
   }});
  for(const n of [1,8,LOCKER_BATCH]){
   const b=el('button',transferLabel(n));b.type='button';b.dataset.amount=transferLabel(n);b.onclick=()=>{amount=n;render()};find('.ugn-amount').append(b);
  }
  find('input').oninput=()=>{render();trays.resetScroll()};find('select').onchange=()=>{render();trays.resetScroll()};
  find('[data-layout]:not([data-items])').onclick=e=>{const grid=trays.layout==='grid';trays.setLayout(grid?'list':'grid');e.currentTarget.textContent=grid?'Grid view':'List view';e.currentTarget.setAttribute('aria-pressed',String(grid))};
  find('[data-close]').onclick=()=>{if(!blockedGameplay())d.close()};
  d.addEventListener('cancel',e=>{if(blockedGameplay())e.preventDefault()});
  d.addEventListener('close',()=>{keys.clear();if(blockedGameplay())open(activePos)});
  find('[data-retry]').onclick=()=>{
   if(lockStatus==='contended'){location.reload();return}
   heldError=false;serverNotice='';tick(true);render();
  };
  dialog=d;return d;
 }
 function open(pos=null){
  const next=chestModel?.pending?chestModel.pending.pos:lockerModel?.pending?null:chestPosition(pos)?pos:null;
  if(activePos!==next){activePos=next;stacks=null;revision=-1;lastSent=0;serverNotice='';heldError=false}
  journal=activePos?chestModel:lockerModel;
  const d=ensureDialog();
  d.querySelector('[data-title]').textContent=activePos?'Shared chest':'Quartermaster locker';
  d.querySelector('[data-location]').textContent=activePos?'At '+activePos.split(',').join(' / '):'Shared room supplies';
  if(!d.open){keys.clear();document.exitPointerLock?.();d.showModal()}
  tick(true);render();
 }
 function render(focus){
  if(button){button.disabled=lockStatus==='checking'||lockStatus==='unavailable'||(!network.locker&&!lockerModel?.pending&&!chestModel?.pending&&lockStatus!=='contended');}
  if(hint)hint.textContent=localStatus();
  if(!dialog?.open)return;
  const d=dialog,find=q=>d.querySelector(q),query=find('input').value,sort=find('select').value;
  const available=stacks??new Map(),backpack=new Map([...inv.stock].filter(([name,n])=>(activePos?chestItem(name):lockerItem(name))&&Number.isSafeInteger(n)&&n>0));
  const pending=journal?.pending,recovery=find('[data-recovery]'),retry=find('[data-retry]');
  recovery.hidden=!pending&&lockStatus!=='contended'&&!journal?.locked;
  retry.textContent=lockStatus==='contended'?'Reload game':'Retry transfer';
  find('[data-pending]').textContent=lockStatus==='contended'?localStatus():pending?
   (pending.direction==='store'?'Store ':'Take ')+pending.amount+' '+displayName(pending.item)+' · '+(journal.locked?'finishing local save':'waiting for confirmed receipt')+'. Closing the game keeps the recovery journal.':'';
  find('[data-close]').disabled=blockedGameplay();
  const status=find('[data-storage-status]');
  status.textContent=serverNotice||journal?.notice||(stacks===null&&capable()?'Loading shared supplies…':localStatus());
  status.dataset.error=String(!!serverNotice||blockedGameplay()||!!journal?.disabled);
  for(const b of d.querySelectorAll('[data-amount]'))b.setAttribute('aria-pressed',String(Number(b.dataset.amount)===amount));
  trays.render({stocks:{locker:available,backpack},quantity:amount,disabled:!enabled(),query,sort,focus});
 }
 function recover(){
  if(lockStatus!=='owned'||!journal?.locked)return;
  journal.reconcile();
  if(journal.locked&&!dialog?.open){
   const d=ensureDialog();keys.clear();document.exitPointerLock?.();d.showModal();
  }
  flushRewards();
 }
 function tick(force=false){
  if(disposed)return;
  if(lockStatus==='owned'&&journal?.locked)recover();
  if(lockStatus!=='owned'||!capable()||!journal||journal.disabled)return;
  const now=Date.now(),message=journal.message();
  if(message&&heldError)return;
  if(now-lastSent<(force?200:1800))return;
  if(message||dialog?.open){if(network.send(message??(activePos?{type:'chest-read',pos:activePos}:{type:'locker-read'})))lastSent=now}
 }
 function receive(m){
  if(lockStatus!=='owned'||!journal)return;
  if(activePos?(m.pos!==activePos||!m.type.startsWith('chest-')):!m.type.startsWith('locker-'))return;
  if(m.type==='locker-state'||m.type==='chest-state'){
   if(!Number.isSafeInteger(m.revision)||m.revision<revision||!(activePos?validSharedStacks(m.stacks):validLockerStacks(m.stacks)))return;
   if(stacks!==null&&m.revision===revision)return;
   stacks=new Map(m.stacks);revision=m.revision;if(!journal.pending)serverNotice='';render();return;
  }
  if((m.type==='locker-receipt'||m.type==='chest-receipt')&&(activePos?validChestReceipt(m):validLockerReceipt(m))){
   const before=journal.pending;
   if(!before||m.seq!==before.seq)return;
   serverNotice='';heldError=false;
   const result=journal.receive(m);if(!result.ok&&journal.locked)recover();
   if(!journal.pending)notice(journal.notice);
   flushRewards();render();return;
  }
  if(m.type==='locker-error'||m.type==='chest-error'){
   if(m.seq!==null&&journal.pending?.seq!==m.seq)return;
   if(m.seq===null){stacks=null;revision=-1}
   serverNotice=typeof m.error==='string'?m.error.slice(0,160):'Room locker unavailable';
   if(journal.pending){journal.refuse(m);if(m.retry===false&&journal.pending)heldError=true;if(!journal.pending)serverNotice=''}
   recover();flushRewards();render();
  }
 }
 profile.onLockerMessage=receive;profile.onChestMessage=receive;
 profile.onLockerState=()=>{
  if(!capable()){stacks=null;revision=-1;lastSent=0}
  else tick(true);
  render();
 };
 function acquire(){
  if(!navigator.locks){lockStatus='unavailable';render();return}
  lockStatus='checking';render();
  navigator.locks.request('ugncraft-backpack:'+inv.stockKey,{ifAvailable:true},lock=>{
   if(disposed)return;
   if(!lock){lockStatus='contended';network.suspend?.();open();render();return}
   lockStatus='owned';
   lockerModel=lockerJournal({storage,key:storageKey,stockKey:inv.stockKey,stock:inv.stock,newClient:makeToken,onStock:()=>inv.refresh()});
   chestModel=lockerJournal({storage,key:storageKey+':chest',stockKey:inv.stockKey,stock:inv.stock,newClient:makeToken,onStock:()=>inv.refresh(),channel:'chest'});
   journal=chestModel.pending?chestModel:lockerModel;
   if(journal.pending){open(chestModel.pending?.pos);if(journal.locked)recover()}
   flushRewards();tick(true);render();
   return new Promise(resolve=>{release=resolve});
  }).catch(()=>{lockStatus='unavailable';render();flushRewards()});
 }
 function stop(){disposed=true;release?.();release=null;clearInterval(timer)}
 const timer=setInterval(()=>{const wasLocked=journal?.locked;tick();if(wasLocked||journal?.locked)render()},500);
 addEventListener('pagehide',stop,{once:true});
 // BFCache restoration must reacquire exclusive ownership rather than reuse a
 // stale local cache. A reload also rebuilds the backpack from persisted data.
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 acquire();
 return {open,openChest:pos=>open(pos),bind(b,h){button=b;hint=h;render()},get canSyncBackpack(){return lockStatus==='owned'&&!!lockerModel&&!!chestModel&&!lockerModel.pending&&!chestModel.pending&&!lockerModel.disabled&&!chestModel.disabled},get blockedGameplay(){return blockedGameplay()}};
}
