import {recipes,smelting} from './recipes.js';
import {displayName} from './content-names.js';
import {installEquipmentService} from './equipment-service-view.js';
import {chooseVariant,filterWorkshop,workshopGroups,workshopQuote,workshopAvailable,WORKSHOP_PAGE} from './workbench.js';

const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
const button=(text,click)=>{const b=el('button','',text);b.type='button';b.onclick=click;return b};
const reason={blocked:'Inventory is locked · finish the room transfer',changed:'Saved inventory changed · reopen the game',save:'Could not save crafting results · nothing consumed',shortage:'Supplies changed · check the recipe'};
export function openWorkshop({keys,inv,pos,valid,notice}){
 if(document.querySelector('#ugn-station')||!valid(pos))return;
 keys.clear();document.exitPointerLock?.();
 const d=el('dialog','ugn-menu ugn-workshop');d.id='ugn-station';d.setAttribute('aria-labelledby','ugn-workshop-title');
 d.innerHTML='<header class="ugn-workshop-header"><div><h2 id="ugn-workshop-title">Field workshop</h2><small data-location></small></div><button type="button" data-close>Close</button></header><nav class="ugn-workshop-filters ugn-workshop-tabs" aria-label="Workshop mode"><button type="button" data-recipes-tab aria-pressed="true">Recipes</button><button type="button" data-service-tab aria-pressed="false">Equipment service</button></nav><div data-recipes-panel><div class="ugn-workshop-tools"><label>Search recipes<input type="search" placeholder="Find an item or ingredient" autocomplete="off"></label><label>Category<select aria-label="Recipe category"></select></label></div><div class="ugn-workshop-filters"><button type="button" data-all aria-pressed="true">All recipes</button><button type="button" data-ready aria-pressed="false">Ready to make</button><small data-count></small></div><div class="ugn-workshop-body"><section class="ugn-workshop-catalog" aria-label="Recipe catalog"><div class="ugn-workshop-grid" data-grid></div><button type="button" data-more hidden>Show more</button></section><section class="ugn-workshop-detail" aria-label="Selected recipe" data-detail></section></div></div><div data-service-panel hidden></div><p role="status" data-status></p>';
 document.body.append(d);
 const find=q=>d.querySelector(q),grid=find('[data-grid]'),detail=find('[data-detail]'),query=find('input'),category=find('select'),status=find('[data-status]');
 find('[data-location]').textContent=pos.split(',').join(' / ');
 const groups=workshopGroups(recipes,r=>inv.canCraftWorkshop(r),n=>inv.workshopCategory(n));
 const groupFor=new Map(groups.map(g=>[g.name,g]));
 for(const group of ['All',...new Set(groups.map(g=>g.category).sort())]){
  const option=el('option','',group==='All'?'All categories':group);option.value=group;category.append(option);
 }
 let readyOnly=false,limit=WORKSHOP_PAGE,selected=null,variant=null,mode=1,signature='',history=[],tab='recipes';
 const service=installEquipmentService({panel:find('[data-service-panel]'),inv,valid:()=>valid(pos),icon,say,notice,refresh:render});
 function icon(name){
  const img=inv.iconForName(name);if(img){img.alt='';img.setAttribute('aria-hidden','true');img.draggable=false;return img}
  return el('span','ugn-workshop-fallback','◆');
 }
 function say(text,error=false){status.textContent=text;status.dataset.error=String(error)}
 function matches(){return filterWorkshop(groups,inv.stock,{query:query.value,category:category.value,readyOnly})}
 function state(){return JSON.stringify([valid(pos),[...inv.stock],tab==='service'?inv.serviceItems():null])}
 function select(name,preferred=null){selected=name;variant=chooseVariant(groupFor.get(name),inv.stock,query.value,preferred);mode=1;render()}
 function jump(name){
  if(!groupFor.has(name)||selected===name)return;
  history.push({name:selected,recipe:variant,query:query.value,category:category.value,readyOnly});
  if(history.length>12)history.shift();
  query.value='';category.value='All';readyOnly=false;limit=WORKSHOP_PAGE;select(name);
 }
 function back(){
  const previous=history.pop();if(!previous)return;
  query.value=previous.query;category.value=previous.category;readyOnly=previous.readyOnly;limit=WORKSHOP_PAGE;select(previous.name,previous.recipe);
 }
 function renderDetail(){
  detail.replaceChildren();
  if(!selected){detail.append(el('p','ugn-workshop-empty','Choose a recipe to inspect its ingredients.'));return}
  const group=groupFor.get(selected);if(!group)return;
  variant=chooseVariant(group,inv.stock,query.value,variant);
  if(history.length){const previous=history[history.length-1],b=button('Back to '+displayName(previous.name),back);b.className='ugn-workshop-back';detail.append(b)}
  const headline=el('div','ugn-workshop-output'),title=el('div');title.append(el('h3','',displayName(selected)),el('small','',(inv.stock.get(selected)||0)+' carried'));
  headline.append(icon(selected),title);detail.append(headline);
  if(group.variants.length>1){
   const label=el('label','ugn-workshop-variants','Recipe variant'),menu=el('select');menu.setAttribute('aria-label','Recipe variant');
   group.variants.forEach((r,i)=>{
    const ingredients=Object.entries(r.ingredients).map(([n,v])=>displayName(n)+' ×'+v).join(' + ');
    const opt=el('option','',ingredients+' → '+r.count+(workshopAvailable(r,inv.stock)>0?' · ready':''));
    opt.value=String(i);menu.append(opt);
   });
   menu.value=String(group.variants.indexOf(variant));menu.onchange=()=>{variant=group.variants[Number(menu.value)];if(!workshopQuote(variant,inv.stock,mode))mode=1;renderDetail();detail.querySelector('select')?.focus({preventScroll:true})};label.append(menu);detail.append(label);
  }
  const quantities=el('div','ugn-workshop-quantities');
  quantities.setAttribute('aria-label','Crafting batch size');
  for(const amount of [1,4,'max']){
   const b=button(amount==='max'?'Max':String(amount),()=>{mode=amount;renderDetail();detail.querySelector('.ugn-workshop-quantities [aria-pressed=true]')?.focus({preventScroll:true})});
   b.setAttribute('aria-pressed',String(mode===amount));b.setAttribute('aria-label',amount==='max'?'Maximum batches':amount+' batch'+(amount===1?'':'es'));
   b.disabled=!workshopQuote(variant,inv.stock,amount);quantities.append(b);
  }
  detail.append(quantities);
  let quote=workshopQuote(variant,inv.stock,mode);
  if(!quote){mode=1;quote=workshopQuote(variant,inv.stock,mode)}
  const ingredientList=el('div','ugn-workshop-ingredients');ingredientList.setAttribute('aria-label','Required ingredients');
  for(const item of quote.ingredients){
   const row=el('div','ugn-workshop-ingredient');row.dataset.missing=String(item.missing>0);
   const name=el('div','ugn-workshop-ingredient-label');name.append(el('strong','',displayName(item.name)),el('small','',item.owned+' / '+item.needed+(item.missing?' · need '+item.missing:'')));
   row.append(icon(item.name),name);
   if(item.missing&&groupFor.has(item.name)&&item.name!==selected){const b=button('Recipe',()=>jump(item.name));b.setAttribute('aria-label','Find recipe for '+displayName(item.name));row.append(b)}
   else if(item.missing&&smelting.some(r=>r.output===item.name&&inv.canCraftStation(r)))row.append(el('small','ugn-workshop-source','Furnace'));
   ingredientList.append(row);
  }
  detail.append(ingredientList);
  const actions=el('div','ugn-workshop-actions');
  const make=button('Make '+quote.quantity+' '+displayName(selected),()=>{
   if(!valid(pos)){say('Crafting table unavailable · nothing consumed',true);render();return}
   const result=inv.craftWorkshop(variant,quote.count);
   if(result.ok){say('Made '+quote.quantity+' '+displayName(selected));notice('Made '+quote.quantity+' '+displayName(selected))}
   else say(reason[result.reason]||'Crafting unavailable · nothing consumed',true);
   render();
  });
  make.className='ugn-workshop-make';make.disabled=!quote.ready||!valid(pos);make.dataset.make='';
  const pin=button(inv.isTracked(variant)?'Stop tracking':'Track recipe',()=>{if(valid(pos)&&inv.trackWorkshop(variant)){say(inv.isTracked(variant)?'Tracking '+displayName(selected):'Recipe tracking cleared');renderDetail()}});
  pin.disabled=!valid(pos);pin.setAttribute('aria-pressed',String(inv.isTracked(variant)));actions.append(make,pin);detail.append(actions);
  if(!valid(pos))detail.append(el('p','ugn-workshop-empty','Crafting table unavailable.'));
 }
 function render(){
  signature=state();if(tab==='service'){service.render();return}const rows=matches(),scroll=grid.scrollTop;
  find('[data-all]').setAttribute('aria-pressed',String(!readyOnly));find('[data-ready]').setAttribute('aria-pressed',String(readyOnly));
  find('[data-count]').textContent=rows.length+' outputs';
  grid.replaceChildren();
  for(const group of rows.slice(0,limit)){
   const b=button('',()=>{history=[];select(group.name);[...grid.querySelectorAll('button')].find(b=>b.dataset.output===group.name)?.focus({preventScroll:true})});b.className='ugn-workshop-tile';b.dataset.output=group.name;b.dataset.ready=String(group.available>0);b.setAttribute('aria-pressed',String(selected===group.name));b.setAttribute('aria-label',displayName(group.name)+(group.available?' · ready':' · missing supplies'));
   b.append(icon(group.name),el('span','',displayName(group.name)));
   if(group.available)b.append(el('small','ugn-workshop-ready','Ready'));
   grid.append(b);
  }
  if(!rows.length)grid.append(el('p','ugn-workshop-empty',readyOnly?'No ready recipes match.':'No matching recipes.'));
  grid.scrollTop=scroll;find('[data-more]').hidden=rows.length<=limit;
  renderDetail();
 }
 function filter(){limit=WORKSHOP_PAGE;grid.scrollTop=0;render()}
 query.oninput=filter;category.onchange=filter;
 find('[data-all]').onclick=()=>{readyOnly=false;filter()};find('[data-ready]').onclick=()=>{readyOnly=true;filter()};
 find('[data-more]').onclick=()=>{limit+=WORKSHOP_PAGE;render()};
 function switchTab(next){
  tab=next;find('[data-recipes-panel]').hidden=next!=='recipes';find('[data-service-panel]').hidden=next!=='service';
  find('[data-recipes-tab]').setAttribute('aria-pressed',String(next==='recipes'));find('[data-service-tab]').setAttribute('aria-pressed',String(next==='service'));say('');render();
 }
 find('[data-recipes-tab]').onclick=()=>switchTab('recipes');find('[data-service-tab]').onclick=()=>switchTab('service');
 find('[data-close]').onclick=()=>d.close();
 const timer=setInterval(()=>{if(signature!==state())render()},250);
 d.onclose=()=>{clearInterval(timer);keys.clear();d.remove()};
 const first=matches()[0];if(first){selected=first.name;variant=chooseVariant(first,inv.stock)}
 render();d.showModal();
}
