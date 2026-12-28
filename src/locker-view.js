import {lockerJournal} from './locker-journal.js';
import {lockerItem,LOCKER_BATCH,validLockerStacks,validLockerReceipt} from './locker-protocol.js';
import {displayName,nameMatches} from './content-names.js';

const el=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node};
const number=new Intl.NumberFormat();
const makeToken=()=>[...crypto.getRandomValues(new Uint8Array(32))].map(v=>v.toString(16).padStart(2,'0')).join('');
export function installRoomLocker({network,profile,inv,keys,survival,notice=()=>{}}){
 if(!profile.online||!survival)return null;
 const storageKey=inv.stockKey+':room-locker-v1';
 let storage;try{storage=localStorage}catch{}
 let journal=null,lockStatus=navigator.locks?'checking':'unavailable',release=null,disposed=false;
 let stacks=null,revision=-1,lastSent=0,heldError=false,serverNotice='',side='locker',amount=8,dialog=null,button=null,hint=null;
 const incomingRewards=[];
 const previousReceive=profile.receive;

 // One modern Survival tab owns this backpack profile. Older clients did not
 // participate in this lock; do not run old and new previews for one profile.
 function blockedGameplay(){return lockStatus==='checking'||lockStatus==='contended'||!!journal?.locked}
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
  if(!network.locker)return (journal?.pending?'Pending transfer preserved · ':'')+(network.ready?'This host has not enabled room lockers. Personal chests still work.':'Room connection pending.');
  return journal?.pending?'Transfer recovery pending.':'Shared supplies · any Survival player in this room can withdraw them.';
 }
 function enabled(){return lockStatus==='owned'&&!!journal&&!journal.disabled&&network.locker&&stacks!==null&&!journal.pending}
 function ensureDialog(){
  if(dialog)return dialog;
  const d=document.createElement('dialog');d.id='ugn-room-locker';d.className='ugn-menu ugn-storage ugn-locker';
  d.setAttribute('aria-labelledby','ugn-room-locker-title');
  d.innerHTML='<header class="ugn-storage-header"><div><h2 id="ugn-room-locker-title">Quartermaster locker</h2><small>Shared survival supplies</small></div><div class="ugn-storage-header-actions"><button type="button" data-layout aria-pressed="false">List view</button><button type="button" data-close>Close</button></div></header><p class="ugn-locker-note">Shared across this room, seed and world generation. Store common supplies; teammates can take them. Personal chests, gear and relics are separate.</p><div class="ugn-locker-pending" data-recovery hidden><p data-pending></p><button type="button" data-retry>Retry transfer</button></div><div class="ugn-storage-tabs" aria-label="Supply source"><button type="button" data-side="locker">Room locker</button><button type="button" data-side="backpack">Backpack</button></div><div class="ugn-storage-tools"><label>Search supplies<input type="search" placeholder="Find supplies" autocomplete="off"></label><label>Sort<select><option value="name">Name A–Z</option><option value="quantity">Largest stack</option></select></label></div><div class="ugn-amount" aria-label="Transfer amount"><span>Move</span></div><p data-storage-status role="status"></p><div class="ugn-storage-list" data-layout="grid" data-items></div>';
  document.body.append(d);
  const find=q=>d.querySelector(q);
  for(const n of [1,8,LOCKER_BATCH]){
   const b=el('button',String(n));b.type='button';b.dataset.amount=String(n);b.onclick=()=>{amount=n;render()};find('.ugn-amount').append(b);
  }
  for(const b of d.querySelectorAll('[data-side]'))b.onclick=()=>{side=b.dataset.side;render();find('[data-items]').scrollTop=0};
  find('input').oninput=()=>{render();find('[data-items]').scrollTop=0};find('select').onchange=render;
  find('[data-layout]:not([data-items])').onclick=e=>{const list=find('[data-items]'),grid=list.dataset.layout==='grid';list.dataset.layout=grid?'list':'grid';e.currentTarget.textContent=grid?'Grid view':'List view';e.currentTarget.setAttribute('aria-pressed',String(grid));};
  find('[data-close]').onclick=()=>{if(!blockedGameplay())d.close()};
  d.addEventListener('cancel',e=>{if(blockedGameplay())e.preventDefault()});
  d.addEventListener('close',()=>{keys.clear();if(blockedGameplay())open()});
  find('[data-retry]').onclick=()=>{
   if(lockStatus==='contended'){location.reload();return}
   heldError=false;serverNotice='';tick(true);render();
  };
  dialog=d;return d;
 }
 function open(){
  const d=ensureDialog();
  if(!d.open){keys.clear();document.exitPointerLock?.();d.showModal()}
  tick(true);render();
 }
 function render(focusName){
  if(button){button.disabled=lockStatus==='checking'||lockStatus==='unavailable'||(!network.locker&&!journal?.pending&&lockStatus!=='contended');}
  if(hint)hint.textContent=localStatus();
  if(!dialog?.open)return;
  const d=dialog,find=q=>d.querySelector(q),list=find('[data-items]'),query=find('input').value,sort=find('select').value;
  const available=stacks??new Map(),backpack=new Map([...inv.stock].filter(([name,n])=>lockerItem(name)&&Number.isSafeInteger(n)&&n>0));
  const pending=journal?.pending,recovery=find('[data-recovery]'),retry=find('[data-retry]');
  recovery.hidden=!pending&&lockStatus!=='contended'&&!journal?.locked;
  retry.textContent=lockStatus==='contended'?'Reload game':'Retry transfer';
  find('[data-pending]').textContent=lockStatus==='contended'?localStatus():pending?
   (pending.direction==='store'?'Store ':'Take ')+pending.amount+' '+displayName(pending.item)+' · '+(journal.locked?'finishing local save':'waiting for confirmed receipt')+'. Closing the game keeps the recovery journal.':'';
  find('[data-close]').disabled=blockedGameplay();
  const status=find('[data-storage-status]');
  status.textContent=serverNotice||journal?.notice||(stacks===null&&network.locker?'Loading shared supplies…':localStatus());
  status.dataset.error=String(!!serverNotice||blockedGameplay()||!!journal?.disabled);
  for(const [name,stock] of [['locker',available],['backpack',backpack]]){
   const b=find('[data-side="'+name+'"]');
   b.textContent=(name==='locker'?'Room locker':'Backpack')+' · '+stock.size;b.setAttribute('aria-pressed',String(side===name));
  }
  for(const b of d.querySelectorAll('[data-amount]'))b.setAttribute('aria-pressed',String(Number(b.dataset.amount)===amount));
  const source=side==='locker'?available:backpack,verb=side==='locker'?'Take':'Store',at=list.scrollTop;
  const matches=[...source].filter(([name])=>nameMatches(name,query.trim())).sort((a,b)=>(sort==='quantity'?b[1]-a[1]:0)||displayName(a[0]).localeCompare(displayName(b[0])));
  list.replaceChildren();let focus=null;
  for(const [name,count] of matches){
   const n=Math.min(amount,count),row=el('button','');row.type='button';row.className='ugn-storage-stack';row.dataset.stack=name;
   row.disabled=!enabled();row.setAttribute('aria-label',verb+' '+n+' '+displayName(name));
   const icon=inv.iconForName(name);if(icon){icon.alt='';icon.setAttribute('aria-hidden','true');row.append(icon)}
   else{const marker=el('span','◆');marker.className='ugn-storage-unknown';row.append(marker)}
   const label=el('span','');label.className='ugn-stack-label';label.append(el('strong',displayName(name)),el('small',number.format(count)+' available'));
   const action=el('span',verb+' '+number.format(n));action.className='ugn-storage-action';row.append(label,action);
   row.onclick=()=>{
    if(!enabled())return;
    serverNotice='';heldError=false;journal.begin(side==='locker'?'take':'store',name,n);
    tick(true);render(name);
   };
   list.append(row);if(name===focusName)focus=row;
  }
  if(!matches.length)list.append(el('p',source.size?'No matching supplies.':side==='locker'?'No shared supplies yet.':'No supported supplies in your backpack.'));
  list.scrollTop=at;if(focusName)(focus||find('[data-side="'+side+'"]')).focus({preventScroll:true});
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
  if(lockStatus!=='owned'||!network.locker||!journal||journal.disabled)return;
  const now=Date.now(),message=journal.message();
  if(message&&heldError)return;
  if(now-lastSent<(force?200:1800))return;
  if(message||dialog?.open){if(network.send(message??{type:'locker-read'}))lastSent=now}
 }
 function receive(m){
  if(lockStatus!=='owned'||!journal)return;
  if(m.type==='locker-state'){
   if(!Number.isSafeInteger(m.revision)||m.revision<revision||!validLockerStacks(m.stacks))return;
   if(stacks!==null&&m.revision===revision)return;
   stacks=new Map(m.stacks);revision=m.revision;render();return;
  }
  if(m.type==='locker-receipt'&&validLockerReceipt(m)){
   const before=journal.pending;
   if(!before||m.seq!==before.seq)return;
   serverNotice='';heldError=false;
   const result=journal.receive(m);if(!result.ok&&journal.locked)recover();
   if(!journal.pending)notice(journal.notice);
   flushRewards();render();return;
  }
  if(m.type==='locker-error'){
   if(m.seq!==null&&journal.pending?.seq!==m.seq)return;
   serverNotice=typeof m.error==='string'?m.error.slice(0,160):'Room locker unavailable';
   if(journal.pending){journal.refuse(m);if(m.retry===false&&journal.pending)heldError=true;if(!journal.pending)serverNotice=''}
   recover();flushRewards();render();
  }
 }
 profile.onLockerMessage=receive;
 profile.onLockerState=()=>{
  if(!network.locker){stacks=null;revision=-1;lastSent=0}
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
   journal=lockerJournal({storage,key:storageKey,stockKey:inv.stockKey,stock:inv.stock,newClient:makeToken,onStock:()=>inv.refresh()});
   if(journal.locked)recover();
   if(journal.pending)open();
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
 return {open,bind(b,h){button=b;hint=h;render()},get blockedGameplay(){return blockedGameplay()}};
}
