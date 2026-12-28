import {displayName,nameMatches} from './content-names.js';
import {stackRequests} from './storage.js';

const sorted=(source,query,sort)=>stackRequests(source).filter(([name])=>nameMatches(name,query.trim()))
 .sort((a,b)=>(sort==='quantity'?b[1]-a[1]:0)||displayName(a[0]).localeCompare(displayName(b[0]))||a[0].localeCompare(b[0]));
const countTypes=stock=>stackRequests(stock).length;
const element=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el};
const amountLabel=n=>n===Infinity?'All':String(n);
const number=new Intl.NumberFormat();
export function openChest({keys,inv,model,pos,online,openShared}){
 if(document.querySelector('#ugn-station'))return;
 keys.clear();document.exitPointerLock?.();
 const d=document.createElement('dialog');d.id='ugn-station';d.className='ugn-menu ugn-storage';
 d.setAttribute('aria-labelledby','ugn-chest-title');
 d.innerHTML='<header class="ugn-storage-header"><div><h2 id="ugn-chest-title">Wayfarer storage</h2><small data-storage-location></small></div><div class="ugn-storage-header-actions"><button type="button" data-layout aria-pressed="false">List view</button><button type="button" data-close>Close</button></div></header><div class="ugn-storage-bulk"><button type="button" data-take-all>Take all</button><button type="button" data-deposit>Deposit matching</button></div><p class="ugn-storage-hint">Deposit matching stores types already in the chest. Both bulk actions ignore search.</p><div class="ugn-storage-tabs" aria-label="Storage source"><button type="button" data-side="chest">Chest</button><button type="button" data-side="backpack">Backpack</button></div><div class="ugn-storage-tools"><label>Search items<input type="search" placeholder="Find a stack" autocomplete="off"></label><label>Sort<select><option value="name">Name A–Z</option><option value="quantity">Largest stack</option></select></label></div><div class="ugn-amount" aria-label="Transfer amount"><span>Move</span></div><p data-storage-status role="status"></p><div class="ugn-storage-list" data-layout="grid" data-items></div>';
 document.body.append(d);
 const find=q=>d.querySelector(q),list=find('[data-items]'),status=find('[data-storage-status]'),search=find('input'),sort=find('select');
 find('[data-storage-location]').textContent=(online?'Personal room storage':'Personal world storage')+' · '+pos.split(',').join(' / ');
 if(openShared){const b=element('button','Open shared room locker');b.type='button';b.className='ugn-chest-shared';b.onclick=()=>{d.close();openShared()};find('.ugn-storage-header').after(b)}
 const prepared=model.prepare(pos);
 find('[data-layout]:not([data-items])').onclick=e=>{const grid=list.dataset.layout==='grid';list.dataset.layout=grid?'list':'grid';e.currentTarget.textContent=grid?'Grid view':'List view';e.currentTarget.setAttribute('aria-pressed',String(grid));};
 let side=model.contents(pos).size?'chest':'backpack',quantity=1,disabled=!prepared.ok;
 function setStatus(result){
  status.dataset.error=String(!result.ok);status.textContent=result.ok?'Moved '+number.format(result.moved??0)+' items · '+(result.types??0)+' stacks':result.error;
 }
 setStatus(prepared.ok?{ok:true,moved:0,types:0}:prepared);
 if(prepared.ok)status.textContent='Tap a stack to move items.';
 function update(result,focusName){
  if(result.ok)inv.refresh();
  if(result.error?.includes('reopen the game')||result.error==='Chest is no longer available')disabled=true;
  setStatus(result);
  render(focusName);
 }
 for(const amount of [1,8,64,Infinity]){
  const b=element('button',amountLabel(amount));b.type='button';b.dataset.amount=amountLabel(amount);
  b.onclick=()=>{quantity=amount;render()};
  find('.ugn-amount').append(b);
 }
 for(const btn of d.querySelectorAll('[data-side]'))btn.onclick=()=>{side=btn.dataset.side;render();list.scrollTop=0};
 function render(focusName){
  const chest=model.contents(pos),source=side==='chest'?chest:inv.stock,verb=side==='chest'?'Take':'Store';
  const scroll=list.scrollTop;
  for(const [id,stock] of [['chest',chest],['backpack',inv.stock]]){
   const button=find('[data-side="'+id+'"]');
   button.textContent=(id==='chest'?'Chest':'Backpack')+' · '+countTypes(stock);
   button.setAttribute('aria-pressed',String(side===id));
  }
  for(const b of d.querySelectorAll('[data-amount]'))b.setAttribute('aria-pressed',String(b.dataset.amount===amountLabel(quantity)));
  find('[data-take-all]').disabled=disabled||!countTypes(chest);
  find('[data-deposit]').disabled=disabled||!stackRequests(inv.stock,chest).length;
  list.replaceChildren();
  const matches=sorted(source,search.value,sort.value);
  if(!matches.length){list.append(element('p',countTypes(source)?'No matching items.':(side==='chest'?'This chest is empty.':'Your backpack is empty.')));return}
  let focus=null;
  for(const [name,n] of matches){
   const amount=Math.min(quantity,n),button=element('button','');
   button.type='button';button.className='ugn-storage-stack';button.dataset.stack=name;
   button.disabled=disabled;button.setAttribute('aria-label',verb+' '+amount+' '+displayName(name));
   const icon=inv.iconForName(name);if(icon){icon.alt='';icon.setAttribute('aria-hidden','true');button.append(icon)}
   else {const fallback=element('span','◆');fallback.className='ugn-storage-unknown';fallback.setAttribute('aria-hidden','true');button.append(fallback)}
   const label=element('span','');label.className='ugn-stack-label';label.append(element('strong',displayName(name)),element('small',number.format(n)+' available'));
   const action=element('span',verb+' '+number.format(amount));action.className='ugn-storage-action';
   button.append(label,action);
   button.onclick=()=>update(model.move(pos,side==='chest'?'take':'store',[[name,amount]]),name);
   list.append(button);
   if(name===focusName)focus=button;
  }
  list.scrollTop=scroll;
  if(focusName)(focus||find('[data-side="'+side+'"]')).focus({preventScroll:true});
 }
 find('[data-take-all]').onclick=()=>update(model.takeAll(pos));
 find('[data-deposit]').onclick=()=>update(model.depositMatching(pos));
 search.oninput=()=>{render();list.scrollTop=0};sort.onchange=()=>{render();list.scrollTop=0};
 find('[data-close]').onclick=()=>d.close();
 d.onclose=()=>{keys.clear();d.remove()};
 render();d.showModal();
}
