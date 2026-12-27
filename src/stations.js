import {displayName} from './content-names.js';
import {cacheLoot,takeAll} from './cache-loot.js';
import {chestStore} from './storage.js';
import {smelting,craftRecipe} from './recipes.js';
export function stations(seed,inv,keys,profile,preset){
const key=profile.key('ugncraft-chests');let initial=[];try{initial=JSON.parse(localStorage.getItem(key)||'[]')}catch{}const store=chestStore(initial);function save(){try{localStorage.setItem(key,JSON.stringify(store.snapshot()))}catch{}}
const lootKey=key+':looted';let looted=new Set();try{looted=new Set(JSON.parse(localStorage.getItem(lootKey)||'[]'))}catch{}function initializeLoot(pos){
 const loot=cacheLoot(seed,pos,preset,looted);
 if(!loot)return;
 looted.add(pos);
 const stock=store.contents(pos);
 for(const [name,n] of loot)stock.set(name,(stock.get(name)||0)+n);store.save(pos,stock);save();try{localStorage.setItem(lootKey,JSON.stringify([...looted]))}catch{}}function open(type,pos){if(document.querySelector('#ugn-station'))return;keys.clear();document.exitPointerLock?.();const dialog=document.createElement('dialog');dialog.id='ugn-station';dialog.style.cssText='background:#25283d;color:white;border:1px solid #aaa;border-radius:12px;width:min(420px,85vw);max-height:80vh;overflow:auto';document.body.append(dialog);const title=document.createElement('h2');title.textContent=type;dialog.append(title);const body=document.createElement('div');dialog.append(body);const close=document.createElement('button');close.textContent='Close';close.onclick=()=>dialog.close();dialog.append(close);dialog.onclose=()=>{keys.clear();dialog.remove()};if(type==='Chest')initializeLoot(pos);const chest=store.contents(pos);let busy=false,quantity=1;
if(type==='Chest'){
 const row=document.createElement('div');
 row.className='ugn-amount';
 row.append('Move ');
 for(const amount of [1,8,64,Infinity]){
  const option=document.createElement('button');
  option.textContent=amount===Infinity?'All':String(amount);
  option.setAttribute('aria-pressed',String(amount===quantity));
  option.onclick=()=>{
   quantity=amount;
   for(const b of row.children)b.setAttribute('aria-pressed',String(b===option));
   render();
  };
  row.append(option);
 }
 body.before(row);
}
function render(){body.replaceChildren();if(type==='Chest'){
 const all=document.createElement('button');
 all.className='ugn-take-all';all.textContent='Take everything';
 all.disabled=![...chest.values()].some(n=>n>0);
 all.onclick=()=>{
  if(!takeAll(store,pos,chest,inv.stock))return;
  store.save(pos,chest);save();inv.refresh();render();
 };
 body.append(all);
 for(const [label,from,to] of [['Inventory → Chest',inv.stock,chest],['Chest → Inventory',chest,inv.stock]]){const h=document.createElement('h3');h.textContent=label;body.append(h);for(const [name,n] of from){if(n<=0)continue;const b=document.createElement('button');const amount=Math.min(n,quantity);b.textContent=displayName(name)+' · '+amount+' of '+n;b.onclick=()=>{if(store.transfer(pos,name,amount,from,to)){store.save(pos,chest);save();inv.refresh();render()}};body.append(b)}}}else{for(const recipe of smelting){const b=document.createElement('button');b.textContent=displayName(recipe.output)+' · '+Object.keys(recipe.ingredients).map(displayName).join(' + ');b.disabled=busy||!Object.entries(recipe.ingredients).every(([n,c])=>(inv.stock.get(n)||0)>=c);b.onclick=()=>{if(busy)return;busy=true;render();setTimeout(()=>{craftRecipe(recipe,inv.stock);inv.refresh();busy=false;if(dialog.isConnected)render()},3000)};body.append(b)}if(busy)body.append(document.createTextNode(' Processing…'))}}
render();dialog.showModal()}
return {open,spill(pos,drop){initializeLoot(pos);for(const [name,n] of store.contents(pos))for(let i=0;i<n;i++)drop(name);store.remove(pos);save()}}
}
