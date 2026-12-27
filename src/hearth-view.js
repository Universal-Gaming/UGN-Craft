import {displayName,nameMatches} from './content-names.js';
import {batches} from './batches.js';
import {smelting} from './recipes.js';
import {hearth,hearthDuration} from './hearth.js';

const seconds=ms=>(ms/1000).toFixed(1);
export function furnaceView({keys,inv,valid,notice}){
 const engine=hearth({stock:inv.stock,valid,complete:(recipe,n)=>inv.craftStation(recipe,n)});
 let view=null,timer=null,last='';
 const available=smelting.filter(recipe=>inv.canCraftStation(recipe));
 function finish(result){
  if(!result)return;
  clearInterval(timer);timer=null;
  const product=displayName(result.recipe.output)+' ×'+result.recipe.count*result.count;
  last=result.type==='done'?'Ready · '+product:result.type==='missing'?'Furnace no longer available · nothing consumed':result.type==='shortage'?'Ingredients changed · nothing consumed':'Batch cancelled · nothing consumed';
  notice(last);view?.render();
 }
 function tick(){
  finish(engine.advance(performance.now()));
  view?.paint();
 }
 function open(pos){
  if(document.querySelector('#ugn-station'))return;
  keys.clear();document.exitPointerLock?.();
  const d=document.createElement('dialog');d.id='ugn-station';d.className='ugn-menu ugn-hearth';
  d.setAttribute('aria-labelledby','ugn-furnace-title');
  d.innerHTML='<header><h2 id="ugn-furnace-title">Furnace</h2><button data-close type="button">Close</button></header><section class="ugn-hearth-work"><strong data-job role="status"></strong><progress aria-label="Batch processing progress" max="1" hidden></progress><small data-time></small><button data-cancel type="button" hidden>Cancel batch</button></section><label class="ugn-hearth-search">Find a recipe<input type="search" placeholder="Search ingredients or output"></label><div class="ugn-amount" aria-label="Batch size"></div><div data-recipes></div>';
  document.body.append(d);
  const find=s=>d.querySelector(s),list=find('[data-recipes]'),query=find('input'),bar=find('progress'),job=find('[data-job]'),time=find('[data-time]'),cancel=find('[data-cancel]');
  let quantity=1;
  for(const amount of [1,4,8]){
   const b=document.createElement('button');b.type='button';b.textContent=amount===8?'Max':String(amount);b.setAttribute('aria-pressed',String(amount===quantity));
   b.onclick=()=>{quantity=amount;for(const btn of find('.ugn-amount').children)if(btn.tagName==='BUTTON')btn.setAttribute('aria-pressed',String(btn===b));render()};
   find('.ugn-amount').append(b);
  }
  find('.ugn-amount').prepend('Batch size ');
  function paint(){
   const status=engine.progress(performance.now());
   bar.hidden=cancel.hidden=!status;
   const title=status?(status.pos===pos?'Processing · ':'Other furnace · ')+displayName(status.recipe.output)+' ×'+status.recipe.count*status.count:last||'Ready to process';
   if(job.textContent!==title)job.textContent=title;
   const hint=status?seconds(status.remaining)+'s left · ingredients charged on completion':'One batch per player. Closing this menu does not cancel it.';
   if(time.textContent!==hint)time.textContent=hint;
   if(status)bar.value=status.fraction;
  }
  function render(){
   paint();list.replaceChildren();
   const matches=available.filter(recipe=>nameMatches(recipe.output,query.value)||Object.keys(recipe.ingredients).some(n=>nameMatches(n,query.value)));
   matches.sort((a,b)=>Number(batches(b,inv.stock)>0)-Number(batches(a,inv.stock)>0));
   for(const recipe of matches){
    const possible=batches(recipe,inv.stock),n=Math.max(1,Math.min(quantity,possible));
    const b=document.createElement('button');b.className='ugn-hearth-recipe';b.type='button';
    b.disabled=engine.busy||possible===0||!valid(pos);
    const title=document.createElement('strong'),cost=document.createElement('small'),meta=document.createElement('span');
    title.textContent=displayName(recipe.output)+' ×'+recipe.count*n;
    cost.textContent=Object.entries(recipe.ingredients).map(([name,count])=>displayName(name)+' '+(inv.stock.get(name)||0)+'/'+count*n).join(' · ');
    meta.textContent=possible?seconds(hearthDuration(n))+'s':'Need ingredients';
    b.append(title,cost,meta);
    b.onclick=()=>{
     if(!engine.start(pos,recipe,n,performance.now())){last='Cannot start batch · check ingredients';render();return}
     last='';render();timer=setInterval(tick,150);
    };
    list.append(b);
   }
   if(!matches.length)list.textContent='No matching recipes.';
  }
  query.oninput=render;
  cancel.onclick=()=>finish(engine.cancel());
  find('[data-close]').onclick=()=>d.close();
  d.onclose=()=>{view=null;keys.clear();d.remove()};
  view={render,paint};render();d.showModal();
 }
 return {open};
}
