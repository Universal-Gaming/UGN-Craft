import {recipes,smelting} from './recipes.js';
import {displayName} from './content-names.js';

export function recipeKey(r){
 return JSON.stringify([smelting.includes(r),r.output,r.count,Object.entries(r.ingredients).sort()]);
}
export function findPlan(key){
 return key && [...recipes,...smelting].find(r=>recipeKey(r)===key) || null;
}
export function progress(r,stock){
 const needs=Object.entries(r.ingredients);
 if(smelting.includes(r))needs.unshift(['Furnace',1]);
 const missing=needs.filter(([name,n])=>(stock.get(name)||0)<n);
 return missing.map(([name,n])=>displayName(name)+' '+(stock.get(name)||0)+'/'+n).join(' · ')||'Ready in '+(smelting.includes(r)?'Smelting':'Crafting');
}

export function installPlan(key,stock,refresh){
 let plan=null;
 try{plan=findPlan(localStorage.getItem(key))}catch{}
 const hud=document.createElement('div');
 hud.id='ugn-plan';
 document.querySelector('#hud').append(hud);
 function update(){
  hud.hidden=!plan;
  if(!plan)return;
  const title=document.createElement('strong');
  title.textContent='◆ '+displayName(plan.output)+' ×'+plan.count;
  hud.replaceChildren(title,progress(plan,stock));
 }
 function select(next){
  plan=next;
  try{if(next)localStorage.setItem(key,recipeKey(next));else localStorage.removeItem(key)}catch{}
  update();
 }
 update();
 return {
  update,
  get pinned(){return plan},
  toggle(r){if(recipes.includes(r)||smelting.includes(r))select(plan===r?null:r)},
  crafted(r){if(r===plan)select(null)},
  tile(r,button){
   const wrap=document.createElement('div'),pin=document.createElement('button');
   wrap.className='ugn-plan-tile';
   wrap.style.order=plan===r?'-1':button.style.order;
   button.style.order="0";
   pin.textContent=plan===r?'Unpin':'Pin recipe';
   pin.setAttribute('aria-pressed',String(plan===r));
   pin.setAttribute('aria-label',pin.textContent+' · '+displayName(r.output));
   pin.onclick=()=>{
    const grid=wrap.parentElement;
    select(plan===r?null:r);
    refresh();
    grid.scrollTop=0;
   };
   wrap.append(button,pin);
   return wrap;
  }
 };
}
