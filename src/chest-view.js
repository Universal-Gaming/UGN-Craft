import {stackRequests} from './storage.js';
import {makeStorageTrays,transferLabel} from './storage-trays.js';

const element=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el};
const number=new Intl.NumberFormat();
export function openChest({keys,inv,model,pos,online,openShared,openRoomChest}){
 if(document.querySelector('#ugn-station'))return;
 keys.clear();document.exitPointerLock?.();
 const d=document.createElement('dialog');d.id='ugn-station';d.className='ugn-menu ugn-storage ugn-dual-storage';
 d.setAttribute('aria-labelledby','ugn-chest-title');
 d.innerHTML='<header class="ugn-storage-header"><div><h2 id="ugn-chest-title">Wayfarer chest</h2><small data-storage-location></small></div><button type="button" data-close>Close</button></header><div class="ugn-storage-trays" id="ugn-chest-trays"></div><div class="ugn-storage-footer"><div class="ugn-amount" aria-label="Transfer amount"><span>Move</span></div><div class="ugn-storage-bulk"><button type="button" data-take-all>Take all</button><button type="button" data-deposit>Deposit matching</button></div><p data-storage-status role="status"></p></div><details class="ugn-storage-options"><summary>Storage options</summary><p class="ugn-storage-hint">Deposit matching stores items already present in the chest. Bulk actions ignore search.</p><div class="ugn-storage-tools"><label>Search items<input type="search" placeholder="Find a stack" autocomplete="off"></label><label>Sort<select><option value="name">Name A–Z</option><option value="quantity">Largest stack</option></select></label></div><div class="ugn-storage-header-actions"><button type="button" data-layout aria-pressed="false">List view</button><span>Shift-click moves the full stack. Drag to the other tray on desktop.</span></div></details>';
 document.body.append(d);
 const find=q=>d.querySelector(q),status=find('[data-storage-status]'),search=find('input'),sort=find('select');
 find('[data-storage-location]').textContent=(online?'Personal room':'Personal world')+' · '+pos.split(',').join(' / ');
 if(openShared){const b=element('button','Shared locker');b.type='button';b.className='ugn-chest-shared';b.setAttribute('aria-label','Open shared room locker');b.onclick=()=>{d.close();openShared()};find('.ugn-storage-header').insertBefore(b,find('[data-close]'))}
 if(openRoomChest){const b=element('button','Shared chest');b.type='button';b.className='ugn-chest-shared';b.onclick=()=>{d.close();openRoomChest(pos)};find('.ugn-storage-header').insertBefore(b,find('[data-close]'))}
 const prepared=model.prepare(pos);
 let quantity=Infinity,disabled=!prepared.ok;
 const trays=makeStorageTrays({root:find('.ugn-storage-trays'),inv,groups:[
  {id:'chest',label:'Chest',verb:'Take'},{id:'backpack',label:'Backpack',verb:'Store'}],
  onMove:(side,name,n)=>update(model.move(pos,side==='chest'?'take':'store',[[name,n]]),{side,name})});
 function setStatus(result){
  status.dataset.error=String(!result.ok);status.textContent=result.ok?'Moved '+number.format(result.moved??0)+' items · '+(result.types??0)+' stacks':result.error;
 }
 setStatus(prepared.ok?{ok:true,moved:0,types:0}:prepared);
 if(prepared.ok)status.textContent='Tap an item to transfer it.';
 function update(result,focus){
  if(result.ok)inv.refresh();
  if(result.error?.includes('reopen the game')||result.error==='Chest is no longer available')disabled=true;
  setStatus(result);render(focus);
 }
 for(const amount of [1,8,64,Infinity]){
  const b=element('button',transferLabel(amount));b.type='button';b.dataset.amount=transferLabel(amount);
  b.onclick=()=>{quantity=amount;render()};find('.ugn-amount').append(b);
 }
 function render(focus){
  const chest=model.contents(pos);
  for(const b of d.querySelectorAll('[data-amount]'))b.setAttribute('aria-pressed',String(b.dataset.amount===transferLabel(quantity)));
  find('[data-take-all]').disabled=disabled||!stackRequests(chest).length;
  find('[data-deposit]').disabled=disabled||!stackRequests(inv.stock,chest).length;
  trays.render({stocks:{chest,backpack:inv.stock},quantity,disabled,query:search.value,sort:sort.value,focus});
 }
 find('[data-layout]:not([data-items])').onclick=e=>{const grid=trays.layout==='grid';trays.setLayout(grid?'list':'grid');e.currentTarget.textContent=grid?'Grid view':'List view';e.currentTarget.setAttribute('aria-pressed',String(grid))};
 find('[data-take-all]').onclick=()=>update(model.takeAll(pos));
 find('[data-deposit]').onclick=()=>update(model.depositMatching(pos));
 search.oninput=()=>{render();trays.resetScroll()};sort.onchange=()=>{render();trays.resetScroll()};
 find('[data-close]').onclick=()=>d.close();d.onclose=()=>{keys.clear();d.remove()};
 render();d.showModal();
}
