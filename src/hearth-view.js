import {displayName,nameMatches} from './content-names.js';
import {HEARTH_FUELS,hearthVariant,hearthFuel,hearthOrder} from './hearth-fuels.js';
import {smelting} from './recipes.js';
import {hearth,hearthDuration,HEARTH_LIMIT} from './hearth.js';

const seconds=ms=>(ms/1000).toFixed(1);
const product=job=>displayName(job.recipe.output)+' ×'+job.recipe.count*job.count;
const message=job=>({done:'Ready · '+product(job),missing:'Furnace unavailable · nothing consumed',shortage:'Ingredients changed · nothing consumed',save:'Inventory could not save · nothing consumed',changed:'Saved inventory changed · nothing consumed',blocked:'Inventory unavailable · nothing consumed',cancelled:'Cancelled · '+product(job)})[job.type];
export function furnaceView({keys,inv,valid,notice}){
 const engine=hearth({stock:inv.stock,valid,canRecipe:recipe=>inv.canCraftStation(recipe),complete:(recipe,n)=>inv.craftStation(recipe,n)});
 let view=null,timer=null,last='';
 function schedule(){
  if((engine.busy||view)&&timer===null)timer=setInterval(tick,150);
  else if(!engine.busy&&!view&&timer!==null){clearInterval(timer);timer=null}
 }
 function finish(events){
  if(!events.length)return;
  last=events.map(message).join(' · ');notice(last);view?.render();
 }
 function tick(){
  finish(engine.advance(performance.now()));schedule();view?.refresh();
 }
 function open(pos){
  if(document.querySelector('#ugn-station')||!valid(pos))return;
  keys.clear();document.exitPointerLock?.();
  const d=document.createElement('dialog');d.id='ugn-station';d.className='ugn-menu ugn-hearth';
  d.setAttribute('aria-labelledby','ugn-furnace-title');
  d.innerHTML='<header><h2 id="ugn-furnace-title">Furnace</h2><button data-close type="button">Close</button></header><section class="ugn-hearth-work"><strong data-job role="status"></strong><progress aria-label="Batch processing progress" max="1" hidden></progress><small data-time></small><div data-queue class="ugn-hearth-queue" aria-label="Production queue"></div><small>Supplies are allocated, not spent until completion. Closing keeps jobs running; reloading cancels unfinished jobs.</small></section><div class="ugn-hearth-controls"><label class="ugn-hearth-search">Find a recipe<input type="search" placeholder="Search ingredients or output"></label><label class="ugn-hearth-search">Furnace fuel<select aria-label="Furnace fuel"></select></label><div data-fuel-stock class="ugn-hearth-fuel-stock"></div></div><div class="ugn-amount" aria-label="Batch size"></div><div class="ugn-hearth-filter"><button type="button" data-ready aria-pressed="false">Ready only</button><small data-count></small></div><div data-recipes></div>';
  document.body.append(d);
  const find=s=>d.querySelector(s),list=find('[data-recipes]'),query=find('input'),bar=find('progress'),job=find('[data-job]'),time=find('[data-time]'),queue=find('[data-queue]'),fuelMenu=find('select');
  let quantity=1,signature='',selectedFuel='Coal',readyOnly=false;
  const recipes=()=>smelting.map(base=>hearthVariant(base,selectedFuel)).filter(recipe=>recipe&&inv.canCraftStation(recipe));
  const fuels=HEARTH_FUELS.filter(fuel=>smelting.some(base=>{const variant=hearthVariant(base,fuel.name);return variant&&inv.canCraftStation(variant)}));
  for(const fuel of fuels){const option=document.createElement('option');option.value=fuel.name;fuelMenu.append(option)}
  fuelMenu.value=selectedFuel;fuelMenu.onchange=()=>{selectedFuel=fuelMenu.value;render()};
  for(const amount of [1,4,'max']){
   const b=document.createElement('button');b.type='button';b.textContent=amount==='max'?'Max':String(amount);b.setAttribute('aria-pressed',String(amount===quantity));
   b.onclick=()=>{quantity=amount;for(const btn of find('.ugn-amount').children)if(btn.tagName==='BUTTON')btn.setAttribute('aria-pressed',String(btn===b));render()};
   find('.ugn-amount').append(b);
  }
  find('.ugn-amount').prepend('Batch size ');
  function stateSignature(){return JSON.stringify([valid(pos),[...inv.stock],recipes().length])}
  function paint(){
   const status=engine.snapshot(performance.now())[0];
   bar.hidden=!status;
   const title=status?'Processing · '+product(status):last||'Ready to process';
   if(job.textContent!==title)job.textContent=title;
   const hint=(status?seconds(status.remaining)+'s left · ':'')+engine.size+'/'+HEARTH_LIMIT+' jobs';
   if(time.textContent!==hint)time.textContent=hint;
   if(status)bar.value=status.fraction;
  }
  function render(){
   signature=stateSignature();paint();queue.replaceChildren();list.replaceChildren();
   for(const [i,item] of engine.snapshot(performance.now()).entries()){
    const row=document.createElement('div');row.className='ugn-hearth-queue-row';row.dataset.jobId=item.id;row.dataset.jobKind=item.active?'active':'queued';
    const icon=document.createElement('span');icon.className='ugn-hearth-icon';icon.setAttribute('aria-hidden','true');
    const picture=inv.iconForName(item.recipe.output);
    if(picture){if(typeof picture==='string'){const img=document.createElement('img');img.src=picture;img.alt='';icon.append(img)}else {picture.alt='';picture.setAttribute('aria-hidden','true');icon.append(picture)}}
    const label=document.createElement('div'),name=document.createElement('b'),detail=document.createElement('small');
    name.textContent=product(item);const fuel=hearthFuel(item.recipe);
    detail.textContent=(item.active?'Processing':'Queued · '+(i+1))+(item.pos===pos?' · This furnace':' · Other furnace')+(fuel?' · '+displayName(fuel.name)+' ×'+fuel.cost*item.count:'');
    label.append(name,detail);
    const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';cancel.setAttribute('aria-label','Cancel '+product(item)+' batch');
    cancel.onclick=()=>{const result=engine.cancel(item.id,performance.now());if(result)finish([result]);schedule()};
    row.append(icon,label,cancel);queue.append(row);
   }
   const free=engine.unallocated();
   for(const option of fuelMenu.options){
    const fuel=fuels.find(f=>f.name===option.value);
    option.textContent=displayName(fuel.name)+' · '+fuel.cost+'/batch · '+(free.get(fuel.name)||0)+' free';
   }
   const fuel=fuels.find(f=>f.name===selectedFuel);
   const availableFuel=free.get(selectedFuel)||0,carried=inv.stock.get(selectedFuel)||0;
   find('[data-fuel-stock]').textContent=fuel?availableFuel+' free / '+carried+' carried · '+(fuel.rate===1?'Standard heat':'Slow heat · 50% longer'):'No compatible fuel';
   const matches=recipes().filter(recipe=>nameMatches(recipe.output,query.value)||Object.keys(recipe.ingredients).some(n=>nameMatches(n,query.value))).map(recipe=>({recipe,quote:hearthOrder(recipe,free,quantity)})).filter(row=>row.quote);
   const ready=row=>row.quote.ready&&engine.available(row.recipe)>=row.quote.count&&valid(pos);
   matches.sort((a,b)=>Number(ready(b))-Number(ready(a)));
   const visible=readyOnly?matches.filter(ready):matches;
   find('[data-ready]').setAttribute('aria-pressed',String(readyOnly));find('[data-count]').textContent=matches.filter(ready).length+' ready / '+matches.length+' recipes';
   for(const {recipe,quote} of visible){
    const n=quote.count,b=document.createElement('button');b.className='ugn-hearth-recipe';b.type='button';b.dataset.output=recipe.output;
    b.disabled=!(quote.ready&&engine.available(recipe)>=n&&valid(pos));
    const icon=document.createElement('span');icon.className='ugn-hearth-icon';icon.setAttribute('aria-hidden','true');
    const picture=inv.iconForName(recipe.output);if(picture){picture.alt='';picture.setAttribute('aria-hidden','true');icon.append(picture)}
    const title=document.createElement('strong'),cost=document.createElement('small'),meta=document.createElement('span');
    title.textContent=displayName(recipe.output)+' ×'+quote.quantity;
    cost.textContent='Free: '+quote.lines.map(line=>displayName(line.name)+' '+line.free+'/'+line.needed+(line.missing?' (need '+line.missing+')':'')).join(' · ');
    meta.textContent=engine.size>=HEARTH_LIMIT?'Queue full':!valid(pos)?'Unavailable':quote.ready?seconds(hearthDuration(n,recipe))+'s':'Need supplies';
    b.append(icon,title,cost,meta);
    b.onclick=()=>{
     if(!engine.start(pos,recipe,n,performance.now())){last='Cannot queue exact batch · check supplies';notice(last);render();return}
     last='';render();schedule();
    };
    list.append(b);
   }
   if(!visible.length){const p=document.createElement('p');p.className='ugn-hearth-empty';p.textContent=readyOnly?'No ready recipes match. Check the fuel or batch size.':'No matching recipes.';list.append(p)}
  }
  function refresh(){if(signature!==stateSignature())render();else paint()}
  query.oninput=render;find('[data-ready]').onclick=()=>{readyOnly=!readyOnly;render()};
  find('[data-close]').onclick=()=>d.close();
  d.onclose=()=>{view=null;keys.clear();d.remove();schedule()};
  view={render,refresh};render();d.showModal();schedule();
 }
 return {open};
}
