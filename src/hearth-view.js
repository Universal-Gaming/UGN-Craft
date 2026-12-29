import {displayName,nameMatches} from './content-names.js';
import {batches} from './batches.js';
import {smelting} from './recipes.js';
import {hearth,hearthDuration,HEARTH_LIMIT} from './hearth.js';

const seconds=ms=>(ms/1000).toFixed(1);
const product=job=>displayName(job.recipe.output)+' ×'+job.recipe.count*job.count;
const message=job=>({done:'Ready · '+product(job),missing:'Furnace unavailable · nothing consumed',shortage:'Ingredients changed · nothing consumed',save:'Inventory could not save · nothing consumed',changed:'Saved inventory changed · nothing consumed',blocked:'Inventory unavailable · nothing consumed',cancelled:'Cancelled · '+product(job)})[job.type];
export function furnaceView({keys,inv,valid,notice}){
 const engine=hearth({stock:inv.stock,valid,canRecipe:recipe=>inv.canCraftStation(recipe),complete:(recipe,n)=>inv.craftStation(recipe,n)});
 let view=null,timer=null,last='';
 function schedule(){
  if(engine.busy&&timer===null)timer=setInterval(tick,150);
  else if(!engine.busy&&timer!==null){clearInterval(timer);timer=null}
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
  d.innerHTML='<header><h2 id="ugn-furnace-title">Furnace</h2><button data-close type="button">Close</button></header><section class="ugn-hearth-work"><strong data-job role="status"></strong><progress aria-label="Batch processing progress" max="1" hidden></progress><small data-time></small><div data-queue class="ugn-hearth-queue" aria-label="Production queue"></div><small>Supplies are allocated, not spent until completion. Closing keeps jobs running; reloading cancels unfinished jobs.</small></section><label class="ugn-hearth-search">Find a recipe<input type="search" placeholder="Search ingredients or output"></label><div class="ugn-amount" aria-label="Batch size"></div><div data-recipes></div>';
  document.body.append(d);
  const find=s=>d.querySelector(s),list=find('[data-recipes]'),query=find('input'),bar=find('progress'),job=find('[data-job]'),time=find('[data-time]'),queue=find('[data-queue]');
  let quantity=1,signature='';
  const recipes=()=>smelting.filter(recipe=>inv.canCraftStation(recipe));
  for(const amount of [1,4,8]){
   const b=document.createElement('button');b.type='button';b.textContent=amount===8?'Max':String(amount);b.setAttribute('aria-pressed',String(amount===quantity));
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
    if(picture){if(typeof picture==='string'){const img=document.createElement('img');img.src=picture;img.alt='';icon.append(img)}else icon.append(picture)}
    const label=document.createElement('div'),name=document.createElement('b'),detail=document.createElement('small');
    name.textContent=product(item);detail.textContent=(item.active?'Processing':'Queued · '+(i+1))+(item.pos===pos?' · This furnace':' · Other furnace');
    label.append(name,detail);
    const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';cancel.setAttribute('aria-label','Cancel '+product(item)+' batch');
    cancel.onclick=()=>{const result=engine.cancel(item.id,performance.now());if(result)finish([result]);schedule()};
    row.append(icon,label,cancel);queue.append(row);
   }
   const free=engine.unallocated(),matches=recipes().filter(recipe=>nameMatches(recipe.output,query.value)||Object.keys(recipe.ingredients).some(n=>nameMatches(n,query.value)));
   matches.sort((a,b)=>Number(batches(b,free)>0)-Number(batches(a,free)>0));
   for(const recipe of matches){
    const possible=Math.max(0,batches(recipe,free)),n=Math.max(1,Math.min(quantity,possible));
    const b=document.createElement('button');b.className='ugn-hearth-recipe';b.type='button';
    b.disabled=engine.available(recipe)===0||!valid(pos);
    const title=document.createElement('strong'),cost=document.createElement('small'),meta=document.createElement('span');
    title.textContent=displayName(recipe.output)+' ×'+recipe.count*n;
    cost.textContent='Free: '+Object.entries(recipe.ingredients).map(([name,count])=>displayName(name)+' '+(free.get(name)||0)+'/'+count*n).join(' · ');
    meta.textContent=engine.size>=HEARTH_LIMIT?'Queue full':!valid(pos)?'Unavailable':possible?seconds(hearthDuration(n))+'s':'Need supplies';
    b.append(title,cost,meta);
    b.onclick=()=>{
     if(!engine.start(pos,recipe,n,performance.now())){last='Cannot queue batch · check supplies';notice(last);render();return}
     last='';render();schedule();
    };
    list.append(b);
   }
   if(!matches.length)list.textContent='No matching recipes.';
  }
  function refresh(){if(signature!==stateSignature())render();else paint()}
  query.oninput=render;
  find('[data-close]').onclick=()=>d.close();
  d.onclose=()=>{view=null;keys.clear();d.remove()};
  view={render,refresh};render();d.showModal();
 }
 return {open};
}
